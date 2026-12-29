"""Trường hợp biên và lỗi của render_project_files.py."""
import contextlib
import io
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

SCRIPTS = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(SCRIPTS))
import render_project_files as r  # noqa: E402


class LeftoverNpm(unittest.TestCase):
    def test_reports_app_commands(self):
        for command in ["npm install vue", "npm run lint", "npm test", "npm --prefix frontend run lint",
                        "npx vitest", "npx --yes vite", "npx @scope/tool"]:
            with self.subTest(command):
                self.assertEqual(r.leftover_npm(f"dòng đầu\n  - chạy `{command}`"), [(2, f"- chạy `{command}`")])

    def test_ignores_tooling_and_other_package_managers(self):
        for line in ["npx skills add a/b -p", "npm ci --prefix .claude/skills/md-document-html/scripts",
                     "pnpm run dev", "pnpm --dir frontend run test", "bun run dev", "bunx playwright test",
                     "chọn npm, pnpm hoặc bun", ""]:
            with self.subTest(line):
                self.assertEqual(r.leftover_npm(line), [])

    def test_tooling_does_not_hide_an_app_command_on_the_same_line(self):
        line = "`npx skills update` rồi `npm run lint`"
        self.assertEqual(r.leftover_npm(line), [(1, line)])


class PmTable(unittest.TestCase):
    def test_each_command_becomes_the_one_for_that_package_manager(self):
        for npm, pnpm, bun in r.PM_TABLE:
            with self.subTest(npm):
                self.assertEqual(r.apply_pm(f"`{npm}`", "npm"), f"`{npm}`")
                self.assertEqual(r.apply_pm(f"`{npm}`", "pnpm"), f"`{pnpm}`")
                self.assertEqual(r.apply_pm(f"`{npm}`", "bun"), f"`{bun}`")

    def test_tooling_commands_stay_npm(self):
        text = "npx skills update; npm ci --prefix .claude/skills/md-document-html/scripts"
        for pm in ["npm", "pnpm", "bun"]:
            self.assertEqual(r.apply_pm(text, pm), text)

    def test_reference_doc_has_the_same_table(self):
        # Agent đổi lệnh bằng tay theo tài liệu khi máy không có Python, nên hai bảng phải như nhau.
        doc = (r.SKILL_DIR / "references" / "package-managers.md").read_text(encoding="utf-8")
        section = doc.split("## Bảng đổi lệnh của app")[1].split("\n## ")[0]
        rows = [tuple(cell.strip().strip("`") for cell in line.strip("|").split("|"))
                for line in section.splitlines() if line.startswith("| `")]
        self.assertEqual(rows, r.PM_TABLE)


class Main(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory(prefix="new-app-setup-")
        self.addCleanup(tmp.cleanup)
        self.dir = Path(tmp.name)

    def main(self, stack="go-wails", pm="pnpm", out=None):
        """Trả về (mã thoát, những gì in ra)."""
        argv = ["render", "--stack", stack, "--pm", pm, "--out", str(out or self.dir / "out")]
        printed = io.StringIO()
        with mock.patch.object(sys, "argv", argv), contextlib.redirect_stdout(printed), \
                contextlib.redirect_stderr(printed):
            try:
                r.main()
                code = 0
            except SystemExit as e:
                code = e.code
        return code, printed.getvalue()

    def test_exits_2_and_names_the_line_when_a_command_has_no_mapping(self):
        missing = "npm --prefix frontend run dev"
        table = [row for row in r.PM_TABLE if row[0] != missing]
        self.assertEqual(len(table), len(r.PM_TABLE) - 1)
        with mock.patch.object(r, "PM_TABLE", table):
            code, printed = self.main()
        self.assertEqual(code, 2)
        self.assertRegex(printed, r"\.claude/commands/implement\.md:\d+: .*" + missing)

    def test_refuses_a_folder_that_is_not_empty_and_leaves_it_alone(self):
        (self.dir / "CLAUDE.md").write_text("của user", encoding="utf-8")
        code, _ = self.main(out=self.dir)
        self.assertIn("không trống", str(code))
        self.assertEqual([p.name for p in self.dir.iterdir()], ["CLAUDE.md"])
        self.assertEqual((self.dir / "CLAUDE.md").read_text(encoding="utf-8"), "của user")

    def test_accepts_an_empty_folder(self):
        self.assertEqual(self.main(out=self.dir)[0], 0)
        self.assertTrue((self.dir / "CLAUDE.md").is_file())

    def test_rejects_unknown_stack_and_package_manager(self):
        for bad in [{"stack": "electron"}, {"pm": "yarn"}]:
            with self.subTest(bad):
                code, printed = self.main(**bad)
                self.assertEqual(code, 2)
                self.assertIn("invalid choice", printed)
                self.assertFalse((self.dir / "out").exists())


if __name__ == "__main__":
    unittest.main()
