// Claude Code's subagents for the focused Claude terminal: a card per working agent, then a bar per agent.
// Claude Code's agents-panel mod (claude-mods/agents-panel) writes the state, one JSON file per Herdr
// terminal, to $XDG_STATE_HOME (or ~/.local/state)/claude-agents-panel/<terminal>.json; this panel
// watches that folder. Only this computer's Claude sessions: a remote one writes on its own machine.
// Roles (props.role): the panel (default); "toggle", the tab-row button that shows or hides the
// layout's "claude-agents-panel" node. The toggle (always shown) also hides the "side-panels" column
// holding this panel and skillshare's while both are hidden, and shows it again when either is shown:
// a column of hidden children keeps its width.
import { View, div, svg } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { agents, terminals, focused, theme, layout, run, exec, home, readTextFile, watchFolder, checking, window, shared, setShared, props as blockProps } from "herdr";
import * as fs from "fs/promises";
import {
  C, isActive, isLive, stateWord, fileName, parseSnapshot, mark, effortCells, counts, headline, othersLine,
  cardStats, ordered, elapsed, barFill, pickTerminal,
} from "./model.js";

const PANEL = "claude-agents-panel"; // the layout node the toggle shows and hides
const SIDE = "side-panels"; // the column it shares with skillshare-panel
const RUNNING = "claude-agents.running"; // working agents of the shown session, for the toggle's badge
const PIXEL = "Departure Mono"; // Pixel Studio's header font (mods/pixel-spaces/fonts)
const PAD = 12, MARK_W = 14, CLOCK_W = 46, GAP = 8, BAR_H = 6, SEG_W = 5, SEG_GAP = 1, CONFETTI_MS = 8000;
const SPINNER = "mods/claude-agents/pixel-spinner.svg"; // studio-office's pixel ring

// ---- Pixel motion, as in the office (studio-office): all native loops, no timers ----

const spinner = (color) => svg(SPINNER).size(12).flex_none().text_color(color).spin(900);
const square = (color, hollow = false) => hollow
  ? div().size(8).flex_none().rounded(1).border(1.5).border_color(color)
  : div().size(8).flex_none().rounded(1).bg(color);
// finished a moment ago: pixel confetti falls past its ✓
const justDone = (r, now, slack = 0) => r.status === "done" && r.endedAt != null && now - r.endedAt < CONFETTI_MS + slack;
const CONFETTI = [["#f9e2af", 1, 900], ["#f38ba8", 6, 1300], ["#a6e3a1", 10, 1100]];

// a live agent's mark: the spinning ring while working, a flickering square while waiting, a still one when idle
function liveMark(r) {
  if (r.status === "running") return spinner(r.color);
  if (r.status === "waiting") return square(C.lavender, true).loop("opacity", { from: 0.15, to: 1, period: 480, easing: "linear" });
  return square(C.dim, true);
}

function find(node, id) {
  if (node?.id === id) return node;
  for (const child of node?.children ?? []) { const f = find(child, id); if (f) return f; }
  return null;
}

const isHidden = () => Boolean(find(layout(), PANEL)?.hidden);
const stop = (_e, cx) => cx.stop_propagation();

// ---- The tab-row button ----

// SIDE shown while any of its children is; run outside render, once per change
function syncSide(view, cx) {
  const side = find(layout(), SIDE);
  if (!side || view.syncing) return;
  const want = (side.children ?? []).some((c) => !c.hidden);
  if (Boolean(side.hidden) === !want) return;
  view.syncing = true;
  cx.spawn(async () => {
    run(want ? "layout.show" : "layout.hide", { id: SIDE });
    view.syncing = false;
  });
}

function toggle() {
  const t = theme(), on = !isHidden(), busy = Number(shared(RUNNING) ?? 0);
  return h_flex().size_full().pr(10).items_center().bg(t.chrome).border_b(1).border_color(t.border)
    .child(h_flex().id("toggle-claude-agents").h(26).px(8).gap(6).flex_none().items_center().rounded(6)
      .text_size(12).bg(on ? t.selected : t.chrome).text_color(on ? t.foreground : t.muted)
      .hover((s) => s.bg(t.hover)).on_mouse_down("left", stop)
      .on_click(() => run("layout.toggle", { id: PANEL }))
      .child(div().text_color(t.accent).child("✻"))
      .child("agents")
      .when(busy > 0, (el) => el.child(div().px(5).rounded(4).bg(t.raised).text_size(10).text_color(C.peach).child(`${busy}`))));
}

