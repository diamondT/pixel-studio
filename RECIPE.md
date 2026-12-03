# Pixel Studio

Cozy Pixel's simple window with Pixel HQ's animated office in the sidebar and the skillshare panel on the right.
The spaces list is Cozy Pixel's pixel-font list grouped by machine. Under it, the shown space's agents sit at desks in a living night office: pets type, wave, cheer and nap.
The right side shows which skills, agents, MCP servers, plugins, hooks and extras need a sync, and on request the focused Claude Code session's subagents.
The theme is Cozy Pixel's navy with an orange accent.

![Pixel Studio](preview.png)

## What you see

Left to right:

- **Sidebar**, 296px on `chrome`:
  - Brand bar (46px, shipped `workspace-chrome`).
  - Spaces (weight 1, `pixel-spaces`): `▒▒ SPACES` in Departure Mono 12px, one coloured header per machine (this computer `#ff8c42`), and 30px space rows. The active row is on `selected` with a 3px `accent` bar.
  - Agents (weight 2.2, `studio-office`):
    - A 41px header in the same style: `▒▒ AGENTS` on the left. On the right, `N BUSY`, then a bell in `blocked` with a count while any agent waits, then the sort icon.
    - Below it, the office: a back wall with two windows (the sky follows the time of day, and each building is a space), a clock, an LED board, a water cooler, a server rack and a desk with a monitor. Then a tiled floor with one desk per agent of the shown space.
  - Footer (69px, shipped `workspace-chrome`: Settings, Add machine).
