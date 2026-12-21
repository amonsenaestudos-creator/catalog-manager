import { Component, useEffect, useRef, useState } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ArrowLeft, ChevronRight, CloudOff, Gauge, Heart, Loader2, LockKeyhole, Menu, Minimize2, Moon, Plus, RotateCcw, Search, ShieldCheck, Sparkles, Sun } from 'lucide-react';
import { CatalogProvider, useCatalog } from './context';
import { formatDate, today } from './store';
import { Avatar, Button, IconButton, Toast } from './components/ui';
import Sidebar from './components/Sidebar';
import Login from './components/Login';
import Home from './components/Home';
import Catalog from './components/Catalog';
import AddPerson from './components/AddPerson';
import Favoritos from './components/Favoritos';
import ModoRua from './components/ModoRua';
import Pacotes from './components/Pacotes';
import QuickAddModal from './components/QuickAddModal';
import PersonDrawer from './components/PersonDrawer';
import Ranking from './components/Ranking';
import TierLists from './components/TierLists';
import Gallery from './components/Gallery';
import Stories from './components/Stories';
import Settings from './components/Settings';
import Reminders from './components/Reminders';
import Organize from './components/Organize';
import CommandPalette from './components/CommandPalette';
import CompareModal from './components/CompareModal';
import Guide from './components/Guide';
import Notes from './components/Notes';
import Folders from './components/Folders';
import InvestigationBoardPage from './components/InvestigationBoard';
import { MapasMentais } from './features/mapas';
import Dashboard from './components/Dashboard';
import MySpace from './components/MySpace';
import Agenda from './components/Agenda';
import Discover from './components/Discover';
import { Momentos, Desafios } from './features/discovery';
import { SaudeDoCatalogo } from './features/health';
import NotificationCenter from './components/NotificationCenter';
import QuickTools from './components/QuickTools';
import Toolbox from './components/Toolbox';
import Conversations from './components/Conversations';
import { AchievementToast, ConfettiBurst, LevelUpBadge, RouletteModal } from './components/Celebrations';
import OnboardingTour from './components/OnboardingTour';
import { playSound } from './lib/sound';
import { tickDoMundo } from './lib/dialogue/events';
import { useBordaVoltar } from './lib/toque';
import { LETTER_PAGES, KONAMI, MIRROR, PAGE_NAMES, SHORTCUT_PAGES } from './app/navigation';
import { mobileNavItems } from './app/mobileNavigation';
import { CLASSES_DE_DENSIDADE, classeDaDensidade, rotuloDoFoco, useModoFoco } from './features/interface';
import { AmbienteBar } from './features/musica';
import { useCelula } from './lib/dispositivo';
import PrivacyScreen from './app/components/PrivacyScreen';
import TopbarMais from './app/components/TopbarMais';
import StatusDoApp from './app/components/StatusDoApp';

function ActivePage() {
  const { page } = useCatalog();
  if (page === 'home') return <Home />;
  if (page === 'dashboard') return <Dashboard />;
  if (page === 'myspace') return <MySpace />;
  if (page === 'agenda') return <Agenda />;
  if (page === 'toolbox') return <Toolbox />;
  if (page === 'conversas') return <Conversations />;
  if (page === 'discover') return <Discover />;
  if (page === 'moments') return <Momentos />;
  if (page === 'games') return <Desafios />;
  if (page === 'catalog') return <Catalog />;
  if (page === 'add') return <AddPerson />;
  if (page === 'favoritos') return <Favoritos />;
  if (page === 'rua') return <ModoRua />;
  if (page === 'pacotes') return <Pacotes />;
  if (page === 'ranking') return <Ranking />;
  if (page === 'tierlists') return <TierLists />;
  if (page === 'gallery') return <Gallery />;
  if (page === 'notes') return <Notes />;
  if (page === 'folders') return <Folders />;
  if (page === 'board') return <InvestigationBoardPage />;
  if (page === 'mapas') return <MapasMentais />;
  if (page === 'stories') return <Stories />;
  if (page === 'settings') return <Settings />;
  if (page === 'reminders') return <Reminders />;
  if (page === 'guide') return <Guide />;
  if (page === 'saude') return <SaudeDoCatalogo />;
  return <Organize />;
}