// ---- The panel ----

export default class ClaudeAgents extends View {
  init(_props, cx) {
    this.role = blockProps()?.role ?? "panel";
    if (this.role === "toggle") return;
    this.snaps = {}; // terminal → snapshot
    this.last = null; // the terminal shown last
    this.width = 0;
    this.dir = `${home()}/.local/state/claude-agents-panel`;
    cx.spawn(async (cx) => {
      if (!checking()) {
        const state = (await exec("printenv", ["XDG_STATE_HOME"]).catch(() => null))?.stdout?.trim();
        if (state) this.dir = `${state.replace(/\/+$/, "")}/claude-agents-panel`;
        await exec("mkdir", ["-p", this.dir]).catch(() => null);
      }
      await this.loadAll();
      cx.notify();
      if (checking()) return;
      for (;;) {
        let paths;
        try {
          paths = await watchFolder(this.dir);
        } catch {
          // a watch refused (too many folders watched): look again in a while
          await new Promise((resolve) => cx.timer.after(5000, () => resolve()));
          paths = [this.dir];
        }
        if (paths.some((p) => p === this.dir || p === `${this.dir}/`)) await this.loadAll();
        else for (const p of paths) if (p.endsWith(".json")) await this.loadFile(p);
        this.publishBusy();
        cx.notify();
      }
    });
    // the toggle's badge follows focus; elapsed clocks tick only while something works and the panel shows
    cx.timer.every(1000, (cx) => {
      this.target();
      this.publishBusy();
      if (window()?.visible === false || isHidden()) return;
      const now = Date.now();
      if (this.current()?.runs.some((r) => isActive(r) || justDone(r, now, 2000))) cx.notify();
    });
  }

  publishBusy() {
    const busy = (this.current()?.runs ?? []).filter((r) => r.status === "running").length;
    if (Number(shared(RUNNING) ?? 0) !== busy) setShared(RUNNING, busy);
  }

  async loadFile(path) {
    const name = path.slice(path.lastIndexOf("/") + 1);
    const snap = parseSnapshot(await readTextFile(path).catch(() => null));
    const key = Object.keys(this.snaps).find((t) => fileName(t) === name);
    if (snap) this.snaps[snap.terminal] = snap;
    else if (key) delete this.snaps[key];
  }

  async loadAll() {
    const names = await fs.readdir(this.dir).catch(() => []);
    this.snaps = {};
    for (const name of names) if (name.endsWith(".json")) await this.loadFile(`${this.dir}/${name}`);
    this.prune();
  }

  // files of terminals this computer no longer runs
  prune() {
    if (checking()) return;
    const live = new Set(terminals().map((t) => t.address));
    if (live.size === 0) return;
    const gone = Object.keys(this.snaps).filter((t) => !t.includes("/") && !live.has(t));
    if (gone.length === 0) return;
    for (const t of gone) delete this.snaps[t];
    exec("rm", ["-f", ...gone.map((t) => `${this.dir}/${fileName(t)}`)]).catch(() => null);
  }

  target() {
    const f = focused();
    const live = new Set(terminals().filter((t) => t.state !== "exited").map((t) => t.address));
    this.last = pickTerminal({ focusedTerminal: f?.terminal, focusedSpace: f?.space, agents: agents(), snaps: this.snaps, live, last: this.last });
    return this.last;
  }

  current() {
    return this.last ? this.snaps[this.last] ?? null : null;
  }

  render(cx) {
    if (this.role === "toggle") {
      syncSide(this, cx);
      return toggle();
    }
    const t = theme();
    const terminal = this.target();
    const snap = this.current();
    const runs = snap?.runs ?? [];

    return v_flex().id("root").size_full().min_h(0).rounded(10).overflow_hidden().border_1().border_color(t.border).bg(t.chrome)
      .on_size_change((size, cx) => { this.width = size.width; cx.notify(); })
      .child(this.header(t, runs))
      .child(this.subheader(t, terminal, snap))
      .child(v_flex().id("body").flex_1().min_h(0).overflow_y_scrollbar().px(PAD).pb(PAD).gap(10)
        .children(this.body(t, terminal, snap)));
  }

