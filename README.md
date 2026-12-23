# Color Palette Tester

A small web page for checking whether the colors in a palette work together as text and background. It computes the WCAG 2.1 contrast ratio for every ordered pair of colors.

**Live site: https://kartikanand.github.io/color-palette-tester/**

## Usage

No build step. Open `index.html` in a browser.

1. Enter colors as hex values (e.g. `#1a2b3c`) or with the color picker. Five slots are provided, and you can add or remove more.
2. Click **Test Palette**.
3. Each pair is shown as sample text (second color) on a background (first color), with its contrast ratio. A ratio of 4.5 or more, the WCAG AA threshold for normal text, is marked green and anything lower is marked red.

## Built with

Vanilla JavaScript and [Color.js](https://colorjs.io/), loaded from its CDN.
