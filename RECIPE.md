# Pixel Studio

Cozy Pixel's simple window with Pixel HQ's animated office in the sidebar and the skillshare panel on the right.
The spaces list is Cozy Pixel's pixel-font list grouped by machine. Under it, the shown space's agents sit at desks in a living night office: pets type, wave, cheer and nap.
The right side shows which skills, agents, MCP servers, plugins, hooks and extras need a sync.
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
  - A 42px tab row: the tabs (`pixel-tabs`), the skillshare toggle (96px), then the controls: the `+` menu, the Files/Changes buttons when enabled, and the window buttons (Linux and Windows only). The controls block sizes itself to fit (123px with `+` and the three window buttons).
  - Panes as cards: radius 10, gap 8, a 1px `border` with an `accent` focus border, and the shipped `pane` header (30px).
  - Files/Changes panel (368px, hidden until opened from the tab bar).
  - The skillshare panel (400px, 380–720).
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
- **skillshare:** as in Herdr + skillshare. The toggle and the panel's × run `layout.toggle` / `layout.hide {id: "skillshare-panel"}`, and the panel follows the shown space.

## Built from

- `layouts/pixel-studio.json`: Cozy Pixel's tree, with these changes:
  - The agents block uses `studio-office`.
  - The tab bar becomes the row `tabs-row` = [`tabs` (`pixel-tabs`, `{part: "tabs"}`), `skillshare-toggle` (`skillshare`, `{role: "toggle"}`), `tab-controls` (`pixel-tabs`, `{part: "controls", block: "tab-controls"}`)].
  - `work-body` gains the column `skillshare-panel` holding the `skillshare` block.
  - Root `"theme": "pixel-studio"`, `"preview": "layouts/pixel-studio.svg"`.
- `themes/pixel-studio.json`: Cozy Pixel's theme, unchanged.
- `mods/pixel-spaces`: Cozy Pixel's spaces list, unchanged. Its `fonts/` folder brings Departure Mono, which `studio-office` uses too.
- `mods/skillshare`: the skillshare panel (0.34.2) with slower timers: the main poll (`POLL` in `main.js`) runs every 300 s instead of 20 s, the Machines tab poll (`MACHINES_POLL`) every 300 s instead of 60 s, and the release check (`RELEASE_EVERY`) once a day instead of hourly. Updating the panel replaces its files and brings back the shipped intervals.
- `mods/pixel-tabs`: a `mod.clone` of the shipped `tabs` (0.1.18) with one change: `props.part` `"tabs"` draws only the tabs and `"controls"` draws the `+` menu, Files/Changes and the window buttons, so the skillshare toggle can sit between the two. The controls copy measures its buttons and runs `layout.resize` on its own block (`props.block`) to fit; only the tabs copy remembers the Files/Changes panel per space.
- `mods/studio-office`: a `mod.clone` of Pixel HQ's `company-agents` (1.8.7), with these changes:
  - The "ENGINEERING FLOOR" plaque and the "Find staff" field are replaced by the pixel header above.
  - The hire and figures buttons are gone from the header. The `studio-office.hire` and `studio-office.needsYou` commands still work.
  - The Pixel HQ updater (`updater.js`, `version.json`, the update and changelog commands) is removed.
  - The startup setup calls that write into other tools' configs (`setupClaude`, `setupCodex`, `setupOpenCode`, `setupOpenCodeHp`, `setupAntigravity`, `setupHermes`) stay commented out, as in this machine's install.
- Shipped mods it uses: `workspace-chrome`, `pane`, `files`, `changes`, `workspace-status`.

## Watch out

- **Block ids** the mods rely on:
  - `sidebar`: rail folding in the office and spaces mods.
  - `panel` / `panel-body`: Files and Changes.
  - `skillshare-panel`: the toggle.
  - Keep the skillshare panel out of the `panel` stack: the tabs mod restores that stack per space.
- **Tab controls:** the shipped `tabs` always draws `+`, Files/Changes and the window buttons at its own right end, hence the `pixel-tabs` clone. Keep `props.block` equal to the controls block's `id`, or it can't size itself.
- **Updater removed:** never copy `updater.js` back into `studio-office`. It downloads Pixel HQ into `mods/company-*` and `layouts/pixel-hq.json`.
- **Vitals:** with the setup calls off, HP/SP bars and the paper pile appear only for agents something else already labels (`claude.context`, `agent.context`).
- **Boombox:** the office still shows it only while Pixel HQ's `company-music` plays. Without that mod it never appears.
- **Font:** Departure Mono loads at start. Restart Herdr once after installing, or the headers fall back to the default font.
- **Installing elsewhere:** if `skillshare` is already installed, keep that copy (and update it with `skillshare plugin update` if Skillshare manages it) rather than overwriting it.

## Done when

- `herdr-app check` passes for `mods/pixel-spaces`, `mods/studio-office` and `mods/skillshare`.
- `herdr-app do layout.switch --name pixel-studio` shows the navy window with no `pixel-studio.error`, and the office header reads `▒▒ AGENTS`.
- No "ENGINEERING FLOOR" plaque or "Find staff" field shows, and no "Pixel HQ update available" toast comes from this layout.
- An agent in the shown space sits at a desk; starting a task makes it type, and `N BUSY` counts it.
- The skillshare toggle shows and hides the right panel. It sits right of the tabs and left of `+`; on Linux and Windows the window buttons stay at the tab row's right end.