  header(t, runs) {
    return h_flex().h(41).flex_none().pl(16).pr(8).items_center().justify_between().gap(8)
      .font_family(PIXEL).text_size(12).text_color(t.dim).border_b(1).border_color(t.border)
      .child(h_flex().gap(7).flex_none().child(div().text_color(t.input).child("▒▒")).child("AGENTS"))
      .child(h_flex().gap(8).min_w(0).items_center()
        .child(h_flex().gap(8).min_w(0).overflow_hidden().children(counts(runs).map((c) => div().flex_none().text_color(c.color).child(c.text))))
        // as skillshare's ×: hides the panel; the toggle then hides side-panels if both are hidden
        .child(h_flex().id("close").size(26).flex_none().justify_center().items_center().rounded(6).cursor_pointer().hover((s) => s.bg(t.hover))
          .on_mouse_down("left", stop).on_click(() => run("layout.hide", { id: PANEL }))
          .child(svg("mods/claude-agents/close.svg").size(14).flex_none().text_color(t.dim))));
  }

  // whose agents these are: the tab and folder of the Claude terminal, its address
  subheader(t, terminal, snap) {
    if (!terminal) return div();
    const a = agents().find((x) => x.address === terminal);
    const where = a ? `${a.space_name} / ${a.tab_name || a.tab_index}` : snap?.cwd?.replace(home(), "~") ?? "";
    return h_flex().id("whose").h(30).flex_none().px(PAD).gap(8).items_center().font_family(PIXEL).text_size(11).text_color(t.dim)
      .cursor_pointer().hover((s) => s.text_color(t.foreground))
      .on_click(() => run("pane.focus", { terminal }))
      .child(div().flex_none().text_color(t.accent).child("✻"))
      .child(div().flex_1().min_w(0).truncate().child(where.toUpperCase()))
      .child(div().flex_none().child(terminal));
  }

  body(t, terminal, snap) {
    const note = (text) => [div().pt(6).font_family(PIXEL).text_size(11).text_color(t.dim).child(text)];
    if (!terminal) return note("Focus a Claude Code terminal to see its agents.");
    if (terminal.includes("/")) return note("This Claude runs on another machine; the panel shows this computer's sessions.");
    if (!snap) return note("No agents yet. (Needs the agents-panel mod in Claude Code.)");
    if (snap.runs.length === 0) return note(snap.ended ? "Session ended." : "No agents yet.");

    const now = Date.now();
    const rows = ordered(snap.runs);
    const live = rows.filter(([r]) => isLive(r));
    const extra = othersLine(snap.others);
    const inner = Math.max(120, (this.width || 360) - 2 * PAD);
    const labelW = Math.max(80, Math.min(170, Math.floor(inner / 3)));
    const barW = Math.max(24, inner - MARK_W - labelW - CLOCK_W - 3 * GAP);

    return [
      ...live.map(([r, depth]) => this.card(t, r, depth, now)),
      v_flex().id("bars").flex_none().gap(5).pt(live.length > 0 ? 4 : 0)
        .child(h_flex().justify_between().gap(8).pb(2).font_family(PIXEL).text_size(11)
          .child(h_flex().gap(6).text_color(t.foreground).child(div().text_color(t.input).child("▒")).child(headline(snap.runs).toUpperCase()))
          .when(extra !== null, (el) => el.child(div().text_color(t.dim).child(extra.toUpperCase()))))
        .children(rows.map(([r, depth], i) => this.barRow(t, r, depth, i, now, labelW, barW))),
    ];
  }

