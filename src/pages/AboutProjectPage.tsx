import React, { useState } from 'react';
import { BookOpen, Edit3, GraduationCap, Info, Printer, Target } from 'lucide-react';
import { MathBlock } from '../components/MathBlock';

interface StudentMember {
  name: string;
  rollNo: string;
}

export const AboutProjectPage: React.FC = () => {
  const [students, setStudents] = useState<StudentMember[]>([
    { name: '', rollNo: '' },
    { name: '', rollNo: '' },
    { name: '', rollNo: '' },
    { name: '', rollNo: '' },
  ]);
  const [className, setClassName] = useState('');
  const [department, setDepartment] = useState('');
  const [college, setCollege] = useState('');
  const [facultyGuide, setFacultyGuide] = useState('');

  const updateStudent = (index: number, field: keyof StudentMember, value: string) => {
    setStudents((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Banner */}
      <section className="glass-card rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
              <Info className="h-3.5 w-3.5" />
              Project Documentation • Topic A12
            </div>
            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
              About DIFFLAB – Application of Total Differentials in Engineering
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">
              <strong>A12 – Estimation of Small Changes in Multivariable Functions.</strong> DIFFLAB
              bridges theoretical multivariable calculus with practical engineering sensitivity
              analysis and tolerance design.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="no-print inline-flex items-center gap-1.5 rounded-xl border border-blue-500/40 bg-blue-500/15 px-4 py-2 text-xs font-semibold text-blue-200 hover:bg-blue-500/25 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Project Summary
          </button>
        </div>
      </section>

      {/* Introduction & Objectives */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="glass-card rounded-2xl p-6">
          <div className="mb-3 flex items-center gap-2 text-cyan-300">
            <BookOpen className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold text-white">1. Project Introduction</h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-300">
            Physical measurements in mechanical workshops, hydraulic pipelines, electrical circuits,
            and structural girders always carry finite tolerances and instrument uncertainty. DIFFLAB
            provides an interactive visual laboratory to compute partial sensitivities, construct
            tangent planes, and quantify approximation errors between linearized differential
            estimates (<MathBlock latex="dz" />) and exact nonlinear changes (
            <MathBlock latex="\Delta z" />).
          </p>
        </section>

        <section className="glass-card rounded-2xl p-6">
          <div className="mb-3 flex items-center gap-2 text-cyan-300">
            <Target className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold text-white">2. Project Objectives</h2>
          </div>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-300">
            <li>Demonstrate multivariable partial derivatives as physical sensitivity coefficients.</li>
            <li>Visualize tangent plane approximation on interactive 3D mathematical surfaces.</li>
            <li>
              Validate first-order error estimation across Fluid, Mechanical, Electrical, and
              Structural systems.
            </li>
            <li>Enable students to compare estimated vs actual system responses in real time.</li>
          </ul>
        </section>
      </div>

      {/* Mathematical Background & Engineering Applications */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="glass-card rounded-2xl p-6">
          <h2 className="font-display text-lg font-bold text-white">3. Mathematical Background</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            For a differentiable function <MathBlock latex="z = f(x_1, x_2, \dots, x_n)" />, the
            first-order total differential is the linear principal part of the increment{' '}
            <MathBlock latex="\Delta z" />:
          </p>
          <div className="my-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3">
            <MathBlock
              latex="dz = \sum_{i=1}^{n} \frac{\partial f}{\partial x_i}\,dx_i, \qquad \Delta z \approx dz"
              block
            />
          </div>
          <p className="text-xs leading-relaxed text-slate-400">
            When perturbation magnitudes <MathBlock latex="|dx_i|" /> are small, second-order Taylor
            terms <MathBlock latex="\mathcal{O}(\|dx\|^2)" /> remain tiny, making{' '}
            <MathBlock latex="dz" /> an efficient engineering estimator.
          </p>
        </section>

        <section className="glass-card rounded-2xl p-6">
          <h2 className="font-display text-lg font-bold text-white">
            4. Engineering Applications Covered
          </h2>
          <div className="mt-3 space-y-2.5 text-sm text-slate-300">
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
              <strong className="text-cyan-300">Fluid Mechanics:</strong>{' '}
              <MathBlock latex="Q = \pi r^2 v" /> — Pipe discharge sensitivity under radius and
              velocity changes.
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
              <strong className="text-cyan-300">Mechanical Engineering:</strong>{' '}
              <MathBlock latex="C = D - d" /> — Hole-shaft manufacturing clearance tolerance.
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
              <strong className="text-cyan-300">Electrical Engineering:</strong>{' '}
              <MathBlock latex="P = V^2/R" /> — Resistive load power drift.
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
              <strong className="text-cyan-300">Structural Engineering:</strong>{' '}
              <MathBlock latex="\delta = FL^3/(3EI)" /> — Cantilever tip deflection sensitivity.
            </div>
          </div>
        </section>
      </div>

      {/* Learning Outcomes & Conclusion */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="glass-card rounded-2xl p-6">
          <div className="mb-2 flex items-center gap-2 text-emerald-300">
            <GraduationCap className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold text-white">5. Learning Outcomes</h2>
          </div>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-300">
            <li>Compute partial derivatives and total differentials for multivariable models.</li>
            <li>Identify dominant error-propagating parameters in multi-sensor experiments.</li>
            <li>Distinguish between linear exactness and nonlinear truncation error.</li>
            <li>Interpret 3D tangent-plane divergence across varying perturbation scales.</li>
          </ul>
        </section>

        <section className="glass-card rounded-2xl p-6">
          <h2 className="font-display text-lg font-bold text-white">6. Conclusion</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            Total differentials provide engineers with a rapid, interpretable framework for
            estimating small output shifts, budgeting sensor tolerances, and preventing critical
            over-design or failure. Through live interactive simulations and immediate error
            comparisons, DIFFLAB transforms abstract calculus formulas into intuitive engineering
            insight.
          </p>
        </section>
      </div>

      {/* Editable Academic Project Details (No invented personal details) */}
      <section className="glass-card rounded-2xl p-6">
        <div className="mb-4 flex items-center gap-2">
          <Edit3 className="h-5 w-5 text-cyan-400" />
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Academic Team &amp; Institution Details (Editable)
            </h2>
            <p className="text-xs text-slate-400">
              Fill in your team, department, college, and faculty guide details before printing or
              presenting.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">Class / Semester</label>
            <input
              type="text"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="[Enter Class / Division / Semester]"
              className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">Department</label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="[Enter Department Name]"
              className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              College / Institution
            </label>
            <input
              type="text"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              placeholder="[Enter College / University Name]"
              className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">Faculty Guide</label>
            <input
              type="text"
              value={facultyGuide}
              onChange={(e) => setFacultyGuide(e.target.value)}
              placeholder="[Enter Faculty Guide Name]"
              className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-2 text-xs font-medium text-slate-300">Student Team Members</div>
          <div className="grid gap-3 sm:grid-cols-2">
            {students.map((student, idx) => (
              <div
                key={idx}
                className="flex gap-2 rounded-xl border border-slate-800 bg-slate-900/50 p-3"
              >
                <input
                  type="text"
                  value={student.name}
                  onChange={(e) => updateStudent(idx, 'name', e.target.value)}
                  placeholder={`[Student ${idx + 1} Name]`}
                  aria-label={`Student ${idx + 1} Name`}
                  className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={student.rollNo}
                  onChange={(e) => updateStudent(idx, 'rollNo', e.target.value)}
                  placeholder="[Roll No.]"
                  aria-label={`Student ${idx + 1} Roll Number`}
                  className="w-28 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 font-mono-tech text-xs text-cyan-200 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
