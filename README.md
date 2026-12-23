# Color Palette Tester

See which colors in a palette are readable together. It works out the WCAG 2.1 contrast ratio for every pair of colors, as text and as background.

**Live site: https://kartikanand.github.io/color-palette-tester/**

## Features

- A grid of every pair, updated as you type, with the ratio and its grade: AAA, AA, large text only, or fail
- Hex values or the color picker, up to 12 colors
- Paste a list of colors, or some CSS, to load a whole palette
- The palette is kept in the link, so you can bookmark or share it

Plain HTML, CSS and JavaScript modules, with no dependencies and no build step.

## Run locally

```sh
python3 -m http.server
```

Then open http://localhost:8000.

## Test

```sh
node --test
```
