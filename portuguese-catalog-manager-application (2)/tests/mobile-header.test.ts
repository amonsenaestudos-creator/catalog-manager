import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cssDoApp } from './css-fonte';

const app = readFileSync(resolve(__dirname, '../src/App.tsx'), 'utf8');
const more = readFileSync(resolve(__dirname, '../src/app/components/TopbarMais.tsx'), 'utf8');

describe('barra superior mobile na linguagem ORBE', () => {
  it('usa a marca como acesso ao menu e evita repetir o título da página', () => {
    expect(app).toMatch(/label="Abrir menu" className="mobile-menu-trigger"[\s\S]{0,180}<img src="\/favicon\.svg"/);
    expect(cssDoApp).toMatch(/\.topbar \.topbar-mobile-title\s*\{\s*display:\s*none !important/);
  });

  it('deixa busca, alternância de tema, mais ações, avisos e perfil nos controles do topo', () => {
    expect(app).toMatch(/className="mobile-search-trigger"/);
    expect(app).toMatch(/className="mobile-theme-toggle"/);
    expect(app).toMatch(/<TopbarMais/);
    expect(more).toMatch(/label="Mais ações"/);
    expect(app).toMatch(/<NotificationCenter \/>/);
    expect(app).toMatch(/className="topbar-profile"/);
    expect(cssDoApp).toMatch(/\.topbar-actions \.mobile-theme-toggle\s*\{\s*display:\s*inline-flex/);
  });
});
