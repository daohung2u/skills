"""Happy path: chạy render_project_files.py như agent gọi, cho mọi cặp stack và package manager."""
import json
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[2] / "render_project_files.py"
ASSETS = SCRIPT.parent.parent / "assets"

COMMANDS = ["plan-feature", "implement", "review-impl"]
FILES = {
    "CLAUDE.md",
    "docs/structure.md",
    "docs/coding-standards.md",
    ".claude/settings.json",
    *(f".claude/commands/{name}.md" for name in COMMANDS),
}
STACK_TITLE = {"go-wails": "Go + Wails", "html": "HTML"}
# Lệnh của app phải có trong CLAUDE.md, theo stack và package manager.
APP_COMMANDS = {
    ("go-wails", "npm"): ["npm --prefix frontend test", "npm --prefix frontend run test:e2e",
                          "npm --prefix frontend exec -- playwright install chromium"],
    ("go-wails", "pnpm"): ["pnpm --dir frontend run test", "pnpm --dir frontend run test:e2e",
                           "pnpm --dir frontend exec playwright install chromium"],
    ("go-wails", "bun"): ["bun --cwd=frontend run test", "bun --cwd=frontend run test:e2e",
                          "bun --cwd=frontend run playwright install chromium"],
    ("html", "npm"): ["npm run dev", "npm test", "npx playwright test", "npm run build"],
    ("html", "pnpm"): ["pnpm run dev", "pnpm run test", "pnpm exec playwright test", "pnpm run build"],
    ("html", "bun"): ["bun run dev", "bun run test", "bunx playwright test", "bun run build"],
}
WAILS_COMMANDS = ["wails3 dev", "wails3 build", "wails3 package", "wails3 task run:server",
                  "wails3 task common:generate:bindings"]
# Dấu vết của Wails v2: CLI `wails`, file cấu hình, thư mục binding và cổng dev cũ.
WAILS_V2 = re.compile(r"\bwails (?:dev|build|init|doctor|generate)\b|wails\.json|wailsjs|\b34115\b")
# Cố ý không dùng leftover_npm của script: lưới kiểm của script hỏng thì test này vẫn phải thấy.
ANY_NPM = re.compile(r"\bnp[mx] \S.*")
TOOLING = ("npm ci --prefix .claude/skills/", "npx skills ")


class RenderCli(unittest.TestCase):
    def render(self, stack, pm):
        tmp = tempfile.TemporaryDirectory(prefix="new-app-setup-")
        self.addCleanup(tmp.cleanup)
        out = Path(tmp.name) / "out"
        run = subprocess.run([sys.executable, "-B", str(SCRIPT), "--stack", stack, "--pm", pm, "--out", str(out)],
                             capture_output=True, encoding="utf-8")
        self.assertEqual(run.returncode, 0, run.stdout + run.stderr)
        return {p.relative_to(out).as_posix(): p.read_bytes().decode("utf-8")
                for p in out.rglob("*") if p.is_file()}

    def test_every_stack_and_package_manager(self):
        for (stack, pm), commands in APP_COMMANDS.items():
            with self.subTest(stack=stack, pm=pm):
                files = self.render(stack, pm)
                claude_md, structure = files["CLAUDE.md"], files["docs/structure.md"]
                other = STACK_TITLE["html" if stack == "go-wails" else "go-wails"]

                self.assertEqual(set(files), FILES)
                self.assertIn("Agent", json.loads(files[".claude/settings.json"])["permissions"]["deny"])

                self.assertIn(f"## Stack và lệnh ({STACK_TITLE[stack]})", claude_md)
                self.assertNotIn(f"## Stack và lệnh ({other})", claude_md)
                self.assertIn(f"\n## {STACK_TITLE[stack]}\n", structure)
                self.assertNotIn(f"\n## {other}\n", structure)

                for command in commands + (WAILS_COMMANDS if stack == "go-wails" else []):
                    self.assertIn(f"`{command}`", claude_md)
                self.assertIn("npm ci --prefix .claude/skills/md-document-html/scripts", claude_md)
                self.assertEqual([(rel, hit) for rel, text in files.items() for hit in WAILS_V2.findall(text)], [])

                if pm == "npm":
                    for name in COMMANDS:
                        self.assertEqual(files[f".claude/commands/{name}.md"].encode("utf-8"),
                                         (ASSETS / "commands" / f"{name}.md").read_bytes())
                else:
                    left = [(rel, hit) for rel, text in files.items() for hit in ANY_NPM.findall(text)
                            if not hit.startswith(TOOLING)]
                    self.assertEqual(left, [], "còn lệnh npm/npx của app")


if __name__ == "__main__":
    unittest.main()
