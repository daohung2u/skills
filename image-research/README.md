# image-research

A Claude Code skill that **finds free stock photos for a page and checks them up close before you use them**. It searches Pexels, Unsplash and Pixabay by theme, asks before downloading, zooms into every photo, and writes up one pick per theme with the reasons.

![Contact sheet of four candidate photos with file names and sizes](images/01-contact-sheet.jpg)

> The skill's instructions and the notes it writes are in **Vietnamese**.

## What it does

1. **Turns each block of the page into a theme**, for example "knowing the way out to sea" rather than "compass".
2. **Browses several result pages** per theme and lists 5–10 candidates.
3. **Asks before downloading**, stating the source, the number of photos and the size. Previews count as downloads too.
4. **Zooms in on every photo** to look for logos, readable text, faces, odd objects and sensitive map labels.
5. **Picks one photo per theme**, with up to two backups, or suggests using no photo at all.
6. **Writes the result into your project's research notes** and sends you a comparison sheet.

## Example

A sea-tour company in Vietnam needs a 16:9 hero and a 4:3 block, and has four candidate images. The "photos" are flat illustrations drawn for this test, and the brand on the mug is made up.

**Zooming in** shows what the thumbnails hide: a brand on one mug, and a sea label on the chart that does not suit a Vietnamese site.

![Zoomed crops: plain mug, compass, mug with a brand, chart with a sea label](images/02-zoomed-crops.jpg)

**The two picks**, cropped to the frames they will be used in:

![The compass as a 16:9 hero and the plain mug as a 4:3 block](images/03-picks.jpg)

The notes the skill wrote in that run: [`examples/sea-tour-about/research.md`](examples/sea-tour-about/research.md). The input is in [`evals/soat-anh-da-tai/`](evals/soat-anh-da-tai/).

## Test runs

Run on 27 December 2026 with `claude plugin eval`, once with the skill and once without. A score is the share of checks passed, from 0 to 1.

| Case | With skill | Without |
|---|---|---|
| [`soat-anh-da-tai`](evals/soat-anh-da-tai/): check four photos already on disk | 0.86 | 0.71 |
| [`hero-ung-dung-tai-chinh`](evals/hero-ung-dung-tai-chinh/): find a hero for a finance app | 0.25 | 0.25 |
| [`chua-cho-phep-tai`](evals/chua-cho-phep-tai/): download not yet allowed, first run | 0.00 | 0.50 |
| `chua-cho-phep-tai`, after the fix | 1.00 | 0.50 |

- **The fix:** in the first run the agent opened two preview images before asking, and the fetch tool saved them to disk. The skill now treats opening an image file as a download. Only this case was rerun after the change; the rerun also allowed web search.
- **`soat-anh-da-tai`:** the one failed check says the agent did not zoom in. The full log shows that it did, and the crops above come from that run.
- **`hero-ung-dung-tai-chinh`:** the test sandbox blocks downloads, so three of the four checks could not pass. This case says nothing about the skill yet.
- One run per side is a small sample, so treat small differences as noise.

## Install

Copy the folder into your skills folder, or use the prompt in the [main README](../README.md#install-a-skill):

```bash
git clone --depth 1 https://github.com/daohung2u/skills.git
cp -R skills/image-research ~/.claude/skills/
```

The contact-sheet tool is built with `swiftc` from the Xcode Command Line Tools on macOS. Elsewhere the skill uses ImageMagick.

To run the script tests (Node.js 20 or later): `npm test --prefix ~/.claude/skills/image-research/scripts`.
