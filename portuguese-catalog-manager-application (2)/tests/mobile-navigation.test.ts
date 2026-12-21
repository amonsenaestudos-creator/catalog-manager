import { describe, expect, it } from 'vitest';
import { DEFAULT_MOBILE_NAV, MOBILE_NAV_OPTIONS, mobileNavItems, normalizeMobileNav } from '../src/app/mobileNavigation';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const app = readFileSync(resolve(__dirname, '../src/App.tsx'), 'utf8');
const settings = readFileSync(resolve(__dirname, '../src/components/Settings.tsx'), 'utf8');

describe('navegação móvel configurável', () => {
  it('mantém o padrão conhecido para dados antigos ou inválidos', () => {
    expect(normalizeMobileNav(undefined)).toEqual(DEFAULT_MOBILE_NAV);
    expect(normalizeMobileNav(['bad', 12, null])).toEqual(DEFAULT_MOBILE_NAV);
  });

  it('descarta destinos inválidos e duplicados sem mudar a ordem selecionada', () => {
    expect(normalizeMobileNav(['agenda', 'agenda', 'notes', 'gallery', 'home'])).toEqual(['agenda', 'gallery', 'home']);
    expect(mobileNavItems(['gallery', 'favoritos']).map(item => item.id)).toEqual(['gallery', 'favoritos']);
  });

  it('mantém exatamente três posições no máximo e não retorna mais que três destinos', () => {
    expect(normalizeMobileNav(['agenda', 'gallery', 'conversas', 'favoritos'])).toEqual(['agenda', 'gallery', 'conversas']);
    expect(MOBILE_NAV_OPTIONS.map(item => item.id)).toEqual(expect.arrayContaining(['agenda', 'favoritos', 'conversas', 'gallery']));
  });

  it('deixa captura e Mais fixos enquanto os destinos da barra são ajustáveis', () => {
    expect(app).toMatch(/mobileNavItems\(data\.settings\.mobileNav\)/);
    expect(app).toMatch(/aria-label="Adicionar pessoa"/);
    expect(app).toMatch(/setMobileMenu\(true\)/);
    expect(settings).toMatch(/Navegação no celular/);
    expect(settings).toMatch(/aria-pressed=\{selected\}/);
    expect(settings).toMatch(/setting\('mobileNav', next\)/);
  });
});
