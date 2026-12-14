import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { ScientificCalculatorModal } from './components/ScientificCalculatorModal';
import { FormulaLibraryModal } from './components/FormulaLibraryModal';
import { HomePage } from './pages/HomePage';
import { LearnMathPage } from './pages/LearnMathPage';
import { DifferentialLabPage } from './pages/DifferentialLabPage';
import { EngineeringAppsPage } from './pages/EngineeringAppsPage';
import { QuizArenaPage } from './pages/QuizArenaPage';
import { AboutProjectPage } from './pages/AboutProjectPage';
import type { EngineeringModuleId, PageId } from './types';

export function App() {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [activeModule, setActiveModule] = useState<EngineeringModuleId>('fluid');
  const [calcOpen, setCalcOpen] = useState(false);
  const [formulasOpen, setFormulasOpen] = useState(false);

  const handleOpenModule = (moduleId: EngineeringModuleId) => {
    setActiveModule(moduleId);
    setActivePage('applications');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        activePage={activePage}
        onNavigate={setActivePage}
        onOpenCalc={() => setCalcOpen(true)}
        onOpenFormulas={() => setFormulasOpen(true)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 sm:px-6">
        {activePage === 'home' && (
          <HomePage onNavigate={setActivePage} onOpenModule={handleOpenModule} />
        )}
        {activePage === 'learn' && <LearnMathPage onNavigate={setActivePage} />}
        {activePage === 'lab' && <DifferentialLabPage />}
        {activePage === 'applications' && (
          <EngineeringAppsPage
            activeModule={activeModule}
            onSelectModule={setActiveModule}
          />
        )}
        {activePage === 'quiz' && <QuizArenaPage />}
        {activePage === 'about' && <AboutProjectPage />}
      </main>

      <footer className="no-print border-t border-slate-800/80 bg-[#040711]/90 py-5 text-center text-xs text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6">
          <span>
            <strong className="text-cyan-300">DIFFLAB</strong> – Engineering Sensitivity &amp; Error
            Estimation Simulator (Project A12)
          </span>
          <span>Total Differentials • Multivariable Calculus • Interactive Engineering Labs</span>
        </div>
      </footer>

      <ScientificCalculatorModal open={calcOpen} onClose={() => setCalcOpen(false)} />
      <FormulaLibraryModal open={formulasOpen} onClose={() => setFormulasOpen(false)} />
    </div>
  );
}

export default App;
