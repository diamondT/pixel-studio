// What the panel says about a snapshot of Claude Code's agents-panel mod (claude-mods/agents-panel,
// hooks/herdr.ts writes it): { version, terminal, sessionId, cwd, ended, runs, others }.
// Kept free of herdr and gpui-kit so it reads like the Claude side's agents.ts it follows.

export const SNAPSHOT_VERSION = 1;

// catppuccin mocha, as the Claude side colors each agent
export const C = {
  red: "#f38ba8",
  peach: "#fab387",
  yellow: "#f9e2af",
  green: "#a6e3a1",
  lavender: "#b4befe",
  text: "#cdd6f4",
  dim: "#7f849c",
  line: "#585b70",
};

const EFFORTS = ["low", "medium", "high", "xhigh", "max"];

const STATE_WORDS = { running: "working", waiting: "waiting", idle: "idle", done: "done", failed: "failed", stopped: "stopped" };

export const isActive = (r) => r.status === "running" || r.status === "waiting";
export const isLive = (r) => isActive(r) || r.status === "idle";
export const stateWord = (s) => STATE_WORDS[s] ?? s;

// file name for a terminal, as the Claude side names it
export const fileName = (terminal) => `${terminal.replace(/[^\w.-]/g, "_")}.json`;

// a snapshot from file text, or null when it isn't one this panel reads
export function parseSnapshot(text) {
  if (typeof text !== "string" || text === "") return null;
  try {
    const s = JSON.parse(text);
    if (s?.version !== SNAPSHOT_VERSION || typeof s.terminal !== "string" || !Array.isArray(s.runs)) return null;
    return { ...s, others: s.others ?? { loops: [], requests: 0 } };
  } catch {
    return null;
  }
}

export function mark(r) {
  switch (r.status) {
    case "running": return { glyph: "●", color: r.color };
    case "waiting": return { glyph: "◌", color: C.dim };
    case "idle": return { glyph: "○", color: C.dim };
    case "done": return { glyph: "✓", color: C.green };
    case "failed": return { glyph: "✗", color: C.red };
    default: return { glyph: "■", color: C.yellow };
  }
}

const MODEL_ID = /^claude-([a-z]+)-(\d+)(?:-(\d{1,2}))?(?:-\d{8})?(\[1m\])?$/;
const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export function modelName(id) {
  const m = MODEL_ID.exec(id);
  if (!m) return capitalize(id);
  const [, family = "", major = "", minor, oneM] = m;
  const name = `${capitalize(family)} ${minor ? `${major}.${minor}` : major}`;
  return oneM ? `${name} (1M)` : name;
}

const trimZero = (s) => s.replace(/\.0$/, "");

export function formatTokens(n) {
  if (n < 1000) return `${Math.round(n)}`;
  if (n < 10_000) return `${trimZero((n / 1000).toFixed(1))}k`;
  const k = Math.round(n / 1000);
  return k < 1000 ? `${k}k` : `${trimZero((n / 1_000_000).toFixed(1))}M`;
}

const pad2 = (n) => String(n).padStart(2, "0");

// 0:40, 12:05, 1:02:03
export function formatClock(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h > 0 ? `${h}:${pad2(m)}:${pad2(s % 60)}` : `${m}:${pad2(s % 60)}`;
}

export const elapsed = (r, now) => formatClock((r.endedAt ?? now) - r.startedAt);

export function effortCells(effort) {
  const i = effort == null ? -1 : EFFORTS.indexOf(effort);
  return i === -1 ? null : { filled: i + 1, total: EFFORTS.length };
}

// share of its steps completed, null with none
export function progress(r) {
  const steps = Object.values(r.steps ?? {});
  return steps.length === 0 ? null : steps.filter(Boolean).length / steps.length;
}

// the counts that aren't zero, each in its color
export function counts(runs) {
  const n = (...statuses) => runs.filter((r) => statuses.includes(r.status)).length;
  return [
    [n("running"), "WORKING", C.peach],
    [n("waiting", "idle"), "WAITING", C.lavender],
    [n("done"), "DONE", C.green],
    [n("failed"), "FAILED", C.red],
    [n("stopped"), "STOPPED", C.yellow],
  ].filter(([count]) => count > 0).map(([count, word, color]) => ({ text: `${count} ${word}`, color }));
}

export const headline = (runs) => `${runs.filter(isActive).length} running · ${runs.length} total`;

export function othersLine(others) {
  const loops = others?.loops?.length ?? 0;
  return loops === 0 ? null : `${loops} fork${loops === 1 ? "" : "s"} · ${others.requests} req`;
}

export function cardStats(r, now) {
  const tokens = r.contextTokens > 0
    ? [{ label: "ctx", value: formatTokens(r.contextTokens) }, { label: "out", value: formatTokens(r.outputTokens) }]
    : [];
  return [
    ...(r.model ? [{ label: "model", value: modelName(r.model) }] : []),
    { label: "tools", value: `${r.toolUses}` },
    { label: "req", value: `${r.requests}` },
    ...tokens,
    { label: "for", value: elapsed(r, now) },
  ];
}

// spawn order, each agent's children under it
export function ordered(runs) {
  const ids = new Set(runs.map((r) => r.id));
  const out = [];
  const walk = (parent, depth) => {
    for (const r of runs) {
      const p = r.parentId !== null && r.parentId !== r.id && ids.has(r.parentId) ? r.parentId : null;
      if (p === parent) {
        out.push([r, depth]);
        walk(r.id, depth + 1);
      }
    }
  };
  walk(null, 0);
  return out;
}

// the bar: { share, color } filled from the left, or { sweep: true, color } while working with no steps
export function barFill(r) {
  const done = progress(r);
  if (r.status === "done") return { share: 1, color: r.color };
  if (r.status === "failed" || r.status === "stopped") return { share: done ?? 0, color: mark(r).color };
  if (done !== null || r.status !== "running") return { share: done ?? 0, color: r.color };
  return { sweep: true, color: r.color };
}

const isClaudeAgent = (a) => a.app === "claude-code" || a.app === "claude" || a.program?.key === "claude";

// The terminal to show: the focused one when it runs Claude Code (or has a live snapshot), else the
// last one shown while it lives and still runs Claude (it may be back at its shell), else the first
// Claude agent of the focused space.
export function pickTerminal({ focusedTerminal, focusedSpace, agents, snaps, live, last }) {
  const isClaude = (t) => agents.some((a) => a.address === t && isClaudeAgent(a)) || Boolean(snaps[t] && !snaps[t].ended);
  if (focusedTerminal && isClaude(focusedTerminal)) return focusedTerminal;
  if (last && live.has(last) && isClaude(last)) return last;
  return agents.find((a) => a.space === focusedSpace && isClaudeAgent(a))?.address ?? null;
}
