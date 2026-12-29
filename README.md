# skills

[Claude Code](https://code.claude.com/docs/en/skills) skills: two turn Markdown into documents, one sets up a new app project, two research stock photos and UI references for a page, one checks a running UI against its design, one annotates screenshots.

| Skill | What it does |
|---|---|
| [`md-document-html`](md-document-html/) | Turns Markdown into one self-contained HTML page that reads like a printed document: A4 sheets, cover, contents, outline pane, print to PDF. |
| [`md-office-docs`](md-office-docs/) | Builds Word (.docx), PDF and PowerPoint (.pptx) files from the same Markdown, with your colours and font: heading styles, contents with page numbers, native editable slides with card and step layouts. |
| [`new-app-setup`](new-app-setup/) | Sets up a new app project (HTML + Vite or Go + Wails): installs the project skills, writes CLAUDE.md, docs and the `/plan-feature` → `/implement` → `/review-impl` commands, scaffolds the app and initialises git. |
| [`image-research`](image-research/) | Finds free stock photos (Pexels, Unsplash, Pixabay) by theme for a page: browses several result pages, zooms in to check for logos, text, faces and map labels, then writes up one pick per theme with backups. Asks before downloading. The instructions are in Vietnamese. |
| [`ui-research`](ui-research/) | Collects UI references from design galleries for a page or a block, and writes up what to take and what to leave from each, block by block. Asks before saving anything. The instructions are in Vietnamese. |
| [`verify-ui`](verify-ui/) | Compares a running web or iOS Simulator app with its Claude Design canvas or HTML mockup: crops each section side by side, scores it on 7 criteria and lists the differences. The instructions are in Vietnamese. |
| [`screenshot-highlight`](screenshot-highlight/) | Takes a screenshot of a web page or HTML file, or an existing image, and highlights parts of it: yellow frames, numbered badges, text highlights and solid masks over private data. The instructions are in Vietnamese. |

The two Markdown skills read the same `doc.json` and `tokens.json`, so one folder of Markdown can become a web page and three office files.

![md-document-html sample](md-document-html/images/01-desktop-schedule.png)

![md-office-docs sample slides](md-office-docs/images/01-slides.png)

![new-app-setup workflow](new-app-setup/images/01-workflow.png)

![image-research zooming in on candidate photos](image-research/images/02-zoomed-crops.jpg)

![ui-research reference sheet](ui-research/images/01-reference-sheet.jpg)

![verify-ui comparing a design with the running app](verify-ui/images/01-mobile-spacing.png)

![screenshot-highlight framing a button and its menu](screenshot-highlight/images/01-full-page.png)

## Install a skill

Paste this into Claude Code, with the skill name you want (`md-document-html`, `md-office-docs`, `new-app-setup`, `image-research`, `ui-research`, `verify-ui` or `screenshot-highlight`):

```text
Install the <skill-name> skill from https://github.com/daohung2u/skills for me:
1. Clone the repository with --depth 1 into a temporary folder.
2. Copy its <skill-name> folder to ~/.claude/skills/<skill-name>. If that folder already exists, ask me before replacing it.
3. If ~/.claude/skills/<skill-name>/scripts/package-lock.json exists, run: npm ci --prefix ~/.claude/skills/<skill-name>/scripts
4. If ~/.claude/skills/<skill-name>/scripts/package.json exists, run the skill's tests: npm test --prefix ~/.claude/skills/<skill-name>/scripts
5. Tell me the test result.
Do not run any other script from the repository, and delete the temporary clone when done.
```

Or by hand (copy only the skills you want):

```bash
git clone --depth 1 https://github.com/daohung2u/skills.git
cp -R skills/md-document-html skills/md-office-docs skills/new-app-setup skills/image-research skills/ui-research skills/verify-ui skills/screenshot-highlight ~/.claude/skills/
npm ci --prefix ~/.claude/skills/md-document-html/scripts
npm ci --prefix ~/.claude/skills/md-office-docs/scripts
npm ci --prefix ~/.claude/skills/screenshot-highlight/scripts
```

Requirements: Node.js 20 or later for `md-document-html`, 20.6 or later for `md-office-docs`. `md-office-docs` also needs Chrome, Chromium or Edge for PDF output; DOCX and PPTX work without a browser. `new-app-setup` checks for Node, git, Python 3 and, for desktop apps, Go and Wails, and asks before installing anything. Its script tests need Python 3; the skill itself works without it. `image-research` builds its contact-sheet tool with `swiftc` from the Xcode Command Line Tools on macOS and uses ImageMagick elsewhere; `ui-research` uses the same tool when both are installed. `verify-ui` needs macOS, Node.js and Google Chrome; mobile apps also need Xcode and [Maestro](https://maestro.dev). `screenshot-highlight` needs Node.js 20 or later and Google Chrome; finding text inside an existing image also needs macOS with the Xcode Command Line Tools.

Claude Code picks the skills up in new sessions. Each skill's own README has the details.

## License

[MIT](LICENSE)