- **Work column**:
  - A 42px tab row: the tabs (`pixel-tabs`), the Claude agents toggle (104px: `✻ agents` and a `N` badge in `#fab387` while subagents work), the skillshare toggle (96px), then the controls: the `+` menu, the Files/Changes buttons when enabled, and the window buttons (Linux and Windows only). The controls block sizes itself to fit (123px with `+` and the three window buttons).
  - Panes as cards: radius 10, gap 8, a 1px `border` with an `accent` focus border, and the shipped `pane` header (30px).
  - The side column (400px, 380–720, gap 8) on the right: the Claude agents panel above the skillshare panel. Each is toggled on its own; with both shown they split the height in half (weight 1 each, at least 160px), with one shown it takes the whole column.
  - The Claude agents panel (hidden until toggled; `claude-agents`), a `chrome` card with radius 10 in the same pixel style (Departure Mono for labels, counts and clocks; descriptions and tool calls in the UI font):
    - A 41px header: `▒▒ AGENTS` in Departure Mono, then the counts that aren't zero (`N WORKING` `#fab387`, `N WAITING` `#b4befe`, `N DONE` `#a6e3a1`, `N FAILED` `#f38ba8`, `N STOPPED` `#f9e2af`) and a 26px × as in the skillshare panel.
    - A 30px line naming the Claude terminal in Departure Mono 11px `dim`: `✻` in `accent`, its space / tab in capitals, its address.
    - A card per live subagent on `surface`, radius 4, border in the agent's colour, children indented 12px with `↳`. It shows `TYPE · description` and its state (`WORKING` after a 12px pixel ring, `WAITING`/`IDLE` after a hollow 8px square). Then `└ ` and the latest tool call, with a 6×10 cursor in the agent's colour after it while working. Then `EFFORT` cells, `MODEL`, `TOOLS`, `REQ`, `CTX`, `OUT` and `FOR`, with labels in Departure Mono 10px `dim` and values in `foreground`.
    - `▒ N RUNNING · M TOTAL` in Departure Mono 11px (and `N FORKS · R REQ` in `dim`), then one row per subagent: its mark (the ring, a square, or `✓` `✗` `■`), `i: description`, an LED bar of 5×6px segments with 1px gaps (unlit `#585b70`) and the elapsed clock.
  - Files/Changes panel (368px, hidden until opened from the tab bar).
  - The skillshare panel (shown by default; `pixel-skillshare`), a `chrome` card with radius 10 in the same pixel style:
    - A 41px header: `▒▒ SKILLSHARE` in Departure Mono 12px `dim`, then on the right the place (`project · machine`, truncating first), `V<skillshare version>` and a 26px ×.
    - The view tabs `OVERVIEW` `LIBRARY` `MACHINES` (and the Library's kind tabs, `SKILLS N`…) in Departure Mono, `dim`, the shown one `foreground` with a 2px `accent` underline.
    - Group headers (`▒ WAITING TO SYNC · N`, `▒ UPDATE AVAILABLE · N`…) in Departure Mono 11px in the group's colour, item, source and machine names in Departure Mono 13px, and square 8px state dots.
    - The Overview's headline and the sync map's counts and labels in Departure Mono; the map's count strip, the Machines cards and the Library's filter box on `surface`. Buttons and the dialogs keep the stock skillshare look.
  - A 28px status bar (shipped `workspace-status`).

**Theme `pixel-studio`** (a copy of Cozy Pixel's `pixel`):
- terminal background `#10131b`, `canvas` `#0c0f16`, `chrome` `#11141d`, `surface` `#151a26`, `border` `#262d3f`, `accent` `#ff8c42`
- statuses: `working` `#5fd3e0`, `blocked` `#ff5e6c`, `done` `#7fe08a`, `idle` `#9aa3ba`

## How it behaves

- **Pets by program:** Claude Code is a crab, Codex a robot, OpenCode a penguin, Antigravity an astronaut, Hermes a herald, and anything else a sheep.
- **Pets by status:**
  - **working:** typing behind a glowing laptop.
  - **blocked:** waves, with an amber `!`.
  - **done:** cheers, with confetti and a ✓ settle button.
  - **idle:** sips coffee, and now and then steps out beside its desk. It snoozes after 2 minutes, and from 5 minutes an alarm clock rings.
- **Office clicks:**
  - Clicking a pet focuses its pane, and dragging a desk moves it to another grid cell.
  - Clicking the paper pile twice sends `/compact`.
  - Clicking a building selects its space. The clock or plant opens TODAY, the rack opens SERVER RACK, and the water cooler settles every done agent.
- **Header:** the bell opens the needs-you list, and the sort icon picks Priority or Grouped.
- **Spaces list:** as in Cozy Pixel (click, drag to reorder, right-click menu, `+` per machine, fold a machine).
- **Claude agents:** the panel follows the focused terminal while it runs Claude Code; focus elsewhere (a shell, a mod) and it keeps the last Claude terminal shown, else the first Claude agent of the shown space. Each subagent keeps the colour Claude Code gave it (catppuccin mocha). A bar lights its segments with the agent's todos or tasks done, and while the agent works its last lit segment blinks (700 ms). A working agent with none twinkles every segment like the office's busy server rack (each 0.2–1 opacity, 700–1300 ms staggered). Done is fully lit; failed and stopped stop where they were in red and yellow. The motion comes from the office: a working agent's ring spins (`pixel-spinner.svg`, 900 ms), a waiting agent's square flickers (480 ms) like the blocked light over a desk, the cursor after the tool call blinks (900 ms) like a monitor's, and for 8 s after an agent finishes three 3px confetti bits fall past its `✓`. Clocks tick once a second only while an agent works and the panel shows. Clicking the terminal line focuses that terminal. Notes instead of agents: `Focus a Claude Code terminal…`, `No agents yet.`, `Session ended.`, or that a remote Claude isn't shown.
- **skillshare:** as in Herdr + skillshare, without the `Update panel` button. The toggle and the panel's × run `layout.toggle` / `layout.hide {id: "skillshare-panel"}`, and the panel follows the shown space.

## Built from

- `layouts/pixel-studio.json`: Cozy Pixel's tree, with these changes:
  - The agents block uses `studio-office`.
  - The tab bar becomes the row `tabs-row` = [`tabs` (`pixel-tabs`, `{part: "tabs"}`), `claude-agents-toggle` (`claude-agents`, `{role: "toggle"}`), `skillshare-toggle` (`pixel-skillshare`, `{role: "toggle"}`), `tab-controls` (`pixel-tabs`, `{part: "controls", block: "tab-controls"}`)].
  - `work-body` gains the column `side-panels` (400px, 380–720, gap 8) as its last child, holding the column `claude-agents-panel` (`"hidden": true`, the `claude-agents` block) above the column `skillshare-panel` (the `skillshare` block, mod `pixel-skillshare`), each `{"weight": 1}` with `min` 160.
  - Root `"theme": "pixel-studio"`, `"preview": "layouts/pixel-studio.svg"`.
- `themes/pixel-studio.json`: Cozy Pixel's theme, unchanged.
- `mods/pixel-spaces`: Cozy Pixel's spaces list, unchanged. Its `fonts/` folder brings Departure Mono, which `studio-office` uses too.
- `mods/pixel-skillshare`: a `mod.clone` of the skillshare panel (0.34.2), with these changes:
  - Slower timers: the main poll (`POLL` in `main.js`) runs every 300 s instead of 20 s, and the Machines tab poll (`MACHINES_POLL`) every 300 s instead of 60 s.
  - The panel's self-update is gone: no release check and no `Update panel` button (it installs into `mods/skillshare`, not the clone). Updating skillshare itself on a machine (the Machines tab) still works.
  - The pixel look above: a `PIXEL` font constant, `tab()` gains `{pixel: true}` (uppercase Departure Mono, `accent` underline), the panel's root is on `chrome` (so the sync map's lane mask is `chrome` too) and `dot()` draws squares. Only the panel's own parts change; the dialogs keep the stock look.
  - It keeps the stock panel's `shared()` keys (recent sources, per-machine locks), so the two copies agree when you switch layouts.
- `mods/pixel-tabs`: a `mod.clone` of the shipped `tabs` (0.1.18) with one change: `props.part` `"tabs"` draws only the tabs and `"controls"` draws the `+` menu, Files/Changes and the window buttons, so the skillshare toggle can sit between the two. The controls copy measures its buttons and runs `layout.resize` on its own block (`props.block`) to fit; only the tabs copy remembers the Files/Changes panel per space.
- `mods/studio-office`: a `mod.clone` of Pixel HQ's `company-agents` (1.8.7), with these changes:
  - The "ENGINEERING FLOOR" plaque and the "Find staff" field are replaced by the pixel header above.
  - The hire and figures buttons are gone from the header. The `studio-office.hire` and `studio-office.needsYou` commands still work.
  - The Pixel HQ updater (`updater.js`, `version.json`, the update and changelog commands) is removed.
  - The startup setup calls that write into other tools' configs (`setupClaude`, `setupCodex`, `setupOpenCode`, `setupOpenCodeHp`, `setupAntigravity`, `setupHermes`) stay commented out, as in this machine's install.
- `mods/claude-agents`: Claude Code's subagents for the focused Claude terminal. The Claude Code mod `agents-panel` (claude-mods, 0.20261130.1 or later) writes one JSON snapshot per Herdr terminal (`HC_TERMINAL_ID`) to `$XDG_STATE_HOME/claude-agents-panel/<terminal>.json` (default `~/.local/state/…`): `{version: 1, terminal, sessionId, cwd, ended, runs, others}`, each run as that mod keeps it (`id`, `parentId`, `type`, `description`, `color`, `model`, `effort`, `status`, `startedAt`, `endedAt`, `toolUses`, `lastTool`, `steps`, `requests`, `contextTokens`, `outputTokens`). The panel `watchFolder`s that folder, picks the terminal (`focused()`, `agents()`), and removes the files of terminals `terminals()` no longer lists. `model.js` holds the pure formatting, ported from the Claude side's `agents.ts`. `pixel-spinner.svg` is a copy of `studio-office`'s. All motion is native (`.spin`, `.loop`); the 1 s timer redraws only while an agent works or finished under 10 s ago, and only while the panel shows. The toggle reads the working count from `shared("claude-agents.running")`.
- Shipped mods it uses: `workspace-chrome`, `pane`, `files`, `changes`, `workspace-status`.

## Watch out

- **Block ids** the mods rely on:
  - `sidebar`: rail folding in the office and spaces mods.
  - `panel` / `panel-body`: Files and Changes.
  - `skillshare-panel`: the toggle.
  - `claude-agents-panel`: the Claude agents toggle.
  - Keep both toggled columns inside `side-panels` with equal weights, so two open panels share the height and one fills it.
  - A column whose children are all hidden keeps its width, so the `claude-agents` toggle copy (always on screen) runs `layout.hide {id: "side-panels"}` once both panels are hidden and `layout.show` when either comes back, whichever control changed them (either toggle, skillshare's ×). It does this from a `cx.spawn` in `render`, never in `render` itself.
  - Keep the skillshare panel out of the `panel` stack: the tabs mod restores that stack per space.
- **Tab controls:** the shipped `tabs` always draws `+`, Files/Changes and the window buttons at its own right end, hence the `pixel-tabs` clone. Keep `props.block` equal to the controls block's `id`, or it can't size itself.
- **Updater removed:** never copy `updater.js` back into `studio-office`. It downloads Pixel HQ into `mods/company-*` and `layouts/pixel-hq.json`.
- **Vitals:** with the setup calls off, HP/SP bars and the paper pile appear only for agents something else already labels (`claude.context`, `agent.context`).
- **Boombox:** the office still shows it only while Pixel HQ's `company-music` plays. Without that mod it never appears.
- **Font:** Departure Mono loads at start. Restart Herdr once after installing, or the headers fall back to the default font.
- **Claude agents needs the Claude side:** without `agents-panel` 0.20261130.1+ in Claude Code, the panel only says `No agents yet.` With `mods/claude-agents` installed, that Claude mod stops opening its own in-terminal pane on spawn (`/agents-panel` still opens it). Only this computer's Claude sessions show: a remote one writes its file on its own machine. The toggle's badge counts only after the panel has shown once since Herdr started (a hidden block's mod starts when first shown).
- **skillshare is a clone:** `pixel-skillshare` never updates itself, and a `skillshare` installed for another layout (Herdr + skillshare) is left alone. To pick up a newer skillshare panel, clone it again (`mod.clone {name: "skillshare", as: "pixel-skillshare"}`) and redo the changes above.

## Done when

- `herdr-app check` passes for `mods/pixel-spaces`, `mods/studio-office`, `mods/pixel-skillshare` and `mods/claude-agents`.
- `herdr-app do layout.switch --name pixel-studio` shows the navy window with no `pixel-studio.error`, and the office header reads `▒▒ AGENTS`.
- No "ENGINEERING FLOOR" plaque or "Find staff" field shows, and no "Pixel HQ update available" toast comes from this layout.
- An agent in the shown space sits at a desk; starting a task makes it type, and `N BUSY` counts it.
- The skillshare panel's header reads `▒▒ SKILLSHARE` in the same type as `▒▒ AGENTS`, with no `Update panel` button. The skillshare toggle shows and hides the right panel. It sits right of the tabs and left of `+`; on Linux and Windows the window buttons stay at the tab row's right end.
- The Claude agents toggle shows and hides its panel. With the skillshare panel open too, the two stack in the right column at half height each; closing either gives the other the full height, and closing both gives the panes the full width. The panel's labels, counts and clocks are in the same type as `▒▒ AGENTS`. With a Claude Code session focused, a subagent it spawns gets a card and a bar within a second, its latest tool call updates, a working one shows the spinning pixel ring and a segmented bar, and its bar fills when it finishes.
