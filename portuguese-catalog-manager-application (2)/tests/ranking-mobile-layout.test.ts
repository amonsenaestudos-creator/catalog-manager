import { describe, expect, it } from 'vitest';
import { cssDoApp } from './css-fonte';

describe('pódio e ranking no celular', () => {
  it('preserva a composição 2–1–3 em três colunas com texto legível', () => {
    expect(cssDoApp).toMatch(/\.podium-people\s*\{[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/);
    expect(cssDoApp).toMatch(/\.podium-place\.silver\s*\{\s*order:\s*1;\s*grid-column:\s*1/);
    expect(cssDoApp).toMatch(/\.podium-place\.gold\s*\{\s*order:\s*2;\s*grid-column:\s*2/);
    expect(cssDoApp).toMatch(/\.podium-place\.bronze\s*\{\s*order:\s*3;\s*grid-column:\s*3/);
    expect(cssDoApp).toMatch(/\.podium-name,\s*\.gold \.podium-name\s*\{[^}]*-webkit-line-clamp:\s*2/);
    expect(cssDoApp).toMatch(/\.pedestal \{ height:\s*72px/);
    expect(cssDoApp).not.toMatch(/\.podium-place \.pedestal,\s*\.podium-floor\s*\{\s*display:\s*none/);
  });

  it('mantém cabeçalho e controles com alvo de toque uniforme', () => {
    expect(cssDoApp).toMatch(/\.topbar-actions \.icon-btn,\s*\.topbar-actions \.topbar-profile\s*\{[^}]*flex:\s*0 0 40px/);
    expect(cssDoApp).toMatch(/\.sidebar-brand-row \.sidebar-close\s*\{[^}]*width:\s*44px/);
  });
});
