import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  RotateCcw,
  Timer,
  CheckSquare,
  Square,
  ClipboardList,
} from "lucide-react";
import { SCENARIOS, STAKEHOLDERS, getScenario } from "../data/scenarios";

const STORAGE_KEY = "na-crisis-inject-run-v1";

function emptyInjectState(injectId) {
  return {
    injectId,
    notes: "",
    stakeholders: {},
    completed: false,
    completedAt: null,
  };
}

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function InjectRunner() {
  const saved = useMemo(() => loadSaved(), []);
  const [scenarioId, setScenarioId] = useState(saved?.scenarioId || SCENARIOS[0].id);
  const [injectIndex, setInjectIndex] = useState(saved?.injectIndex || 0);
  const [runLog, setRunLog] = useState(saved?.runLog || {});
  const [timerSec, setTimerSec] = useState(saved?.timerSec ?? 0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [startedAt] = useState(saved?.startedAt || new Date().toISOString());

  const scenario = getScenario(scenarioId);
  const injects = scenario.injects;
  const current = injects[Math.min(injectIndex, injects.length - 1)];
  const currentState = runLog[current.id] || emptyInjectState(current.id);

  const completedCount = useMemo(
    () => injects.filter((i) => runLog[i.id]?.completed).length,
    [injects, runLog]
  );

  // Persist
  useEffect(() => {
    const payload = {
      scenarioId,
      injectIndex,
      runLog,
      timerSec,
      startedAt,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      /* ignore */
    }
  }, [scenarioId, injectIndex, runLog, timerSec, startedAt]);

  // Timer tick
  useEffect(() => {
    if (!timerRunning) return undefined;
    const id = setInterval(() => setTimerSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const updateCurrent = useCallback(
    (patch) => {
      setRunLog((prev) => ({
        ...prev,
        [current.id]: {
          ...(prev[current.id] || emptyInjectState(current.id)),
          ...patch,
        },
      }));
    },
    [current.id]
  );

  const toggleStakeholder = (id) => {
    const next = { ...currentState.stakeholders, [id]: !currentState.stakeholders[id] };
    updateCurrent({ stakeholders: next });
  };

  const markComplete = () => {
    updateCurrent({
      completed: true,
      completedAt: new Date().toISOString(),
    });
    if (injectIndex < injects.length - 1) {
      setInjectIndex((i) => i + 1);
    }
  };

  const resetRun = () => {
    if (!window.confirm("Reset this exercise run? Notes and checkboxes will be cleared.")) return;
    setRunLog({});
    setInjectIndex(0);
    setTimerSec(0);
    setTimerRunning(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  };

  const onScenarioChange = (id) => {
    setScenarioId(id);
    setInjectIndex(0);
    setRunLog({});
    setTimerSec(0);
    setTimerRunning(false);
  };

  const startInjectTimer = () => {
    const mins = current.minutesSuggested || 5;
    setTimerSec(mins * 60);
    setTimerRunning(true);
  };

  const formatTime = (sec) => {
    const s = Math.max(0, sec);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  };

  const timerDisplay =
    timerSec > 0 && timerRunning
      ? formatTime(timerSec)
      : timerSec > 0
        ? formatTime(timerSec)
        : "00:00";

  // Countdown mode: if we started with suggested minutes, count down
  const [countdownMode, setCountdownMode] = useState(false);

  useEffect(() => {
    if (!timerRunning || !countdownMode) return undefined;
    const id = setInterval(() => {
      setTimerSec((s) => {
        if (s <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, countdownMode]);

  // Fix dual timer - use single approach: countdown from suggested
  const armCountdown = () => {
    setCountdownMode(true);
    setTimerSec((current.minutesSuggested || 5) * 60);
    setTimerRunning(true);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-amber-400/90 font-mono text-[10px] uppercase tracking-widest">
            <ClipboardList className="w-3.5 h-3.5" />
            <span>Tabletop · synthetic injects</span>
          </div>
          <h2 className="text-xl font-semibold text-white mt-1">Inject runner</h2>
          <p className="text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Step through a facilitated scenario. Capture decisions, stakeholder touchpoints, and notes for the AAR panel.
            Learning demo only — not a live incident system.
          </p>
        </div>
        <button
          type="button"
          onClick={resetRun}
          className="inline-flex items-center gap-1.5 text-xs font-mono px-3 py-1.5 rounded-lg border border-slate-700 text-slate-400 hover:text-white"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset run
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <label className="sm:col-span-2 block space-y-1">
          <span className="text-[10px] font-mono uppercase text-slate-500">Scenario</span>
          <select
            value={scenarioId}
            onChange={(e) => onScenarioChange(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200"
          >
            {SCENARIOS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title} · {s.propertyType}
              </option>
            ))}
          </select>
        </label>
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 flex flex-col justify-center">
          <div className="text-[10px] font-mono uppercase text-slate-500">Progress</div>
          <div className="text-lg font-mono text-amber-100">
            {completedCount}/{injects.length} injects
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-2">
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
          <span>
            <span className="text-slate-500">Site:</span> {scenario.site}
          </span>
          <span>
            <span className="text-slate-500">Region:</span> {scenario.region}
          </span>
          <span>
            <span className="text-slate-500">Type:</span> {scenario.propertyType}
          </span>
          <span className="font-mono text-slate-500">{scenario.durationHint}</span>
        </div>
        <ul className="text-xs text-slate-500 list-disc list-inside leading-relaxed">
          {scenario.objectives.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Inject list */}
        <aside className="lg:col-span-4 rounded-xl border border-slate-800 bg-slate-950/50 overflow-hidden">
          <div className="px-3 py-2 border-b border-slate-800 text-[10px] font-mono uppercase text-slate-500">
            Inject sequence
          </div>
          <ol className="divide-y divide-slate-800/80 max-h-[28rem] overflow-y-auto">
            {injects.map((inj, idx) => {
              const done = runLog[inj.id]?.completed;
              const active = idx === injectIndex;
              return (
                <li key={inj.id}>
                  <button
                    type="button"
                    onClick={() => setInjectIndex(idx)}
                    className={`w-full text-left px-3 py-2.5 text-xs transition ${
                      active ? "bg-amber-500/10 border-l-2 border-amber-400" : "border-l-2 border-transparent hover:bg-slate-900"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`font-mono ${done ? "text-emerald-400" : "text-slate-500"}`}>
                        {inj.id}
                      </span>
                      {done && <span className="text-[10px] text-emerald-400/80">done</span>}
                    </div>
                    <div className={`mt-0.5 leading-snug ${active ? "text-slate-100" : "text-slate-400"}`}>
                      {inj.title}
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>

        {/* Active inject */}
        <section className="lg:col-span-8 space-y-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-mono text-amber-400/90 uppercase tracking-wider">
                  {current.id} · Inject {injectIndex + 1} of {injects.length}
                </p>
                <h3 className="text-lg font-semibold text-white mt-0.5">{current.title}</h3>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className={`font-mono text-sm px-2.5 py-1 rounded-lg border ${
                    timerRunning
                      ? "border-amber-500/40 text-amber-100 bg-amber-500/10"
                      : "border-slate-700 text-slate-400"
                  }`}
                >
                  <Timer className="w-3.5 h-3.5 inline mr-1.5 -mt-0.5" />
                  {formatTime(timerSec)}
                </div>
                <button
                  type="button"
                  onClick={armCountdown}
                  className="text-[10px] font-mono px-2 py-1 rounded border border-slate-700 text-slate-400 hover:text-white"
                  title="Start countdown from suggested minutes"
                >
                  Arm {current.minutesSuggested || 5}m
                </button>
                <button
                  type="button"
                  onClick={() => setTimerRunning((v) => !v)}
                  className="p-1.5 rounded border border-slate-700 text-slate-400 hover:text-white"
                  aria-label={timerRunning ? "Pause timer" : "Resume timer"}
                >
                  {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="text-sm text-slate-300 leading-relaxed bg-slate-950/60 border border-slate-800 rounded-lg p-3">
              {current.body}
            </div>

            <div>
              <p className="text-[10px] font-mono uppercase text-slate-500 mb-1">Decision prompt</p>
              <p className="text-sm text-amber-50/90 leading-relaxed">{current.prompt}</p>
            </div>

            <div>
              <p className="text-[10px] font-mono uppercase text-slate-500 mb-2">Stakeholders engaged</p>
              <div className="flex flex-col gap-1.5">
                {STAKEHOLDERS.map((s) => {
                  const on = !!currentState.stakeholders[s.id];
                  const suggested = current.stakeholdersSuggested?.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleStakeholder(s.id)}
                      className={`flex items-start gap-2 text-left text-xs px-2 py-1.5 rounded-lg border transition ${
                        on
                          ? "border-amber-500/40 bg-amber-500/10 text-amber-50"
                          : "border-slate-800 text-slate-400 hover:border-slate-600"
                      }`}
                    >
                      {on ? (
                        <CheckSquare className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      )}
                      <span>
                        {s.label}
                        {suggested && (
                          <span className="ml-1.5 text-[10px] text-slate-500 font-mono">suggested</span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="block space-y-1">
              <span className="text-[10px] font-mono uppercase text-slate-500">Decision / response notes</span>
              <textarea
                value={currentState.notes}
                onChange={(e) => updateCurrent({ notes: e.target.value })}
                rows={4}
                placeholder="Record the decision, owners, and any open actions…"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder:text-slate-600 resize-y"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={injectIndex === 0}
                  onClick={() => setInjectIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-mono border border-slate-700 text-slate-300 disabled:opacity-40"
                >
                  <SkipBack className="w-3.5 h-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={injectIndex >= injects.length - 1}
                  onClick={() => setInjectIndex((i) => Math.min(injects.length - 1, i + 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-mono border border-slate-700 text-slate-300 disabled:opacity-40"
                >
                  Next
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={markComplete}
                className="px-4 py-1.5 rounded-lg text-xs font-mono bg-amber-500/20 border border-amber-500/40 text-amber-100 hover:bg-amber-500/30"
              >
                {currentState.completed ? "Update & continue" : "Complete inject"}
              </button>
            </div>
          </div>

          {completedCount === injects.length && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-100/90 leading-relaxed">
              All injects marked complete for this scenario. Notes are stored in this browser for the AAR panel (next).
              Use <span className="font-mono">Reset run</span> to clear.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
