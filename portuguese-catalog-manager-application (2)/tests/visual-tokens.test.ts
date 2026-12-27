import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const cssBase = readFileSync('src/base.css', 'utf8');
const cssFinish = readFileSync('src/orbe-finish.css', 'utf8');
const cssEntry = readFileSync('src/index.css', 'utf8');

function variable(css: string, selector: string, name: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const block = css.match(new RegExp(`${escaped}\\s*\\{([^}]+)\\}`))?.[1] || '';
  return block.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, 'i'))?.[1] || '';
}

function luminance(hex: string): number {
  const channels = hex.slice(1).match(/.{2}/g)!.map(channel => parseInt(channel, 16) / 255);
  const linear = channels.map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrast(first: string, second: string): number {
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

describe('acabamento visual e legibilidade', () => {
  it('mantém contraste AA para metadados discretos nos dois temas', () => {
    const darkFaint = variable(cssFinish, ':root', 'faint');
    const darkSurface = variable(cssBase, ':root', 'surface');
    const lightFaint = variable(cssFinish, ':root.light', 'faint');
    const lightSurface = variable(cssFinish, ':root.light', 'surface');

    expect(contrast(darkFaint, darkSurface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(lightFaint, lightSurface)).toBeGreaterThanOrEqual(4.5);
  });

  it('carrega refinamentos do domínio interface depois das bases legadas', () => {
    expect(cssEntry.indexOf('@import "./features/interface/catalog-finish.css";'))
      .toBeGreaterThan(cssEntry.indexOf('@import "./orbe-finish.css";'));
  });
});
