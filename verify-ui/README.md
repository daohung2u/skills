# verify-ui

A Claude Code skill that **compares a running app with its approved design, section by section**. It works with a Claude Design canvas or an HTML mockup, and with web apps or the iOS Simulator. You get side-by-side crops at the same scale, a score, and a list of exact differences.

![Cart item, design on the left and app on the right: the text sits further from the picture in the app](images/01-mobile-spacing.png)

> The skill's instructions and its reports are in **Vietnamese**.

## What it does

1. **Measures the design:** renders each artboard and records the position of every block.
2. **Opens the real app** with test data that matches the design.
3. **Crops the same section from both** and puts them side by side at the same scale.
4. **Scores each section on 7 criteria:** layout, spacing, colour, type, components, wording and state.
5. **Lists every difference** with both values and, where it can, the line of code to change.
6. **Fixes the code only if you say so**, then measures again.

It needs a design to compare with. It does not give general opinions on how a screen looks.

## Example

The cart screen and the orders page below were built for the tests, with differences planted on purpose. In each picture the design ("Canvas") is on the left and the app on the right.

**Wrong button text** (cart screen): the design says "Đặt hàng" (place order), the app says "Thanh toán" (pay).

![Bottom bar: the button text differs](images/02-mobile-button-text.png)

**Gap too wide** (orders page): 12 px in the design, 20 px in the app.

![Filter bar: the buttons are further apart in the app](images/03-web-filter-gap.png)

The report the skill wrote for the cart screen: [`examples/cart-screen/report.md`](examples/cart-screen/report.md). It scored 94.6 out of 100, just under the pass mark of 95. The input is in [`evals/mobile-man-da-chup/`](evals/mobile-man-da-chup/).

The pictures were made afterwards by running the skill's scripts on the same input, because the test sandbox blocks Chrome.

## Test runs

Run on 27 December 2026 with `claude plugin eval`, once with the skill and once without. A score is the share of checks passed, from 0 to 1.

| Case | With skill | Without |
|---|---|---|
| [`khong-co-canvas`](evals/khong-co-canvas/): no design to compare with | 1.00 | 1.00 |
| [`mobile-man-da-chup`](evals/mobile-man-da-chup/): cart screen, already captured | 0.88 | 0.88 |
| [`web-lech-co-san`](evals/web-lech-co-san/): orders page with planted differences | 0.78 | 0.78 |

- **The scores are the same with and without the skill,** so these runs do not show a benefit yet.
- **The failed checks come from the sandbox.** It blocks Chrome and opening a port, so the agent could not run the web app or make side-by-side pictures, which is the main thing the skill adds. It compared the code and said so in the report.
- With the skill, both reports found every planted difference.

## Install

Copy the folder into your skills folder, or use the prompt in the [main README](../README.md#install-a-skill):

```bash
git clone --depth 1 https://github.com/daohung2u/skills.git
cp -R skills/verify-ui ~/.claude/skills/
```

Needs macOS, Node.js 20 or later and Google Chrome. Mobile apps also need Xcode and [Maestro](https://maestro.dev).

To run the script tests: `npm test --prefix ~/.claude/skills/verify-ui/scripts`.