function Application() {
  const ctx = useCatalog();
  const { data, page, authenticated, ready } = ctx;
  const escTimes = useRef<number[]>([]);
  const konamiKeys = useRef<string[]>([]);
  const mirrorKeys = useRef<string[]>([]);
  // No celular não existe Esc: segurar o título da tela aciona o modo pânico.
  // Histórico de telas: no celular o topo ganha um botão de voltar que anda
  // para trás dentro do aplicativo, como num app de verdade.
  const [historico, setHistorico] = useState<string[]>([]);
  const ultimaPagina = useRef(page);
  useEffect(() => {
    if (ultimaPagina.current === page) return;
    const anterior = ultimaPagina.current;
    ultimaPagina.current = page;
    if (page === 'home') { setHistorico([]); return; }
    setHistorico(lista => (anterior === 'home' || anterior === page ? lista : [...lista, anterior]).slice(-12));
  }, [page]);
  const voltando = useRef(false);
  const [direcao, setDirecao] = useState<'frente' | 'tras'>('frente');
  const voltarPagina = () => setHistorico(lista => {
    const copia = [...lista];
    const destino = copia.pop();
    if (destino) { voltando.current = true; ctx.navigate(destino); }
    return copia;
  });
  /** O mesmo voltar do topo, acionado pelo dedo na borda da tela. */
  const voltarDaBorda = () => { ctx.buzz?.(10); voltarPagina(); };
  useEffect(() => { setDirecao(voltando.current ? 'tras' : 'frente'); voltando.current = false; }, [page]);

  // Tela de celular: o dedo que está na largura do aparelho faz o voltar valer.
  // A mesma medida que o CSS usa — ver `useCelula` em `lib/dispositivo`.
  const celula = useCelula();
  // Modo foco: a interface recolhe e sobra o conteúdo. Ver `features/interface`.
  const foco = useModoFoco();

  // Ao rolar, compacta a moldura do app; o título da página continua no conteúdo, sem duplicar o topo mobile.
  useEffect(() => {
    let compacto = false;
    const aoRolar = () => {
      const proximo = (window.scrollY || 0) > 40;
      if (proximo === compacto) return;
      compacto = proximo;
      document.documentElement.classList.toggle('topo-compacto', compacto);
    };
    aoRolar();
    window.addEventListener('scroll', aoRolar, { passive: true });
    return () => { window.removeEventListener('scroll', aoRolar); document.documentElement.classList.remove('topo-compacto'); };
  }, []);

  // Deslizar da borda esquerda volta uma tela, como em qualquer aplicativo.
  // O botão do meio da doca: o mesmo haptic dos vizinhos e o estado aberto no próprio botão.
  const abrirAdicionar = () => { ctx.buzz?.(12); ctx.setQuickOpen(!ctx.quickOpen); };

  const borda = useBordaVoltar({
    ativo: celula && historico.length > 0 && !ctx.privacy && !ctx.quickOpen && !ctx.commandOpen && !ctx.rouletteOpen,
    aoVoltar: voltarDaBorda,
  });

  const panicoTimer = useRef<number | null>(null);
  const panicoOrigem = useRef<{ x: number; y: number } | null>(null);
  const soltarPanico = () => {
    if (panicoTimer.current !== null) { window.clearTimeout(panicoTimer.current); panicoTimer.current = null; }
    panicoOrigem.current = null;
  };
  const segurarPanico = (evento: React.PointerEvent) => {
    if (data.settings.panicEnabled === false) return;
    soltarPanico();
    panicoOrigem.current = { x: evento.clientX, y: evento.clientY };
    panicoTimer.current = window.setTimeout(() => { panicoTimer.current = null; ctx.setPanic(true); }, 700);
  };
  const moverPanico = (evento: React.PointerEvent) => {
    const origem = panicoOrigem.current;
    if (!origem) return;
    if (Math.abs(evento.clientX - origem.x) + Math.abs(evento.clientY - origem.y) > 12) soltarPanico();
  };
  const [confetti, setConfetti] = useState(0);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [quickTools, setQuickTools] = useState(false);
  useEffect(() => { setMobileMenu(false); }, [page]);
  useEffect(() => {
    if (!ctx.celebration || data.settings.confetti === false || data.settings.reducedMotion) return;
    setConfetti(Date.now());
    const timer = setTimeout(() => setConfetti(0), 3400);
    return () => clearTimeout(timer);
  }, [ctx.celebration, data.settings.confetti, data.settings.reducedMotion]);
  useEffect(() => {
    document.documentElement.classList.toggle('disco-mode', !!data.progress.konami && authenticated && !ctx.privacy);
  }, [data.progress.konami, authenticated, ctx.privacy]);
  useEffect(() => {
    let autoTheme = false;
    if (data.settings.autoTheme && typeof window !== 'undefined' && window.matchMedia) {
      const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
      document.documentElement.classList.toggle('light', prefersLight);
      autoTheme = true;
    } else {
      document.documentElement.classList.toggle('light', data.settings.theme === 'light');
    }
    document.documentElement.classList.toggle('large-text', !!data.settings.largeText);
    document.documentElement.classList.toggle('reduce-motion', !!data.settings.reducedMotion);
    document.documentElement.classList.toggle('privacy-active', ctx.privacy && authenticated);
    if (data.settings.autoTheme && typeof window !== 'undefined' && window.matchMedia) {
      const mql = window.matchMedia('(prefers-color-scheme: light)');
      const handler = (e: MediaQueryListEvent) => document.documentElement.classList.toggle('light', e.matches);
      mql.addEventListener?.('change', handler);
      return () => mql.removeEventListener?.('change', handler);
    }
    void autoTheme;
  }, [data.settings.theme, data.settings.largeText, data.settings.reducedMotion, data.settings.autoTheme, ctx.privacy, authenticated]);
  useEffect(() => {
    document.documentElement.classList.toggle('blur-mode', ctx.blur && authenticated);
    for (const classe of CLASSES_DE_DENSIDADE) document.documentElement.classList.toggle(classe, classe === classeDaDensidade(data.settings.density));
    document.documentElement.style.setProperty('--accent', data.settings.accent || '#c786ec');
    document.documentElement.style.setProperty('--accent-soft', `${data.settings.accent || '#c786ec'}22`);
  }, [ctx.blur, authenticated, data.settings.density, data.settings.accent]);
  useEffect(() => {
    if (!ctx.splash) return;
    const timer = setTimeout(ctx.dismissSplash, 4200);
    return () => clearTimeout(timer);
  }, [ctx.splash, ctx.dismissSplash]);
  // Mundo vivo: o aplicativo continua acontecendo enquanto você não olha.
  // Uma vez por dia, gera o que "aconteceu" no universo (pessoas ocupadas,
  // memórias guardadas, retornos) e o resumo do dia — tudo chega em Avisos.
  useEffect(() => {
    if (!authenticated || !ready) return;
    if (data.settings.mundoVivo !== true) return;
    const hoje = today();
    if (data.settings.mundoVivoUltimoDia === hoje) return;
    const eventos = tickDoMundo(data);
    if (!eventos.length) return;
    ctx.commit(
      d => ({ ...d, settings: { ...d.settings, mundoVivoUltimoDia: hoje }, notifications: [...eventos, ...d.notifications].slice(0, 120) }),
      undefined,
      false,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authenticated, ready, data.settings.mundoVivo, data.settings.mundoVivoUltimoDia]);
  useEffect(() => {
    if (!authenticated) return;
    const key = (event: KeyboardEvent) => {
      const mod = event.ctrlKey || event.metaKey;
      const value = event.key.toLowerCase();
      // Modo pânico: três Esc seguidos escondem tudo na hora.
      if (event.key === 'Escape' && !mod && data.settings.panicEnabled !== false) {
        const now = Date.now();
        escTimes.current = [...escTimes.current.filter(time => now - time < 1200), now];
        if (escTimes.current.length >= 3) { escTimes.current = []; ctx.setPanic(true); }
      }
      if (mod && event.shiftKey && value === 'p') {
        event.preventDefault();
        if (ctx.privacy && data.settings.pinEnabled) document.getElementById('privacy-pin')?.focus();
        else ctx.setPrivacy(!ctx.privacy);
        return;
      }
      if (ctx.privacy) return;
      if (mod && value === 'k') { event.preventDefault(); ctx.setCommandOpen(!ctx.commandOpen); return; }
      const target = event.target as HTMLElement;
      const focado = document.activeElement as HTMLElement | null;
      const digitando = ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
        || (!!focado && ['INPUT', 'TEXTAREA', 'SELECT'].includes(focado.tagName))
        || target.isContentEditable || !!focado?.isContentEditable;
      // Quem está escrevendo (inclusive na conversa aberta fora de modal) não dispara atalhos.
      if (digitando || document.querySelector('[role="dialog"]')) return;
      // Modo foco no teclado. Fica fora do alfabeto de atalhos soltos porque
      // "f" já leva aos favoritos; Alt+F vale em qualquer tela.
      if (event.altKey && !mod && value === 'f') { event.preventDefault(); foco.alternar(); return; }
      if (!mod && !event.altKey) {
        // Código-espelho: o konami de cabeça para baixo. Uma vez por catálogo.
        if (value.startsWith('arrow')) {
          mirrorKeys.current = [...mirrorKeys.current, value].slice(-MIRROR.length);
          if (mirrorKeys.current.join(' ') === MIRROR.join(' ')) {
            mirrorKeys.current = [];
            if (!data.progress.mirror) {
              ctx.commit(d => ({ ...d, progress: { ...d.progress, mirror: true } }), undefined, false);
              playSound('disco'); setConfetti(Date.now()); setTimeout(() => setConfetti(0), 3400);
              ctx.notify('Conquista secreta: Espelho — você digitou o código de volta. Ninguém mais sabe disso (ainda).');
            }
          }
        }
        konamiKeys.current = [...konamiKeys.current, value].slice(-KONAMI.length);
        // O "B" do código não pode ligar o disfarce no meio da sequência.
        if (konamiKeys.current.slice(-9).join(' ') === KONAMI.slice(0, 9).join(' ')) return;
        if (konamiKeys.current.join(' ') === KONAMI.join(' ')) {
          konamiKeys.current = [];
          const on = !data.progress.konami;
          ctx.commit(d => ({ ...d, progress: { ...d.progress, konami: on } }), on ? 'Modo disco ligado. Digite o código de novo para desligar.' : 'Modo disco desligado.', false);
          if (on) { playSound('disco'); setConfetti(Date.now()); setTimeout(() => setConfetti(0), 3400); }
          return;
        }
      }
      if (mod && value === 'z') { event.preventDefault(); if (event.shiftKey) ctx.redo(); else ctx.undo(); return; }
      if (event.altKey || mod) return;
      if (/^[1-8]$/.test(value)) ctx.navigate(SHORTCUT_PAGES[Number(value) - 1]);
      if (LETTER_PAGES[value]) { ctx.navigate(LETTER_PAGES[value]); return; }
      if (value === 'n') ctx.setQuickOpen(true);
      if (value === 'c') ctx.setCompareIds([]);
      if (value === 'b') { ctx.setBlur(!ctx.blur); return; }
      if (value === 'j') { ctx.setRouletteOpen(true); return; }
      if (value === 'q') { setQuickTools(true); return; }
      if (value === '?') ctx.navigate('guide');
      if (value === '/') {
        event.preventDefault();
        const input = document.querySelector<HTMLInputElement>('main .search-field input');
        if (input) input.focus(); else ctx.setCommandOpen(true);
      }
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [ctx, authenticated, data.settings.pinEnabled, data.progress.konami, data.progress.mirror]);

  if (!ready) return <div className="loading-screen"><span className="brand-symbol"><Heart size={25} fill="currentColor" strokeWidth={0} /></span><h1>catalog.</h1><p><Loader2 className="spin" size={16} />Preparando seu espaço...</p></div>;
  if (!authenticated) return <><Login /><Toast /></>;
  const selected = data.people.find(p => p.id === ctx.selectedId && !p.deletedAt);
  return <MotionConfig reducedMotion={data.settings.reducedMotion ? 'always' : 'user'}>
    {ctx.splash && <div className="splash-screen" role="presentation" onClick={ctx.dismissSplash}>
      <img src={ctx.splash} alt="Uma foto do seu catálogo" />
      <div className="splash-copy"><span className="brand-symbol"><Heart size={20} fill="currentColor" strokeWidth={0} /></span><h2>Bem-vinda de volta ao seu catálogo.</h2><p>Toque em qualquer lugar para começar.</p></div>
    </div>}
    <div className={`app-shell private-layer ${ctx.blur ? 'blur-mode' : ''}`} aria-hidden={ctx.privacy || undefined} inert={ctx.privacy || undefined}>
      <Sidebar open={mobileMenu} onClose={() => setMobileMenu(false)} />
      <div className={`workspace ${borda.progresso > 0 ? "deslizando" : ""}`} {...borda.props}>
        {borda.progresso > 0 && <span className="borda-trilha" aria-hidden="true" style={{ transform: `scaleY(${Math.max(.25, borda.progresso)})` }} />}
        <header className="topbar">
          <div className="topbar-start">
            {historico.length > 0
              ? <IconButton label="Voltar para a tela anterior" className="mobile-back" onClick={voltarPagina}><ArrowLeft size={20} /></IconButton>
              : <IconButton label="Abrir menu" className="mobile-menu-trigger" aria-expanded={mobileMenu} aria-controls="mobile-navigation" onClick={() => setMobileMenu(true)}><img src="/favicon.svg" alt="" aria-hidden="true" /></IconButton>}
            <span className="topbar-mobile-title" role="presentation"
              onPointerDown={segurarPanico} onPointerUp={soltarPanico} onPointerCancel={soltarPanico}
              onPointerLeave={soltarPanico} onPointerMove={moverPanico}
              title={data.settings.panicEnabled === false ? undefined : 'Segure para o modo pânico'}>{PAGE_NAMES[page] || 'Organizar'}</span>
            <span className="topbar-breadcrumb">Meu espaço<ChevronRight size={12} /><b>{PAGE_NAMES[page] || 'Organizar'}</b></span>
            <button className="global-search" onClick={() => ctx.setCommandOpen(true)}><Search size={16} /><span>Buscar pessoas, tags e muito mais...</span><kbd>Ctrl K</kbd></button>
          </div>
          {/* Topo enxuto: o que é ação provável fica à vista (buscar, avisos,
              perfil) e o que é ferramenta — disfarce, privacidade, tema,
              desfazer, foco — vive no "⋯", agrupado. Ver `app/components/TopbarMais`. */}
          <div className="topbar-actions">
            <IconButton label="Buscar (Ctrl+K)" className="mobile-search-trigger" onClick={() => ctx.setCommandOpen(true)}><Search size={19} /></IconButton>
            <IconButton label={data.settings.theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'} className="mobile-theme-toggle" onClick={() => ctx.commit(d => ({ ...d, settings: { ...d.settings, theme: d.settings.theme === 'dark' ? 'light' : 'dark' } }), 'Tema atualizado.', false)}>{data.settings.theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}</IconButton>
            {/* TopbarMais compõe a FolhaDeAcoes titulo="O que você precisa agora?" em app/components. */}
            <TopbarMais onAbrirRapidas={() => setQuickTools(true)} foco={foco.foco} onAlternarFoco={foco.alternar} />
            <div className={`save-status ${ctx.status === 'error' ? 'save-error' : ''}`} title={ctx.demo ? 'As alterações da demonstração não são gravadas.' : `Última gravação: ${formatDate(ctx.lastSavedAt, true)}`}>
              {ctx.demo ? <><CloudOff size={13} /><span>Demonstração</span></> : ctx.status === 'saved' ? <><span className="saved-dot" /><span>Tudo salvo</span></> : ctx.status === 'error' ? <button onClick={ctx.retrySave}><RotateCcw size={13} />Tentar salvar</button> : <><Loader2 size={13} className="spin" /><span>Salvando...</span></>}
            </div>
            <NotificationCenter />
            <button className="topbar-profile" aria-label="Editar meu perfil" onClick={() => ctx.navigate('settings')}><Avatar src={data.settings.avatar} name={data.settings.profileName} size={32} /></button>
          </div>
        </header>
        <StatusDoApp />
        {ctx.demo && <div className="demo-banner"><span><ShieldCheck size={13} />Você está explorando fichas fictícias. Seus dados reais não são alterados.</span><button onClick={ctx.logout}>Sair da demonstração</button></div>}
        <main className="page-content"><motion.div key={page} className="page-fade" initial={direcao === 'tras' ? { opacity: 0, x: -14 } : { opacity: 0, y: 7 }} animate={{ opacity: 1, x: 0, y: 0 }} transition={{ duration: 0.19 }}><ActivePage /></motion.div></main>
        <div className="workspace-footer">
          <span><LockKeyhole size={11} />Armazenado neste dispositivo</span>
          <span className="footer-level"><button onClick={() => ctx.navigate('dashboard')}><Gauge size={12} />Nível {ctx.level.level} · {ctx.xp.toLocaleString('pt-BR')} XP</button>{ctx.unread > 0 && <button className="footer-alert" onClick={() => ctx.setNotificationsOpen(true)}><Sparkles size={12} />{ctx.unread} {ctx.unread === 1 ? 'aviso' : 'avisos'}</button>}</span>
          <button onClick={() => ctx.navigate('guide')}>Atalhos e ajuda</button>
        </div>
      </div>
      {/* Docas e barras: cinco itens, no máximo. "Mais" abre a gaveta, que já é
          agrupada (Seu espaço · Explorar · Progresso · Biblioteca). O que
          estava espalhado na doca — buscar — vira o ícone de lupa no topo. */}
      <nav className="mobile-bottom-nav" aria-label="Navegação rápida">
        {mobileNavItems(data.settings.mobileNav).slice(0, 2).map(({ id, label, icon: Icon }) =>
          <button key={id} className={page === id ? 'active' : ''} aria-current={page === id ? 'page' : undefined} onClick={() => { ctx.buzz?.(6); ctx.navigate(id); }}><Icon size={20} /><span>{label}</span></button>
        )}
        <button aria-label="Adicionar pessoa" aria-expanded={ctx.quickOpen} onClick={abrirAdicionar} className="mobile-add"><span><Plus size={24} /></span><small>Adicionar</small></button>
        {mobileNavItems(data.settings.mobileNav).slice(2).map(({ id, label, icon: Icon }) =>
          <button key={id} className={page === id ? 'active' : ''} aria-current={page === id ? 'page' : undefined} onClick={() => { ctx.buzz?.(6); ctx.navigate(id); }}><Icon size={20} /><span>{label}</span></button>
        )}
        <button className={mobileMenu ? 'active' : ''} aria-current={mobileMenu ? 'page' : undefined} aria-expanded={mobileMenu} aria-controls="mobile-navigation" onClick={() => setMobileMenu(value => !value)}><Menu size={20} /><span>Mais</span></button>
      </nav>
    </div>
    {foco.foco && <button className="foco-saida" onClick={() => { ctx.buzz?.(6); foco.alternar(); }} aria-label={rotuloDoFoco(true)}><Minimize2 size={15} />Sair do foco</button>}
    {quickTools && <QuickTools onClose={() => setQuickTools(false)} />}
    {selected && <PersonDrawer key={selected.id} person={selected} />}
    {ctx.quickOpen && <QuickAddModal />}
    {ctx.compareIds && <CompareModal />}
    {ctx.commandOpen && <CommandPalette />}
    {ctx.rouletteOpen && !ctx.privacy && <RouletteModal onClose={() => ctx.setRouletteOpen(false)} />}
    {!ctx.privacy && confetti > 0 && <ConfettiBurst seed={confetti} />}
    <AnimatePresence>{!ctx.privacy && ctx.celebration && (ctx.celebration.kind === 'nivel'
      ? <LevelUpBadge key={ctx.celebration.id} level={ctx.celebration.level || ctx.level.level} title={ctx.celebration.description} onClose={ctx.dismissCelebration} />
      : <AchievementToast key={ctx.celebration.id} title={ctx.celebration.title} description={ctx.celebration.description} onClose={ctx.dismissCelebration} />)}</AnimatePresence>
    {/* A música do site vive fora das telas: a pílula aparece só quando há um clima ligado. */}
    {!ctx.privacy && <AmbienteBar />}
    {ctx.privacy && <PrivacyScreen />}
    {!ctx.privacy && <Toast />}
    {!ctx.privacy && <OnboardingTour />}
  </MotionConfig>;
}

class RenderBoundary extends Component<{ children: ReactNode }, { error: boolean }> {
  state = { error: false };
  static getDerivedStateFromError() { return { error: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error('Erro de interface do Catalog', error, info.componentStack); }
  render() {
    if (this.state.error) return <div className="loading-screen"><h1>Vamos tentar novamente.</h1><p>Não foi possível mostrar esta tela. Recarregue o aplicativo para recuperar o último estado salvo.</p><Button variant="primary" onClick={() => window.location.reload()}>Recarregar aplicativo</Button></div>;
    return this.props.children;
  }
}

export default function App() { return <CatalogProvider><RenderBoundary><Application /></RenderBoundary></CatalogProvider>; }