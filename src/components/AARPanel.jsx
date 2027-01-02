import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  FileText,
  Plus,
  Printer,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { EXERCISES, deriveStatus } from "../data/exercises";
import { getScenario, STAKEHOLDERS } from "../data/scenarios";
import {
  loadInjectRun,
  loadMitigations,
  saveMitigations,
} from "../lib/storage";

const REFERENCE_TODAY = "2026-12-31";

function stakeholderLabel(id) {
  return STAKEHOLDERS.find((s) => s.id === id)?.label || id;
}

export default function AARPanel() {
  const [run, setRun] = useState(null);
  const [mitigations, setMitigations] = useState([]);
  const [draft, setDraft] = useState({ action: "", owner: "", due: "" });
  const [strengths, setStrengths] = useState("");
  const [gaps, setGaps] = useState("");

  const refresh = () => {
    setRun(loadInjectRun());
    setMitigations(loadMitigations());
  };

  useEffect(() => {
    refresh();
  }, []);

  useEffect(() => {
    saveMitigations(mitigations);
  }, [mitigations]);

  const scheduleKpis = useMemo(() => {
    const rows = EXERCISES.map((ex) => ({
      ...ex,
      status: deriveStatus(ex, REFERENCE_TODAY),
    }));
    const total = rows.length;
    const completed = rows.filter((r) => r.status === "Completed").length;
    const overdue = rows.filter((r) => r.status === "Overdue").length;
    const planned = rows.filter((r) => r.status === "Planned").length;
    const byType = {};
    for (const r of rows) {
      byType[r.propertyType] = byType[r.propertyType] || { total: 0, overdue: 0 };
      byType[r.propertyType].total += 1;
      if (r.status === "Overdue") byType[r.propertyType].overdue += 1;
    }
    return {
      total,
      completed,
      overdue,
      planned,
      completionPct: total ? Math.round((completed / total) * 100) : 0,
      byType,
    };
  }, []);

  const scenario = run?.scenarioId ? getScenario(run.scenarioId) : null;
  const injects = scenario?.injects || [];
  const runLog = run?.runLog || {};

  const injectKpis = useMemo(() => {
    if (!scenario) {
      return { completed: 0, total: 0, withNotes: 0, stakeholderHits: 0, pct: 0 };
    }
    let completed = 0;
    let withNotes = 0;
    let stakeholderHits = 0;
    for (const inj of injects) {
      const st = runLog[inj.id];
      if (st?.completed) completed += 1;
      if (st?.notes?.trim()) withNotes += 1;
      if (st?.stakeholders) {
        stakeholderHits += Object.values(st.stakeholders).filter(Boolean).length;
      }
    }
    return {
      completed,
      total: injects.length,
      withNotes,
      stakeholderHits,
      pct: injects.length ? Math.round((completed / injects.length) * 100) : 0,
    };
  }, [scenario, injects, runLog]);

  const openMitigations = mitigations.filter((m) => !m.closed).length;

  const addMitigation = () => {
    if (!draft.action.trim()) return;
    setMitigations((prev) => [
      ...prev,
      {
        id: `M-${Date.now()}`,
        action: draft.action.trim(),
        owner: draft.owner.trim() || "TBD",
        due: draft.due || "",
        closed: false,
      },
    ]);
    setDraft({ action: "", owner: "", due: "" });
  };

  const toggleMitigation = (id) => {
    setMitigations((prev) =>
      prev.map((m) => (m.id === id ? { ...m, closed: !m.closed } : m))
    );
  };

  const removeMitigation = (id) => {
    setMitigations((prev) => prev.filter((m) => m.id !== id));
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 no-print">
        <div>
          <div className="flex items-center gap-2 text-amber-400/90 font-mono text-[10px] uppercase tracking-widest">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>After-action · readiness</span>
          </div>
          <h2 className="text-xl font-semibold text-white mt-1">AAR &amp; KPIs</h2>
          <p className="text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Program-level schedule health plus outcomes from the inject runner in this browser. Print for a one-page AAR
            snapshot.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={refresh}
            className="inline-flex items-center gap-1.5 text-xs font-mono px-3 py-1.5 rounded-lg border border-slate-700 text-slate-400 hover:text-white"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh from runner
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 text-xs font-mono px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-100 hover:bg-amber-500/30"
          >
            <Printer className="w-3.5 h-3.5" />
            Print / PDF AAR
          </button>
        </div>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 no-print">
        <Kpi label="Schedule completion" value={`${scheduleKpis.completionPct}%`} sub={`${scheduleKpis.completed}/${scheduleKpis.total} completed`} />
        <Kpi label="Overdue exercises" value={scheduleKpis.overdue} tone="rose" sub={`${scheduleKpis.planned} planned`} />
        <Kpi
          label="Injects complete"
          value={scenario ? `${injectKpis.pct}%` : "—"}
          sub={scenario ? `${injectKpis.completed}/${injectKpis.total} this run` : "No run in browser yet"}
        />
        <Kpi label="Open mitigations" value={openMitigations} tone={openMitigations ? "amber" : "emerald"} sub={`${mitigations.length} total`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 no-print">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
          <h3 className="text-sm font-semibold text-white">Schedule by property type</h3>
          <ul className="space-y-2 text-xs text-slate-400">
            {Object.entries(scheduleKpis.byType).map(([type, v]) => (
              <li key={type} className="flex justify-between gap-2 border-b border-slate-800/80 pb-1.5">
                <span className="text-slate-300">{type}</span>
                <span className="font-mono">
                  {v.total} sites
                  {v.overdue ? (
                    <span className="text-rose-300 ml-2">{v.overdue} overdue</span>
                  ) : (
                    <span className="text-slate-600 ml-2">0 overdue</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-[10px] font-mono text-slate-600">Reference day {REFERENCE_TODAY} · synthetic schedule</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
          <h3 className="text-sm font-semibold text-white">This inject run</h3>
          {!scenario ? (
            <p className="text-sm text-slate-500 leading-relaxed">
              No saved inject run found. Complete injects in the <span className="text-slate-300">Inject runner</span>{" "}
              panel, then click Refresh.
            </p>
          ) : (
            <>
              <p className="text-sm text-slate-300">{scenario.title}</p>
              <p className="text-xs text-slate-500">
                {scenario.site} · {scenario.propertyType} · {scenario.region}
              </p>
              <div className="grid grid-cols-3 gap-2 pt-1">
                <MiniStat label="Done" value={injectKpis.completed} />
                <MiniStat label="With notes" value={injectKpis.withNotes} />
                <MiniStat label="Stakeholder tags" value={injectKpis.stakeholderHits} />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Mitigations */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3 no-print">
        <h3 className="text-sm font-semibold text-white">Open actions / mitigations</h3>
        <div className="grid grid-cols-1 sm:grid-cols-6 gap-2">
          <input
            value={draft.action}
            onChange={(e) => setDraft((d) => ({ ...d, action: e.target.value }))}
            placeholder="Corrective action"
            className="sm:col-span-3 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200"
          />
          <input
            value={draft.owner}
            onChange={(e) => setDraft((d) => ({ ...d, owner: e.target.value }))}
            placeholder="Owner"
            className="sm:col-span-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200"
          />
          <input
            type="date"
            value={draft.due}
            onChange={(e) => setDraft((d) => ({ ...d, due: e.target.value }))}
            className="sm:col-span-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200"
          />
          <button
            type="button"
            onClick={addMitigation}
            className="inline-flex items-center justify-center gap-1 text-xs font-mono px-3 py-2 rounded-lg border border-amber-500/40 bg-amber-500/15 text-amber-100"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </div>
        <ul className="space-y-2">
          {mitigations.length === 0 && (
            <li className="text-xs text-slate-500">No mitigations yet — capture gaps from the exercise here.</li>
          )}
          {mitigations.map((m) => (
            <li
              key={m.id}
              className={`flex flex-wrap items-start justify-between gap-2 text-xs border border-slate-800 rounded-lg px-3 py-2 ${
                m.closed ? "opacity-50" : ""
              }`}
            >
              <div className="min-w-0 flex-1">
                <p className={`text-slate-200 ${m.closed ? "line-through" : ""}`}>{m.action}</p>
                <p className="text-slate-500 font-mono mt-0.5">
                  {m.owner}
                  {m.due ? ` · due ${m.due}` : ""}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleMitigation(m.id)}
                  className="text-[10px] font-mono text-sky-400 hover:underline"
                >
                  {m.closed ? "Reopen" : "Close"}
                </button>
                <button type="button" onClick={() => removeMitigation(m.id)} className="text-slate-500 hover:text-rose-300" aria-label="Remove">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Facilitator narrative (optional) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 no-print">
        <label className="block space-y-1">
          <span className="text-[10px] font-mono uppercase text-slate-500">Strengths (for AAR)</span>
          <textarea
            value={strengths}
            onChange={(e) => setStrengths(e.target.value)}
            rows={3}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200"
            placeholder="What worked well…"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[10px] font-mono uppercase text-slate-500">Gaps (for AAR)</span>
          <textarea
            value={gaps}
            onChange={(e) => setGaps(e.target.value)}
            rows={3}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200"
            placeholder="What to improve…"
          />
        </label>
      </div>

      {/* Printable AAR */}
      <div className="print-aar rounded-xl border border-slate-800 bg-white text-slate-900 p-6 sm:p-8 space-y-4">
        <div className="flex items-start justify-between gap-3 border-b border-slate-300 pb-3">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500">After-action report · learning MVP</p>
            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 no-print" />
              Crisis exercise AAR
            </h3>
          </div>
          <p className="text-[10px] font-mono text-slate-500 text-right">
            Generated {new Date().toISOString().slice(0, 10)}
            <br />
            Synthetic / portfolio only
          </p>
        </div>

        <section className="space-y-1 text-sm">
          <h4 className="font-semibold text-slate-800 text-xs uppercase tracking-wide">1. Scenario</h4>
          {scenario ? (
            <>
              <p>
                <strong>{scenario.title}</strong> — {scenario.site} ({scenario.propertyType}, {scenario.region})
              </p>
              <p className="text-slate-600 text-xs">Injects complete: {injectKpis.completed}/{injectKpis.total} ({injectKpis.pct}%)</p>
            </>
          ) : (
            <p className="text-slate-600 text-xs">No inject run loaded. Schedule KPIs below still apply.</p>
          )}
        </section>

        <section className="space-y-1 text-sm">
          <h4 className="font-semibold text-slate-800 text-xs uppercase tracking-wide">2. Program readiness (synthetic schedule)</h4>
          <p className="text-xs text-slate-700">
            Completion {scheduleKpis.completionPct}% · Completed {scheduleKpis.completed} · Planned {scheduleKpis.planned}{" "}
            · Overdue {scheduleKpis.overdue} (n={scheduleKpis.total})
          </p>
        </section>

        <section className="space-y-2 text-sm">
          <h4 className="font-semibold text-slate-800 text-xs uppercase tracking-wide">3. Inject decision log</h4>
          {!scenario || injects.length === 0 ? (
            <p className="text-xs text-slate-600">—</p>
          ) : (
            <ol className="space-y-2 list-decimal list-inside text-xs text-slate-800">
              {injects.map((inj) => {
                const st = runLog[inj.id] || {};
                const tags = Object.entries(st.stakeholders || {})
                  .filter(([, v]) => v)
                  .map(([k]) => stakeholderLabel(k));
                return (
                  <li key={inj.id} className="leading-relaxed">
                    <span className="font-medium">
                      {inj.id} {inj.title}
                    </span>
                    {st.completed ? " · complete" : " · open"}
                    {tags.length > 0 && (
                      <span className="text-slate-600"> · stakeholders: {tags.join("; ")}</span>
                    )}
                    {st.notes?.trim() && <div className="ml-4 mt-0.5 text-slate-700 whitespace-pre-wrap">{st.notes}</div>}
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        <section className="space-y-1 text-sm">
          <h4 className="font-semibold text-slate-800 text-xs uppercase tracking-wide">4. Strengths</h4>
          <p className="text-xs text-slate-700 whitespace-pre-wrap">{strengths.trim() || "—"}</p>
        </section>

        <section className="space-y-1 text-sm">
          <h4 className="font-semibold text-slate-800 text-xs uppercase tracking-wide">5. Gaps</h4>
          <p className="text-xs text-slate-700 whitespace-pre-wrap">{gaps.trim() || "—"}</p>
        </section>

        <section className="space-y-1 text-sm">
          <h4 className="font-semibold text-slate-800 text-xs uppercase tracking-wide">6. Corrective actions</h4>
          {mitigations.length === 0 ? (
            <p className="text-xs text-slate-600">—</p>
          ) : (
            <ul className="text-xs text-slate-800 space-y-1 list-disc list-inside">
              {mitigations.map((m) => (
                <li key={m.id}>
                  {m.action} — {m.owner}
                  {m.due ? ` · due ${m.due}` : ""}
                  {m.closed ? " · closed" : " · open"}
                </li>
              ))}
            </ul>
          )}
        </section>

        <p className="text-[10px] text-slate-500 pt-2 border-t border-slate-200">
          Portfolio learning product. Not enterprise crisis management software. Not a certified NIMS or FEMA product.
        </p>
      </div>
    </div>
  );
}

function Kpi({ label, value, sub, tone }) {
  const valueClass =
    tone === "rose"
      ? "text-rose-300"
      : tone === "amber"
        ? "text-amber-200"
        : tone === "emerald"
          ? "text-emerald-300"
          : "text-white";
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
      <div className={`text-2xl font-semibold font-mono ${valueClass}`}>{value}</div>
      <div className="text-[10px] font-mono uppercase text-slate-500 mt-1">{label}</div>
      {sub && <div className="text-[10px] text-slate-600 mt-0.5">{sub}</div>}
    </div>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-2 text-center">
      <div className="font-mono text-slate-100">{value}</div>
      <div className="text-[10px] text-slate-500">{label}</div>
    </div>
  );
}
