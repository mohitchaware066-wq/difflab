import React from 'react';
import { Download, Printer, RotateCcw } from 'lucide-react';

interface ReportSectionItem {
  label: string;
  value: string;
}

interface ReportActionsProps {
  experimentTitle: string;
  formulaText: string;
  parameters: ReportSectionItem[];
  results: ReportSectionItem[];
  notes?: string;
  onReset: () => void;
}

export const ReportActions: React.FC<ReportActionsProps> = ({
  experimentTitle,
  formulaText,
  parameters,
  results,
  notes,
  onReset,
}) => {
  const handleDownloadReport = () => {
    const timestamp = new Date().toISOString();
    const lines = [
      '====================================================================',
      'DIFFLAB – Engineering Sensitivity & Error Estimation Report',
      'Topic A12: Application of Total Differentials in Engineering',
      '====================================================================',
      `Experiment : ${experimentTitle}`,
      `Generated  : ${timestamp}`,
      `Formula    : ${formulaText}`,
      '',
      '--- INPUT PARAMETERS ---',
      ...parameters.map((p) => `${p.label.padEnd(30, ' ')}: ${p.value}`),
      '',
      '--- COMPUTED RESULTS ---',
      ...results.map((r) => `${r.label.padEnd(30, ' ')}: ${r.value}`),
    ];

    if (notes) {
      lines.push('', '--- INTERPRETATION ---', notes);
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DIFFLAB_${experimentTitle.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_report.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="no-print flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={onReset}
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-200 cursor-pointer"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Reset Defaults
      </button>
      <button
        type="button"
        onClick={handleDownloadReport}
        className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-medium text-cyan-200 transition hover:bg-cyan-500/25 cursor-pointer"
      >
        <Download className="h-3.5 w-3.5" />
        Download Report (.txt)
      </button>
      <button
        type="button"
        onClick={handlePrint}
        className="inline-flex items-center gap-1.5 rounded-xl border border-blue-500/40 bg-blue-500/15 px-3.5 py-2 text-xs font-medium text-blue-200 transition hover:bg-blue-500/25 cursor-pointer"
      >
        <Printer className="h-3.5 w-3.5" />
        Print Report
      </button>
    </div>
  );
};
