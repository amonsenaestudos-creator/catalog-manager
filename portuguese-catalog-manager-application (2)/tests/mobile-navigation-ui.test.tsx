import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { bootApp, seededData, seedIdb } from './catalog.test';

describe('preferências reais da doca mobile', () => {
  beforeEach(async () => { await seedIdb(seededData()); });

  it('troca um destino, mantém Adicionar e Mais e navega pela nova opção', async () => {
    const user = userEvent.setup();
    await bootApp(user);

    const dock = document.querySelector('.mobile-bottom-nav') as HTMLElement;
    expect(within(dock).getByRole('button', { name: /Início/i })).toBeInTheDocument();
    expect(within(dock).getByRole('button', { name: /Explorar/i })).toBeInTheDocument();

    const sidebar = document.querySelector('.sidebar') as HTMLElement;
    await user.click(within(sidebar).getByRole('button', { name: /Ajustes/i }));
    await user.click(screen.getByRole('button', { name: /Aparência/i }));

    const options = document.querySelector('.mobile-dock-options') as HTMLElement;
    await user.click(within(options).getByRole('button', { name: /Explorar/i }));
    await user.click(within(options).getByRole('button', { name: /Agenda/i }));

    expect(within(dock).getByRole('button', { name: /Agenda/i })).toBeInTheDocument();
    expect(within(dock).queryByRole('button', { name: /Explorar/i })).not.toBeInTheDocument();
    expect(within(dock).getByRole('button', { name: /Adicionar pessoa/i })).toBeInTheDocument();
    expect(within(dock).getByRole('button', { name: /Mais/i })).toBeInTheDocument();

    await act(async () => { await user.click(within(dock).getByRole('button', { name: /Agenda/i })); });
    expect(document.querySelector('.agenda-page')).toBeTruthy();
  });
});
