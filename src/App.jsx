import { useState } from "react";
import SchedulePanel from "./components/SchedulePanel.jsx";
import InjectRunner from "./components/InjectRunner.jsx";

/**
 * NA Crisis Exercise Lab — learning MVP.
 * Synthetic data only. Not enterprise crisis software.
 */

const PANELS = [
  { id: "about", label: "About" },
  { id: "schedule", label: "Exercise schedule" },
  { id: "runner", label: "Inject runner" },
  { id: "aar", label: "AAR & KPIs" },
];

export default function App() {
  const [panel, setPanel] = useState("about");

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <header className="border-b border-slate-800 bg-black/40 sticky top-0 z-10 backdrop-blur no-print">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-amber-400/90">
              Learning MVP · Synthetic data
            </p>
            <h1 className="text-lg sm:text-xl font-semibold text-white tracking-tight">
              NA Crisis Exercise Lab
            </h1>
            <p className="text-xs text-slate-500">
              Schedule · Tabletop injects · AAR &amp; readiness KPIs
            </p>
          </div>
          <a
            href="https://github.com/bermudd95/na-crisis-exercise-lab"
            target="_blank"
            rel="noreferrer"
            className="text-xs font-mono text-sky-400 hover:underline"
          >
            github.com/bermudd95/na-crisis-exercise-lab
          </a>
        </div>
        <nav className="max-w-6xl mx-auto px-4 pb-3 flex flex-wrap gap-2">
          {PANELS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPanel(p.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition ${
                panel === p.id
                  ? "bg-amber-500/20 border-amber-500/40 text-amber-100"
                  : "bg-slate-900 border-slate-700 text-slate-400 hover:text-white"
              }`}
            >
              {p.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 sm:py-8 space-y-6">
        {panel === "about" && <AboutPanel onStart={() => setPanel("schedule")} />}
        {panel === "schedule" && <SchedulePanel />}
        {panel === "runner" && <InjectRunner />}
        {panel === "aar" && (
          <Placeholder
            title="AAR & KPIs"
            note="Readiness metrics, open mitigations, and print-ready one-page AAR — next. Will read inject-run notes from this browser."
          />
        )}
      </main>

      <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-600 font-mono no-print">
        Portfolio learning MVP · not enterprise crisis management software · not a certified NIMS product
      </footer>
    </div>
  );
}

function AboutPanel({ onStart }) {
  return (
    <div className="space-y-5 max-w-3xl">
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 sm:p-6 space-y-3">
        <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500">About this demo</p>
        <h2 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
          North America Crisis Exercise &amp; AAR
        </h2>
        <p className="text-sm text-slate-300 leading-relaxed">
          Portfolio workbench for practicing a regional crisis{" "}
          <strong className="text-slate-100">exercising program</strong>: property-type schedule coverage, tabletop
          inject facilitation, stakeholder accountability, and a one-page after-action report with simple readiness KPIs.
        </p>
        <p className="text-xs text-slate-500 leading-relaxed">
          Synthetic sites and scenarios only. Framework language is informed by common ICS/NIMS-style exercise practice
          and FEMA independent study concepts (e.g. IS-100 / IS-120); this is not an official FEMA or NIMS tool and not
          certified program software.
        </p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 sm:p-6 space-y-4">
        <h3 className="text-sm font-semibold text-white">What you will build through</h3>
        <ol className="space-y-3 text-sm text-slate-400 list-decimal list-inside leading-relaxed">
          <li>
            <span className="text-slate-200 font-medium">Exercise schedule</span> — Filter by Office, Production Studio,
            IndustryX, Retail, or Data Center; track Planned / Completed / Overdue.
          </li>
          <li>
            <span className="text-slate-200 font-medium">Inject runner</span> — Step through a tabletop with prompts,
            optional timer, and stakeholder checkboxes (RPS, Business Resiliency, WHS, BTAT, Local LE).
          </li>
          <li>
            <span className="text-slate-200 font-medium">AAR &amp; KPIs</span> — Completion rate, response notes, open
            mitigations, and a print/PDF-friendly one-page after-action report.
          </li>
        </ol>
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={onStart}
            className="px-4 py-2 rounded-lg text-xs font-mono bg-amber-500/20 border border-amber-500/40 text-amber-100 hover:bg-amber-500/30"
          >
            Open exercise schedule
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 sm:p-6 space-y-2">
        <h3 className="text-sm font-semibold text-white">Scope limits</h3>
        <ul className="text-xs text-slate-500 space-y-1.5 list-disc list-inside leading-relaxed">
          <li>Client-side state (localStorage for inject notes).</li>
          <li>No live risk feeds, no real site data, no operational alerting.</li>
          <li>Behavioral threat content stays awareness/referral-level only.</li>
        </ul>
      </div>
    </div>
  );
}

function Placeholder({ title, note }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/50 p-8 text-center space-y-2">
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed">{note}</p>
    </div>
  );
}
