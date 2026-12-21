import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { IconButton } from '../src/components/ui';

describe('IconButton', () => {
  it('preserva o estilo-base ao receber uma classe de contexto', () => {
    render(<IconButton label="Buscar" className="mobile-search-trigger"><span>ícone</span></IconButton>);
    const button = screen.getByRole('button', { name: 'Buscar' });
    expect(button).toHaveClass('icon-btn', 'mobile-search-trigger');
  });
});
