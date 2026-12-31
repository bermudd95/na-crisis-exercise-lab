import { useMemo, useState } from "react";
import { CalendarDays, Filter, MapPin, Building2 } from "lucide-react";
import {
  EXERCISES,
  PROPERTY_TYPES,
  STATUS_OPTIONS,
  deriveStatus,
} from "../data/exercises";

const REFERENCE_TODAY = "2026-12-31";

function statusStyles(status) {
  switch (status) {
    case "Completed":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/40";
    case "Overdue":
      return "bg-rose-500/15 text-rose-300 border-rose-500/40";
    case "Planned":
    default:
      return "bg-sky-500/15 text-sky-300 border-sky-500/40";
  }
}

function formatDate(iso) {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  return `${m}/${d}/${y}`;
}

export default function SchedulePanel() {
  const [propertyFilter, setPropertyFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [regionFilter, setRegionFilter] = useState("All");
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    return EXERCISES.map((ex) => ({
      ...ex,
      status: deriveStatus(ex, REFERENCE_TODAY),
    }));
  }, []);

  const regions = useMemo(() => {
    const set = new Set(rows.map((r) => r.region));
    return ["All", ...Array.from(set).sort()];
  }, [rows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (propertyFilter !== "All" && r.propertyType !== propertyFilter) return false;
      if (statusFilter !== "All" && r.status !== statusFilter) return false;
      if (regionFilter !== "All" && r.region !== regionFilter) return false;
      if (q) {
        const hay = `${r.site} ${r.scenario} ${r.id} ${r.facilitator}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rows, propertyFilter, statusFilter, regionFilter, query]);

  const counts = useMemo(() => {
    const base = { Planned: 0, Completed: 0, Overdue: 0, total: rows.length };
    for (const r of rows) base[r.status] += 1;
    return base;
  }, [rows]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-amber-400/90 font-mono text-[10px] uppercase tracking-widest">
            <CalendarDays className="w-3.5 h-3.5" />
            <span>North America · synthetic schedule</span>
          </div>
          <h2 className="text-xl font-semibold text-white mt-1">Exercise schedule</h2>
          <p className="text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Coverage by property type from the protective-services program model: Office, Production Studio,
            IndustryX, Retail, and Data Center. Status is program-cycle readiness for this demo — not live site data.
          </p>
        </div>
        <p className="text-[10px] font-mono text-slate-600">Reference day: {REFERENCE_TODAY}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Stat label="Total exercises" value={counts.total} />
        <Stat label="Planned" value={counts.Planned} tone="sky" />
        <Stat label="Completed" value={counts.Completed} tone="emerald" />
        <Stat label="Overdue" value={counts.Overdue} tone="rose" />
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <Filter className="w-3.5 h-3.5" />
          Filters
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPropertyFilter("All")}
            className={chipClass(propertyFilter === "All")}
          >
            All types
          </button>
          {PROPERTY_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setPropertyFilter(t)}
              className={chipClass(propertyFilter === t)}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="block space-y-1">
            <span className="text-[10px] font-mono uppercase text-slate-500">Status</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-[10px] font-mono uppercase text-slate-500">Region</span>
            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200"
            >
              {regions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-[10px] font-mono uppercase text-slate-500">Search</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Site, scenario, ID…"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 placeholder:text-slate-600"
            />
          </label>
        </div>
        <p className="text-[10px] font-mono text-slate-600">
          Showing {filtered.length} of {rows.length}
        </p>
      </div>

      {/* Desktop table */}
      <div className="hidden md:block rounded-xl border border-slate-800 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-900/90 text-[10px] font-mono uppercase tracking-wider text-slate-500 border-b border-slate-800">
            <tr>
              <th className="px-3 py-3 font-medium">Site / ID</th>
              <th className="px-3 py-3 font-medium">Property</th>
              <th className="px-3 py-3 font-medium">Region</th>
              <th className="px-3 py-3 font-medium">Scenario focus</th>
              <th className="px-3 py-3 font-medium">Last</th>
              <th className="px-3 py-3 font-medium">Next due</th>
              <th className="px-3 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {filtered.map((r) => (
              <tr key={r.id} className="bg-slate-950/40 hover:bg-slate-900/60">
                <td className="px-3 py-3 align-top">
                  <div className="text-slate-100 font-medium leading-snug">{r.site}</div>
                  <div className="text-[10px] font-mono text-slate-500 mt-0.5">{r.id}</div>
                </td>
                <td className="px-3 py-3 align-top text-xs text-slate-300 whitespace-nowrap">{r.propertyType}</td>
                <td className="px-3 py-3 align-top text-xs text-slate-400">{r.region}</td>
                <td className="px-3 py-3 align-top text-xs text-slate-400 max-w-xs leading-relaxed">{r.scenario}</td>
                <td className="px-3 py-3 align-top text-xs font-mono text-slate-400">{formatDate(r.lastExercised)}</td>
                <td className="px-3 py-3 align-top text-xs font-mono text-slate-300">{formatDate(r.nextDue)}</td>
                <td className="px-3 py-3 align-top">
                  <span className={`inline-flex px-2 py-0.5 rounded border text-[10px] font-mono uppercase ${statusStyles(r.status)}`}>
                    {r.status}
                  </span>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-10 text-center text-sm text-slate-500">
                  No exercises match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-3">
        {filtered.map((r) => (
          <article key={r.id} className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-medium text-white leading-snug">{r.site}</h3>
                <p className="text-[10px] font-mono text-slate-500 mt-0.5">{r.id}</p>
              </div>
              <span className={`shrink-0 px-2 py-0.5 rounded border text-[10px] font-mono uppercase ${statusStyles(r.status)}`}>
                {r.status}
              </span>
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Building2 className="w-3 h-3" /> {r.propertyType}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {r.region}
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">{r.scenario}</p>
            <div className="flex justify-between text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-800">
              <span>Last: {formatDate(r.lastExercised)}</span>
              <span>Next: {formatDate(r.nextDue)}</span>
            </div>
          </article>
        ))}
        {filtered.length === 0 && (
          <p className="text-center text-sm text-slate-500 py-8">No exercises match these filters.</p>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, tone }) {
  const valueClass =
    tone === "emerald"
      ? "text-emerald-300"
      : tone === "rose"
        ? "text-rose-300"
        : tone === "sky"
          ? "text-sky-300"
          : "text-white";
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
      <div className={`text-2xl font-semibold font-mono ${valueClass}`}>{value}</div>
      <div className="text-[10px] font-mono uppercase text-slate-500 mt-1">{label}</div>
    </div>
  );
}

function chipClass(active) {
  return `px-2.5 py-1 rounded-lg text-[11px] font-mono border transition ${
    active
      ? "bg-amber-500/20 border-amber-500/40 text-amber-100"
      : "bg-slate-950 border-slate-700 text-slate-400 hover:text-white"
  }`;
}
