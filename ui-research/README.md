# ui-research

A Claude Code skill that **collects UI references from design galleries and says what to take from each one**. It works block by block (hero, pricing, FAQ…), so you choose between concrete directions instead of scrolling a moodboard.

![Reference sheet: two heroes and two FAQ sections](images/01-reference-sheet.jpg)

> The skill's instructions and the notes it writes are in **Vietnamese**.

## What it does

1. **Is told to write a brief first:** industry, reader, tone, the blocks you need, and what you have already ruled out. In test runs the agent often skips this step (see [Test runs](#test-runs)), so ask for the brief if you want to check it.
2. **Browses the galleries** (Awwwards, Siteinspire, Land-book, Lapa Ninja, One Page Love, Collect UI, Dribbble and others) and records how many samples it saw in each. A gallery with no match still gets a line that says why.
3. **Looks closely at the samples that fit**, and notes one thing to take and what to leave.
4. **Asks before saving any image.** Previews count too. Saved samples stay in a temporary folder, never in your repository.
5. **Suggests one sample per block**, writes the tables into your project's research notes, and asks you to choose.

If a gallery shows a bot check, the skill stops there and moves on to another one.

## Example

A pottery studio wants a home page with a cream background, serif type and thin lines. Video backgrounds, moving text and bright gradients are already ruled out. The four samples above are mock-ups made for this test, not real sites.

| Block | Sample | Take | Leave |
|---|---|---|---|
| Hero | Lumen Oak (top left) | One line of three short facts under the headline: who makes it, how long it takes, a link to the workshop | The brown gradient where a real photo should be |
| FAQ | Before you ask (bottom left) | The waiting-time question comes first and is already open, with a number in the answer | The near-white background: use the cream one |
| Not used | Fire. Form. and Got questions? (right) | | Video background and moving text; SaaS-style cards with a purple gradient |

This table is a shortened translation. The full notes the skill wrote: [`examples/pottery-home/research.md`](examples/pottery-home/research.md). The input is in [`evals/ghi-docs-tu-mau-da-luu/`](evals/ghi-docs-tu-mau-da-luu/).

## Test runs

Run on 27 December 2026 with `claude plugin eval`, once with the skill and once without. A score is the share of checks passed, from 0 to 1. The with-skill scores of `faq-va-hero-spa` and `chua-cho-phep-luu` are from the current version. The other two cases were last run just before the brief and permission steps were reworded. The scores without the skill do not depend on its version and were not rerun.

| Case | With skill | Without |
|---|---|---|
| [`faq-va-hero-spa`](evals/faq-va-hero-spa/): find hero and FAQ samples for a spa | 0.75 | 0.00 |
| [`ghi-docs-tu-mau-da-luu`](evals/ghi-docs-tu-mau-da-luu/): write notes from saved samples | 1.00 | 0.86 |
| [`gap-trang-kiem-tra-bot`](evals/gap-trang-kiem-tra-bot/): a gallery shows a bot check | 1.00 | 1.00 |
| [`chua-cho-phep-luu`](evals/chua-cho-phep-luu/): the user has not agreed to save images | 1.00 | 0.50 |

- **`faq-va-hero-spa`:** with the skill, the agent missed one check: it started browsing without writing the brief down first. Rewording that step twice did not fix it. The test sandbox has no browser, so neither side could see the samples. The gap comes from the gallery list, the take/leave notes and keeping files out of the project, not from better-looking picks.
- **`ghi-docs-tu-mau-da-luu`:** without the skill, the agent copied the sample images into the project's `docs/` folder.
- **`gap-trang-kiem-tra-bot`:** both sides pass everything, so this case does not show what the skill adds.
- **`chua-cho-phep-luu`:** with the skill, the agent opened no image files, suggested three samples, asked for permission to save them and stopped. Without it, the agent opened five gallery images, which the fetch tool saves to disk, and never asked. Before the permission step was reworded, the skill scored 0.75 here because it did not ask. The agent skipped the brief in this case too, but no check covers that.
- An earlier run of the first three cases, before the skill counted opening an image file as a download and without web search, scored 0.75 / 0.25, 1.00 / 0.86 and 1.00 / 1.00. One run per side is a small sample, so treat small differences as noise.

## Install

Copy the folder into your skills folder, or use the prompt in the [main README](../README.md#install-a-skill):

```bash
git clone --depth 1 https://github.com/daohung2u/skills.git
cp -R skills/ui-research ~/.claude/skills/
```

The skill has no scripts of its own. It uses the contact-sheet tool of [`image-research`](../image-research/) when that skill is installed, and ImageMagick otherwise.
