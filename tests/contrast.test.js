import test from "node:test";
import assert from "node:assert/strict";
import { MAX_COLORS, contrast, formatRatio, grade, normalizeHex, parsePalette } from "../js/contrast.js";

test("normalizeHex", () => {
  assert.equal(normalizeHex("#ABC"), "#aabbcc");
  assert.equal(normalizeHex(" 1A2b3C "), "#1a2b3c");
  for (const bad of ["", "#12", "#12345", "red", "#ggg"]) assert.equal(normalizeHex(bad), null, bad);
});

test("parsePalette reads lists, CSS and link hashes", () => {
  assert.deepEqual(parsePalette("#fff, #000\n#e94560"), ["#ffffff", "#000000", "#e94560"]);
  assert.deepEqual(parsePalette("--bg: #1a1a2e; --fg: #f5f0e1;"), ["#1a1a2e", "#f5f0e1"]);
  assert.deepEqual(parsePalette("#1a1a2e-f5f0e1"), ["#1a1a2e", "#f5f0e1"]);
  assert.deepEqual(parsePalette("#ffffff#FFF"), ["#ffffff"]);
  assert.deepEqual(parsePalette("nothing here"), []);
});

test("parsePalette stops at the limit", () => {
  const many = Array.from({ length: 20 }, (_, i) => "#0000" + (16 + i).toString(16)).join(" ");
  assert.equal(parsePalette(many).length, MAX_COLORS);
});

test("contrast matches known WCAG values", () => {
  assert.equal(formatRatio(contrast("#000000", "#ffffff")), "21.00");
  assert.equal(formatRatio(contrast("#123456", "#123456")), "1.00");
  assert.equal(formatRatio(contrast("#767676", "#ffffff")), "4.54");
  assert.equal(formatRatio(contrast("#777777", "#ffffff")), "4.47");
  assert.equal(contrast("#e94560", "#f5f0e1"), contrast("#f5f0e1", "#e94560"));
});

test("grade boundaries, and rounding never hides a failure", () => {
  assert.deepEqual([7, 6.99, 4.5, 4.49, 3, 2.99].map(grade), ["AAA", "AA", "AA", "Large", "Large", "Fail"]);
  assert.equal(formatRatio(4.4999), "4.49");
});
