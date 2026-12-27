# skills

[Claude Code](https://code.claude.com/docs/en/skills) skills: two turn Markdown into documents, one sets up a new app project, one checks a running UI against its design.

| Skill | What it does |
|---|---|
| [`md-document-html`](md-document-html/) | Turns Markdown into one self-contained HTML page that reads like a printed document: A4 sheets, cover, contents, outline pane, print to PDF. |
| [`md-office-docs`](md-office-docs/) | Builds Word (.docx), PDF and PowerPoint (.pptx) files from the same Markdown, with your colours and font: heading styles, contents with page numbers, native editable slides with card and step layouts. |
| [`new-app-setup`](new-app-setup/) | Sets up a new app project (HTML + Vite or Go + Wails): installs the project skills, writes CLAUDE.md, docs and the `/plan-feature` → `/implement` → `/review-impl` commands, scaffolds the app and initialises git. |
| [`verify-ui`](verify-ui/) | Compares a running web or iOS Simulator app with its Claude Design canvas or HTML mockup: crops each section side by side, scores it on 7 criteria and lists the differences. The instructions are in Vietnamese. |

The two Markdown skills read the same `doc.json` and `tokens.json`, so one folder of Markdown can become a web page and three office files.

![md-document-html sample](md-document-html/images/01-desktop-schedule.png)

![md-office-docs sample slides](md-office-docs/images/01-slides.png)

![new-app-setup workflow](new-app-setup/images/01-workflow.png)

## Install a skill

Paste this into Claude Code, with the skill name you want (`md-document-html`, `md-office-docs`, `new-app-setup` or `verify-ui`):

```text
Install the <skill-name> skill from https://github.com/daohung2u/skills for me:
1. Clone the repository with --depth 1 into a temporary folder.
2. Copy its <skill-name> folder to ~/.claude/skills/<skill-name>. If that folder already exists, ask me before replacing it.
3. If ~/.claude/skills/<skill-name>/scripts/package.json exists, run: npm ci --prefix ~/.claude/skills/<skill-name>/scripts. Otherwise skip steps 3 and 4.
4. Run the skill's tests: npm test --prefix ~/.claude/skills/<skill-name>/scripts
5. Tell me the test result.
Do not run any other script from the repository, and delete the temporary clone when done.
```

Or by hand (copy only the skills you want):

```bash
git clone --depth 1 https://github.com/daohung2u/skills.git
cp -R skills/md-document-html skills/md-office-docs skills/new-app-setup skills/verify-ui ~/.claude/skills/
npm ci --prefix ~/.claude/skills/md-document-html/scripts
npm ci --prefix ~/.claude/skills/md-office-docs/scripts
```

Requirements: Node.js 20 or later for `md-document-html`, 20.6 or later for `md-office-docs`. `md-office-docs` also needs Chrome, Chromium or Edge for PDF output; DOCX and PPTX work without a browser. `new-app-setup` checks for Node, git, Python 3 and, for desktop apps, Go and Wails, and asks before installing anything. `verify-ui` needs macOS, Node.js and Google Chrome; mobile apps also need Xcode and [Maestro](https://maestro.dev).

Claude Code picks the skills up in new sessions. Each skill's own README has the details; for `verify-ui`, see its [SKILL.md](verify-ui/SKILL.md).

## License

[MIT](LICENSE)
