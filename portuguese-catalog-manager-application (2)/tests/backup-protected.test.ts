import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(__dirname, '..');
const encrypted = resolve(root, 'public/backup-vault.cbk');
const accessPage = readFileSync(resolve(root, 'public/backup.html'), 'utf8');
const settings = readFileSync(resolve(root, 'src/components/Settings.tsx'), 'utf8');
const login = readFileSync(resolve(root, 'src/components/Login.tsx'), 'utf8');
const ignore = readFileSync(resolve(root, '../.gitignore'), 'utf8');

describe('backup público protegido por cifragem local', () => {
  it('não deixa o JSON original no checkout e ignora futuras cópias em claro', () => {
    expect(existsSync(resolve(root, 'catalog-backup-2026-09-23.json'))).toBe(false);
    expect(ignore).toMatch(/catalog-backup-\*\.json/);
  });

  it('publica apenas o envelope cifrado AES-GCM e não inclui a senha no código', () => {
    const header = readFileSync(encrypted).subarray(0, 32);
    expect(header.subarray(0, 8).toString()).toBe('CATBKP01');
    expect(accessPage).toMatch(/PBKDF2/);
    expect(accessPage).toMatch(/AES-GCM/);
    expect(accessPage).toMatch(/indexedDB\.open\('catalog-local-v3'/);
    expect(accessPage).toMatch(/store\.put\(payload, 'current'\)/);
    expect(accessPage).toMatch(/Salvar neste navegador e abrir o Catalog/);
    expect(accessPage).toContain("fetch('./backup-vault.cbk'");
    expect(accessPage).not.toMatch(/4321/);
  });

  it('oferece a tela de acesso em Ajustes e temporariamente no login', () => {
    expect(settings).toMatch(/href="\.\/backup\.html"[^>]*>Acessar backup protegido/);
    expect(login).toMatch(/className="login-backup-access" href="\.\/backup\.html"/);
    expect(login).toContain('Acesso temporário ao backup');
  });
});
