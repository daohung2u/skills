#!/usr/bin/env python3
"""Sinh các file khởi tạo project từ assets/ của skill new-app-setup.

Dùng:
  python3 render_project_files.py --stack go-wails|html --pm npm|pnpm|bun --out <thư-mục-tạm>

Script chỉ ghi vào --out (thư mục phải trống hoặc chưa có), không đụng vào project.
Agent so từng file với project rồi mới chép sang, để không ghi đè file đã có.

Template trong assets/ viết theo npm. Với pnpm hoặc bun, script đổi các lệnh của app
theo bảng PM_TABLE (cũng có trong references/package-managers.md). Lệnh của công cụ
(`npx skills ...`, `npm ci --prefix .claude/skills/...`) giữ nguyên vì không thuộc app.
"""
import argparse
import re
import sys
from pathlib import Path

SKILL_DIR = Path(__file__).resolve().parent.parent
ASSETS = SKILL_DIR / "assets"

# Thứ tự quan trọng: chuỗi dài hơn đứng trước để không bị chuỗi ngắn thay mất.
PM_TABLE = [
    ("npm --prefix frontend exec -- playwright install chromium",
     "pnpm --dir frontend exec playwright install chromium",
     "bun --cwd=frontend run playwright install chromium"),
    ("npm --prefix frontend run test:e2e",
     "pnpm --dir frontend run test:e2e",
     "bun --cwd=frontend run test:e2e"),
    ("npm --prefix frontend test -- <file>",
     "pnpm --dir frontend run test <file>",
     "bun --cwd=frontend run test <file>"),
    ("npm --prefix frontend test",
     "pnpm --dir frontend run test",
     "bun --cwd=frontend run test"),
    ("npm --prefix frontend run dev",
     "pnpm --dir frontend run dev",
     "bun --cwd=frontend run dev"),
    ("npm test -- <file>", "pnpm run test <file>", "bun run test <file>"),
    ("npm test", "pnpm run test", "bun run test"),
    ("npx playwright install chromium",
     "pnpm exec playwright install chromium",
     "bunx playwright install chromium"),
    ("npx playwright test", "pnpm exec playwright test", "bunx playwright test"),
    ("npm run dev", "pnpm run dev", "bun run dev"),
    ("npm run build", "pnpm run build", "bun run build"),
]

# Các lệnh npm/npx được phép còn lại sau khi đổi: chúng là công cụ, không phải app.
TOOLING = [
    re.compile(r"npm ci --prefix \.claude/skills/"),
    re.compile(r"npx skills "),
]
APP_NPM = re.compile(r"\bnp[mx] [a-z@-]")


def apply_pm(text: str, pm: str) -> str:
    if pm == "npm":
        return text
    col = 1 if pm == "pnpm" else 2
    for row in PM_TABLE:
        text = text.replace(row[0], row[col])
    return text


def leftover_npm(text: str):
    """Trả về các dòng còn lệnh npm/npx của app (không phải công cụ)."""
    bad = []
    for n, line in enumerate(text.splitlines(), 1):
        stripped = line
        for pat in TOOLING:
            stripped = pat.sub("", stripped)
        if APP_NPM.search(stripped):
            bad.append((n, line.strip()))
    return bad


def render(stack: str, pm: str):
    read = lambda rel: (ASSETS / rel).read_text(encoding="utf-8")
    files = {
        "CLAUDE.md": read("claude-md/base.md") + read(f"claude-md/stack-{stack}.md"),
        "docs/structure.md": read("structure/base.md") + read(f"structure/{stack}.md"),
        "docs/coding-standards.md": read("coding-standards.md"),
        ".claude/commands/plan-feature.md": read("commands/plan-feature.md"),
        ".claude/commands/implement.md": read("commands/implement.md"),
        ".claude/commands/review-impl.md": read("commands/review-impl.md"),
        ".claude/settings.json": read("settings.json"),
    }
    return {k: apply_pm(v, pm) for k, v in files.items()}


def main():
    # In tiếng Việt an toàn ở mọi terminal.
    for s in (sys.stdout, sys.stderr):
        if hasattr(s, "reconfigure"):
            s.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--stack", required=True, choices=["go-wails", "html"])
    ap.add_argument("--pm", required=True, choices=["npm", "pnpm", "bun"])
    ap.add_argument("--out", required=True, help="thư mục tạm, ngoài project")
    args = ap.parse_args()

    out = Path(args.out).resolve()
    if out.exists() and any(out.iterdir()):
        sys.exit(f"{out} không trống. Chọn thư mục tạm khác để không ghi đè gì.")

    files = render(args.stack, args.pm)
    problems = []
    for rel, text in files.items():
        dest = out / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        # newline="" để file giống từng byte trên mọi hệ điều hành (không đổi \n thành \r\n).
        with open(dest, "w", encoding="utf-8", newline="") as f:
            f.write(text)
        print(f"wrote {rel}")
        if args.pm != "npm":
            problems += [(rel, n, l) for n, l in leftover_npm(text)]

    if problems:
        print("\nCòn lệnh npm/npx của app chưa đổi (sửa tay theo references/package-managers.md):")
        for rel, n, l in problems:
            print(f"  {rel}:{n}: {l}")
        sys.exit(2)


if __name__ == "__main__":
    main()
