// Điều khiển Chrome headless qua DevTools Protocol trên pipe (fd 3 và 4): không cần thư viện hay cổng mạng.
// Lý do không dùng --window-size: cửa sổ headless hẹp nhất 500 px và mất một phần chiều cao cho viền,
// nên trang không được dựng đúng cỡ yêu cầu. Emulation đặt thẳng cỡ của khung nhìn.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const TIMEOUT_MS = 60_000;
// Thời gian ảo cho trang chạy script, tải font và ảnh trước khi đo.
const SETTLE_MS = 6000;

export async function openChrome(chromePath) {
  const profile = mkdtempSync(join(tmpdir(), 'verify-ui-chrome-'));
  const child = spawn(
    chromePath,
    ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
      `--user-data-dir=${profile}`, '--remote-debugging-pipe'],
    { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] },
  );
  const [, , , input, output] = child.stdio;
  const exited = new Promise((done) => { child.once('close', done); child.once('error', done); });

  const pending = new Map();
  const waiters = [];
  let nextId = 0;
  const fail = (error) => {
    for (const { reject } of [...pending.values(), ...waiters]) reject(error);
    pending.clear();
    waiters.length = 0;
  };
  child.once('error', fail);
  child.once('close', () => fail(new Error('Chrome đã đóng trước khi đo xong.')));
  input.on('error', fail);

  const receive = (message) => {
    if (message.id) {
      const call = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) call?.reject(new Error(`Chrome: ${message.error.message}`));
      else call?.resolve(message.result);
      return;
    }
    const at = waiters.findIndex((w) => w.method === message.method && w.sessionId === message.sessionId);
    if (at >= 0) waiters.splice(at, 1)[0].resolve(message.params);
  };
  // Mỗi thông điệp là một JSON kết thúc bằng byte 0.
  let chunks = [];
  output.on('data', (chunk) => {
    let rest = chunk;
    for (let end = rest.indexOf(0); end >= 0; end = rest.indexOf(0)) {
      const text = Buffer.concat([...chunks, rest.subarray(0, end)]).toString('utf8');
      chunks = [];
      rest = rest.subarray(end + 1);
      receive(JSON.parse(text));
    }
    if (rest.length) chunks.push(rest);
  });

  const withTimeout = (what, start) => new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Chrome không trả lời: ${what}`)), TIMEOUT_MS);
    start({
      resolve: (value) => { clearTimeout(timer); resolve(value); },
      reject: (error) => { clearTimeout(timer); reject(error); },
    });
  });
  const send = (method, params = {}, sessionId = undefined) => withTimeout(method, (call) => {
    nextId += 1;
    pending.set(nextId, call);
    input.write(`${JSON.stringify({ id: nextId, method, params, sessionId })}\0`);
  });
  const event = (method, sessionId) => withTimeout(method, (call) => waiters.push({ method, sessionId, ...call }));

  return {
    async openPage(url, { width, height, scale }) {
      const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
      const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
      await send('Page.enable', {}, sessionId);
      await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false }, sessionId);

      const loaded = event('Page.loadEventFired', sessionId);
      const settled = event('Emulation.virtualTimeBudgetExpired', sessionId);
      const [{ errorText }] = await Promise.all([
        send('Page.navigate', { url }, sessionId),
        send('Emulation.setVirtualTimePolicy', { policy: 'pauseIfNetworkFetchesPending', budget: SETTLE_MS }, sessionId),
        loaded,
        settled,
      ]);
      if (errorText) throw new Error(`Không mở được ${url}: ${errorText}`);

      return {
        async evaluate(expression) {
          const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true }, sessionId);
          if (exceptionDetails) throw new Error(`Script đo lỗi: ${exceptionDetails.exception?.description ?? exceptionDetails.text}`);
          return result.value;
        },
        async screenshot() {
          const { data } = await send('Page.captureScreenshot', { format: 'png' }, sessionId);
          return Buffer.from(data, 'base64');
        },
      };
    },
    async close() {
      child.kill();
      await exited;
      rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    },
  };
}
