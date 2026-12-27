import { deflateSync, inflateSync } from 'node:zlib';

// PNG 8-bit RGB / RGBA, không interlace: đủ cho ảnh của Chrome headless và ảnh mẫu trong test.
export function readPng(buffer) {
  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  const channels = { 2: 3, 6: 4 }[buffer[25]];
  if (buffer[24] !== 8 || !channels || buffer[28] !== 0) throw new Error('Unsupported PNG');
  const idat = [];
  for (let at = 8; at < buffer.length; ) {
    const length = buffer.readUInt32BE(at);
    if (buffer.toString('latin1', at + 4, at + 8) === 'IDAT') idat.push(buffer.subarray(at + 8, at + 8 + length));
    at += length + 12;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * channels;
  const pixels = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)];
    for (let i = 0; i < stride; i += 1) {
      const at = y * stride + i;
      const left = i >= channels ? pixels[at - channels] : 0;
      const up = y ? pixels[at - stride] : 0;
      const corner = y && i >= channels ? pixels[at - stride - channels] : 0;
      const p = left + up - corner;
      const [dl, du, dc] = [left, up, corner].map((v) => Math.abs(p - v));
      const paeth = dl <= du && dl <= dc ? left : du <= dc ? up : corner;
      pixels[at] = raw[y * (stride + 1) + 1 + i] + [0, left, up, (left + up) >> 1, paeth][filter];
    }
  }
  const count = ([r, g, b]) => {
    let n = 0;
    for (let i = 0; i < pixels.length; i += channels) {
      if (pixels[i] === r && pixels[i + 1] === g && pixels[i + 2] === b) n += 1;
    }
    return n;
  };
  return { width, height, count };
}

function crc32(buffer) {
  let crc = ~0;
  for (const byte of buffer) {
    crc ^= byte;
    for (let k = 0; k < 8; k += 1) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return ~crc >>> 0;
}

// Ảnh nền một màu, vẽ thêm các ô màu: { x, y, w, h, color }.
export function makePng(width, height, background, blocks) {
  const raw = Buffer.alloc((width * 3 + 1) * height);
  const fill = (x, y, w, h, color) => {
    for (let row = y; row < y + h; row += 1) {
      for (let col = x; col < x + w; col += 1) raw.set(color, row * (width * 3 + 1) + 1 + col * 3);
    }
  };
  fill(0, 0, width, height, background);
  for (const { x, y, w, h, color } of blocks) fill(x, y, w, h, color);
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0)),
  ]);
}
