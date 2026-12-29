# new-app-setup

A Claude Code skill that **sets up a new app project** so later sessions build features through one fixed, reviewable workflow: design system first, an approved plan before code, TDD, and a review that records lessons.

![Workflow: five setup steps once per project, then the plan → implement → review loop for every feature](images/01-workflow.png)

The skill writes the ground rules and the commands. It does not write feature code.

> The skill's instructions and the files it writes (CLAUDE.md, docs, commands) are in **Vietnamese**.

## What it does

1. **Checks the tools** it needs: Node and npm, git, Python 3 (optional), and Go plus `wails3` for a desktop app. Anything missing is offered for install, and nothing is installed without your yes.
2. **Asks for the app name, the stack and the package manager.**
   - Stacks: **HTML** (HTML/CSS/JS with Vite, runs in the browser) or **Go + Wails** (desktop app, Go backend, web frontend).
   - Package managers: npm, pnpm or bun.
3. **Installs skills into the project** (`.claude/skills/`, not global), after asking:
   - [`impeccable`](https://github.com/pbakaus/impeccable) for the design system (`PRODUCT.md`, `DESIGN.md`);
   - `grilling`, `tdd`, `domain-modeling` and `research` from [`mattpocock/skills`](https://github.com/mattpocock/skills) for interviews, TDD, ADRs and research;
   - [`md-document-html`](../md-document-html/) to export docs, plans, handoffs and ADRs to HTML;
   - [`verify-ui`](../verify-ui/) to score the running UI against the approved mockup, section by section (measuring needs macOS and Google Chrome; elsewhere the commands score by eye with the same criteria);
   - [`diagram-design`](https://github.com/cathrynlavery/diagram-design) for business-flow diagrams in plans;
   - [`open-artifacts`](https://github.com/openartifactsai/open-artifacts) only as a fallback when the session cannot publish Claude artifacts.
4. **Writes the project files:**

   | File | Purpose |
   |---|---|
   | `CLAUDE.md` | Principles (testable, maintainable, layered), test rules (integration for the happy path, unit for the rest), design-system rules (including one free icon set, illustration source and photo source, licensed for commercial use without attribution), how to ask the user, tech-debt rule, stack commands |
   | `docs/structure.md` | Folder layout, the role of each layer and the dependency direction |
   | `docs/coding-standards.md` | Coding standards, with a "lessons from review" section that grows over time |
   | `.claude/commands/plan-feature.md` | Interview, mockup on a Claude artifact, plan as `.md` and `.html`, with a table of who decided what. Small changes take a compact path without a mockup. Stops at an approved plan |
   | `.claude/commands/implement.md` | Build the plan with TDD, compare each UI section with the mockup, run UAT in a browser, check its own diff once. Stops and asks after three failed fixes of the same problem |
   | `.claude/commands/review-impl.md` | Review against the plan, rerun UAT, rank findings as blocker, major or minor, fix the agreed ones, record lessons |
   | `.claude/settings.json` | Auto-compact at 85% of a 400k context, thinking always on, advisor on Opus, subagents off |

   An existing file is never overwritten silently: you see the diff and choose to merge, keep or replace.
5. **Scaffolds the app** with Vite or `wails3 init`, then arranges it into the layers from `docs/structure.md` and adds Vitest and Playwright.
6. **Initialises git** with a `.gitignore` for the stack and, if you want, a first commit.

When it finishes, it offers to start the interview that creates the design system, because `CLAUDE.md` requires one before any feature work.

## Use it

Open Claude Code in an empty folder and describe the app, for example:

```text
Set up a new desktop app here: it shows how much disk space each folder takes.
```

In Claude Desktop or Cowork, the skill still writes every file. Slash commands and `.claude/settings.json` only take effect in Claude Code, so elsewhere ask for a step in words, for example "read CLAUDE.md and follow .claude/commands/plan-feature.md for feature X".

## Install

The skill has no dependencies of its own.

### Let Claude Code install it

Paste this into Claude Code:

```text
Install the new-app-setup skill from https://github.com/daohung2u/skills for me:
1. Clone the repository with --depth 1 into a temporary folder.
2. Copy its new-app-setup folder to ~/.claude/skills/new-app-setup. If that folder already exists, ask me before replacing it.
3. Tell me when it is done.
Do not run any script from the repository, and delete the temporary clone when done.
```

### Or install it by hand

```bash
git clone --depth 1 https://github.com/daohung2u/skills.git
cp -R skills/new-app-setup ~/.claude/skills/
```

Claude Code picks the skill up in new sessions.

## Requirements

- Node.js and npm, to install the project skills and run Vite, Vitest and Playwright.
- git, for the last step.
- Python 3, optional: `scripts/render_project_files.py` assembles the project files. Without Python the skill copies and joins them by hand.
- Go 1.26 or later and [Wails v3](https://v3.wails.io/) (the `wails3` CLI) for the Go + Wails stack.

The skill checks each of these and asks before installing anything.

## Files

| Path | Contents |
|---|---|
| `SKILL.md` | The workflow the agent follows |
| `assets/` | Templates for `CLAUDE.md`, `docs/structure.md`, `docs/coding-standards.md`, the three commands and `settings.json` |
| `scripts/render_project_files.py` | Assembles the templates for a stack and package manager |
| `scripts/test/` | Tests of that script |
| `references/package-managers.md` | Commands for npm, pnpm and bun |
| `references/go-wails.md` | Everything specific to the Go + Wails stack; read only when it is chosen |
| `evals/` | Test cases for `claude plugin eval` |

## Tests

The script tests need Python 3 and nothing else. From this folder:

```bash
npm test --prefix scripts                    # everything
npm run test:unit --prefix scripts           # edge cases and errors
npm run test:integration --prefix scripts    # happy path: every stack with every package manager
```

Without Python 3 they fail, but the skill still works: it joins the files by hand. They cover the script only. The workflow in `SKILL.md` is covered by the cases in `evals/`.