  card(t, r, depth, now) {
    const cells = effortCells(r.effort);
    const working = r.status === "running";
    return v_flex().id(`card-${r.id}`).flex_none().ml(depth * 12).p(10).gap(5).rounded(4).border_1().border_color(r.color).bg(t.surface)
      .child(h_flex().gap(8).items_center().justify_between()
        .child(h_flex().flex_1().min_w(0).gap(5).text_size(12)
          .when(depth > 0, (el) => el.child(div().flex_none().text_color(t.dim).child("↳")))
          .child(div().flex_none().font_family(PIXEL).text_color(r.color).child(r.type.toUpperCase()))
          .child(div().min_w(0).truncate().text_color(r.color).child(`· ${r.description}`)))
        .child(h_flex().flex_none().gap(5).items_center().font_family(PIXEL).text_size(11).text_color(working ? r.color : t.dim)
          .child(liveMark(r)).child(stateWord(r.status).toUpperCase())))
      // the latest tool call, and while working a cursor blinking after it like the office monitors'
      .child(h_flex().gap(5).items_center().text_size(11).min_w(0)
        .child(div().flex_none().text_color(t.dim).child("└"))
        .child(div().min_w(0).truncate().text_color(t.foreground).child(r.lastTool ?? "starting…"))
        .when(working, (el) => el.child(div().w(6).h(10).flex_none().bg(r.color)
          .loop("opacity", { from: 0, to: 1, period: 900, easing: "ease-in-out" }))))
      .child(h_flex().flex_wrap().gap_x(12).font_family(PIXEL).text_size(10)
        .when(cells !== null, (el) => el.child(h_flex().gap(4)
          .child(div().text_color(t.dim).child("EFFORT"))
          .child(div().text_color(r.color).child("▮".repeat(cells.filled)))
          .child(div().ml(-4).text_color(C.line).child("▯".repeat(cells.total - cells.filled)))
          .child(div().text_color(r.color).child(r.effort.toUpperCase()))))
        .children(cardStats(r, now).map((s) => h_flex().gap(4)
          .child(div().text_color(t.dim).child(s.label.toUpperCase()))
          .child(div().text_color(t.foreground).child(s.value)))));
  }

  // the row's mark: live agents as on their card; ✓ ✗ ■ when over, with confetti just after done
  rowMark(r, now) {
    const box = h_flex().flex_none().w(MARK_W).h(14).items_center();
    if (isLive(r)) return box.child(liveMark(r));
    const { glyph, color } = mark(r);
    const g = div().font_family(PIXEL).text_color(color).child(glyph);
    if (!justDone(r, now)) return box.child(g);
    return box.relative().child(g).children(CONFETTI.map(([c, x, period], j) => div().absolute().left(x).top(0).w(3).h(3).bg(c)
      .loop("top", { from: -4 - j * 3, to: 14, period, easing: "linear" })));
  }

  // LED segments, like the office's fuel gauge: the last lit one blinks while working; with no steps to
  // count, every segment twinkles like the busy server rack
  bar(r, barW) {
    const fill = barFill(r);
    const n = Math.max(4, Math.floor((barW + SEG_GAP) / (SEG_W + SEG_GAP)));
    const lit = fill.sweep ? n : Math.round(fill.share * n);
    const working = r.status === "running";
    return h_flex().id(`track-${r.id}`).flex_none().w(barW).h(BAR_H).gap(SEG_GAP).children(Array.from({ length: n }, (_, k) => {
      const seg = div().w(SEG_W).h(BAR_H).flex_none().bg(k < lit ? fill.color : C.line);
      if (fill.sweep) return seg.loop("opacity", { from: 0.2, to: 1, period: 700 + ((k * 137) % 600), easing: "linear" });
      if (working && k === lit - 1) return seg.loop("opacity", { from: 0.3, to: 1, period: 700, easing: "ease-in-out" });
      return seg;
    }));
  }

  barRow(t, r, depth, i, now, labelW, barW) {
    return h_flex().id(`row-${r.id}`).h(18).gap(GAP).items_center().font_family(PIXEL).text_size(11)
      .child(this.rowMark(r, now))
      .child(div().flex_none().w(labelW).truncate().text_color(t.foreground)
        .child(`${i + 1}: ${depth > 0 ? "↳ " : ""}${r.description || r.type}`))
      .child(this.bar(r, barW))
      .child(div().flex_none().w(CLOCK_W).flex().justify_end().text_color(t.foreground).child(elapsed(r, now)));
  }
}
