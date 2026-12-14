import { describe, test, expect } from 'vitest';
import {
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  parseHex,
  parseColor,
  rgbString,
  hslString,
  lum,
  contrastRatio,
} from './color';

describe('hex <-> rgb <-> hsl round-trips', () => {
  const colors = ['#4f93f7', '#ff0000', '#00ff00', '#0000ff', '#808080', '#000000', '#ffffff'];

  for (const hex of colors) {
    test(`round-trips ${hex} through rgb and hsl`, () => {
      const rgb = parseHex(hex);
      expect(rgb).not.toBeNull();
      // hex -> rgb -> hex is exact
      expect(rgbToHex(rgb)).toBe(hex);
      // rgb -> hsl -> rgb returns to the original within rounding tolerance
      // (rgbToHsl quantizes h/s/l to integers, so a few units of drift is expected).
      const hsl = rgbToHsl(rgb);
      const back = hslToRgb(hsl);
      expect(Math.abs(back.r - rgb.r)).toBeLessThanOrEqual(4);
      expect(Math.abs(back.g - rgb.g)).toBeLessThanOrEqual(4);
      expect(Math.abs(back.b - rgb.b)).toBeLessThanOrEqual(4);
    });
  }
});

describe('parsing', () => {
  test("parses '#fff' shorthand", () => {
    expect(parseHex('#fff')).toEqual({ r: 255, g: 255, b: 255 });
    expect(parseColor('#fff')).toEqual({ r: 255, g: 255, b: 255 });
  });

  test("parses '#ffffff' full form", () => {
    expect(parseHex('#ffffff')).toEqual({ r: 255, g: 255, b: 255 });
  });

  test("'#fff' and '#ffffff' are equivalent", () => {
    expect(parseHex('#fff')).toEqual(parseHex('#ffffff'));
  });

  test('parses hex without a leading hash', () => {
    expect(parseHex('4f93f7')).toEqual({ r: 79, g: 147, b: 247 });
  });

  test('parses an rgb() string', () => {
    expect(parseColor('rgb(79, 147, 247)')).toEqual({ r: 79, g: 147, b: 247 });
  });

  test('parses a bare triple as rgb', () => {
    expect(parseColor('79, 147, 247')).toEqual({ r: 79, g: 147, b: 247 });
  });

  test('parses an hsl() string', () => {
    // hsl(0, 100%, 50%) is pure red
    expect(rgbToHex(parseColor('hsl(0, 100%, 50%)'))).toBe('#ff0000');
  });

  test('invalid input returns null', () => {
    expect(parseHex('nope')).toBeNull();
    expect(parseColor('not-a-color')).toBeNull();
    expect(parseColor('')).toBeNull();
    expect(parseColor(null)).toBeNull();
  });
});

describe('string formatters', () => {
  test('rgbString', () => {
    expect(rgbString({ r: 79, g: 147, b: 247 })).toBe('rgb(79, 147, 247)');
  });

  test('hslString', () => {
    expect(hslString({ h: 215, s: 91, l: 64 })).toBe('hsl(215, 91%, 64%)');
  });
});

describe('WCAG luminance and contrast', () => {
  const black = { r: 0, g: 0, b: 0 };
  const white = { r: 255, g: 255, b: 255 };

  test('luminance bounds', () => {
    expect(lum([0, 0, 0])).toBeCloseTo(0, 5);
    expect(lum([255, 255, 255])).toBeCloseTo(1, 5);
  });

  test('black vs white is ~21:1', () => {
    expect(contrastRatio(black, white)).toBeCloseTo(21, 1);
  });

  test('ratio is symmetric', () => {
    expect(contrastRatio(black, white)).toBeCloseTo(contrastRatio(white, black), 10);
  });

  test('same color is ~1:1', () => {
    expect(contrastRatio(white, white)).toBeCloseTo(1, 5);
    const mid = { r: 128, g: 128, b: 128 };
    expect(contrastRatio(mid, mid)).toBeCloseTo(1, 5);
  });

  test('a mid pair is within tolerance', () => {
    // #767676 on white is a well-known ~4.54:1 pair (AA threshold).
    const grey = parseHex('#767676');
    expect(contrastRatio(grey, white)).toBeCloseTo(4.54, 1);
  });
});
