import React, { useEffect, useRef } from 'react';
import {
  BookOpen,
  Calculator,
  Compass,
  Cpu,
  FlaskConical,
  Home,
  Info,
  Menu,
  Sigma,
  Trophy,
  X,
} from 'lucide-react';
import type { PageId } from '../types';

interface NavbarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  onOpenCalc: () => void;
  onOpenFormulas: () => void;
}

const NAV_ITEMS: { id: PageId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'learn', label: 'Learn Mathematics', icon: BookOpen },
  { id: 'lab', label: 'Differential Lab', icon: FlaskConical },
  { id: 'applications', label: 'Engineering Applications', icon: Cpu },
  { id: 'quiz', label: 'Quiz Arena', icon: Trophy },
  { id: 'about', label: 'About Project', icon: Info },
];

export const Navbar: React.FC<NavbarProps> = ({
  activePage,
  onNavigate,
  onOpenCalc,
  onOpenFormulas,
}) => {
  const drawerRef = useRef<HTMLDialogElement | null>(null);

  const openDrawer = () => {
    drawerRef.current?.showModal();
  };

  const closeDrawer = () => {
    drawerRef.current?.close();
  };

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;
    const handleClick = (e: MouseEvent) => {
      if (e.target === dialog) {
        dialog.close();
      }
    };
    dialog.addEventListener('click', handleClick);
    return () => dialog.removeEventListener('click', handleClick);
  }, []);

  const handleNavClick = (page: PageId) => {
    onNavigate(page);
    closeDrawer();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <header className="no-print sticky top-0 z-40 border-b border-cyan-500/15 bg-[#050914]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="group flex items-center gap-2.5 text-left cursor-pointer"
          >
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/40 bg-gradient-to-br from-cyan-500/20 to-blue-600/20 shadow-[0_0_20px_rgba(6,182,212,0.25)]">
              <Compass className="h-5 w-5 text-cyan-300 transition-transform duration-300 group-hover:rotate-45" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display text-lg font-bold tracking-tight text-white">
                  DIFF<span className="text-cyan-400">LAB</span>
                </span>
                <span className="hidden rounded-md border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 font-mono-tech text-[10px] font-semibold text-cyan-300 sm:inline-block">
                  A12
                </span>
              </div>
              <p className="hidden text-[11px] text-slate-400 md:block">
                Sensitivity &amp; Error Simulator
              </p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activePage === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleNavClick(id)}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'border border-cyan-400/40 bg-cyan-500/15 text-cyan-200 shadow-[0_0_16px_rgba(6,182,212,0.18)]'
                      : 'border border-transparent text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-cyan-300' : 'text-slate-400'}`} />
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Utility Actions & Mobile Menu Trigger */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onOpenFormulas}
              title="Formula Reference Library"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-700/90 bg-slate-900/80 px-2.5 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-200 cursor-pointer"
            >
              <Sigma className="h-4 w-4 shrink-0 text-cyan-400" />
              <span className="hidden sm:inline">Formulas</span>
            </button>

            <button
              type="button"
              onClick={onOpenCalc}
              title="Scientific Calculator"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-blue-500/35 bg-blue-500/15 px-2.5 py-2 text-xs font-medium text-blue-200 transition hover:bg-blue-500/25 cursor-pointer"
            >
              <Calculator className="h-4 w-4 shrink-0 text-blue-300" />
              <span className="hidden sm:inline">Calculator</span>
            </button>

            <button
              type="button"
              onClick={openDrawer}
              aria-label="Open navigation menu"
              className="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-900/80 p-2 text-slate-200 transition hover:border-cyan-400/50 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Accessible Modal Navigation Drawer for Tablet & Mobile */}
      <dialog
        ref={drawerRef}
        aria-label="Navigation menu"
        className="m-0 ml-auto h-full max-h-none w-72 max-w-[82vw] border-l border-cyan-500/25 bg-[#070d1d] p-0 text-slate-100 backdrop:bg-slate-950/75 backdrop:backdrop-blur-sm"
      >
        <div className="flex h-full flex-col justify-between p-5">
          <div>
            <div className="mb-6 flex items-center justify-between border-b border-slate-800 pb-4">
              <span className="font-display text-lg font-bold text-white">
                DIFF<span className="text-cyan-400">LAB</span>
              </span>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close navigation menu"
                autoFocus
                className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-cyan-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="space-y-1.5">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                const active = activePage === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleNavClick(id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition cursor-pointer ${
                      active
                        ? 'border border-cyan-400/40 bg-cyan-500/15 text-cyan-200'
                        : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? 'text-cyan-300' : 'text-slate-400'}`} />
                    {label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs text-slate-400">
            <p className="font-semibold text-cyan-300">Project A12</p>
            <p className="mt-1">Application of Total Differentials in Engineering.</p>
          </div>
        </div>
      </dialog>
    </>
  );
};
