import { CalendarDays, Compass, Heart, Home, Image, MessageCircle, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface MobileNavItem { id: string; label: string; icon: LucideIcon }

/** Destinos configuráveis da doca, tal como no ORBE. O botão central e Mais são fixos. */
export const MOBILE_NAV_OPTIONS: MobileNavItem[] = [
  { id: 'home', label: 'Início', icon: Home },
  { id: 'catalog', label: 'Pessoas', icon: Users },
  { id: 'favoritos', label: 'Favoritos', icon: Heart },
  { id: 'conversas', label: 'Conversas', icon: MessageCircle },
  { id: 'agenda', label: 'Agenda', icon: CalendarDays },
  { id: 'gallery', label: 'Galeria', icon: Image },
  { id: 'discover', label: 'Explorar', icon: Compass },
];

export const DEFAULT_MOBILE_NAV = ['home', 'catalog', 'discover'] as const;

/** Mantém de um a três destinos válidos, únicos e na ordem escolhida. */
export function normalizeMobileNav(value: unknown): string[] {
  const allowed = new Set(MOBILE_NAV_OPTIONS.map(item => item.id));
  const candidate = Array.isArray(value) ? value : [];
  const normalized = [...new Set(candidate.filter((item): item is string => typeof item === 'string' && allowed.has(item)))].slice(0, 3);
  return normalized.length ? normalized : [...DEFAULT_MOBILE_NAV];
}

export function mobileNavItems(value: unknown): MobileNavItem[] {
  const selected = normalizeMobileNav(value);
  return selected.map(id => MOBILE_NAV_OPTIONS.find(item => item.id === id)!).filter(Boolean);
}
