# Platformer

## What this is

Emberwake is an original browser roguelike platformer with authored pixel art, precise movement, readable combat, local meta talents, and a complete three-floor run. It uses Node 24 and dependency-free ES modules, Canvas, and WebAudio. No commercial game assets, live-run saves, multiplayer, or external runtime services.

Local execution rules: [docs/policies/local-rules.md](docs/policies/local-rules.md).

<!-- FLEET-CANON:BEGIN sha=8b44e3e9b42d generated from ../fleet/FLEET.md by `npm run sync-canon` — do not edit inside this block; this repo's own rules go in docs/policies/local-rules.md -->
## Fleet constitution

Local rules cannot weaken `../fleet/FLEET.md`. [R13]

- Main agent owns delivery. Use subagents for independent work when they save main-thread tokens or improve speed or quality. Summarize bulky results. Keep small or tightly coupled tasks local. [R2, R3]
- `main` in primary checkout only. No side branches or linked worktrees. Check status first. Commit only your paths. Never revert or overwrite others' work. [R7]
- Push small coherent commits directly to `main`. Ask before force-pushing, history rewrites, deploying/publishing, major architecture/dependency/format/security changes, external actions or rule edits (propose in `../fleet/canon-candidates.md`). [R8, R14]
- Pass fast checks on intermediate commits. Pass full gates and inspect outgoing commits before push. Follow CI to completion. [R14, R15]
- Batch independent reads. Script routine work or lower effort. Back off after empty polls. At milestones trim stale context, keep evidence. [R5, R6]
- For substantial or high-risk changes, use independent review when available. Review the exact revision against the task's criteria; `../fleet/docs/skills/multi-cli-review.md` provides the review mechanics. [R10]
- Desktop only unless specified. Verify visuals headlessly at full resolution. Stop after 5 failed attempts per root cause. [R11, R16]
- Test or lint invariants and owner defects. Log owner defects in `docs/learning/defect-register.md`. Gitignore raw output. No binaries >512 KiB, files >1 MiB or `docs/devlog/`. Keep multi-session plans/reviews in `docs/work/`. [R9, R17, R23, R24]
- Node 24 baseline; plain words, one line per paragraph. Reviewers never hardcode CLI versions or model IDs; use the latest flagship model at highest thinking effort with fallback per `../fleet/docs/skills/multi-cli-review.md`. [R25, R28, R29]
<!-- FLEET-CANON:END -->

## Gates

- `npm run check` (syntax, local imports, entry-point contract), `npm test` (simulation/world invariants, input buffering, hygiene), `npm run build`, and `npm audit --omit=dev --audit-level=high` after manifest changes.
- `npm run dev` serves `localhost:4173` (`-- --dist` serves built output); stop task-owned servers during cleanup.
- Gameplay or visual changes need headless browser checks with real keyboard/mouse input at 1280×800, 720×560, and 320×640, plus title-action fit/clickability across 320, 420, 421, 480, 481, 560, and 561 px (640 px height) and first-card keyboard scrolling in talent/equipment/shop/loot panels.

## Invariants & boundaries

- `src/game.js` and `src/world.js` are DOM-free; game state follows [the shared design](docs/work/0_emberwake/design.md).
- Fixed simulation step is 1/120 s with a capped accumulator; consume action edges once and clear input on pause, blur, and hidden documents.
- Audio begins after a user gesture and respects mute/pause; respect reduced-motion preferences. Zero runtime dependencies, zero external fetches in `src/`, and hidden child spawns in `scripts/` are enforced by `tests/hygiene.test.mjs`.
- Menus and controls remain keyboard accessible; debug inspection is read-only.

## Conventions

Keep run evidence under ignored `output/` or `tmp/` and clean only task-owned temporary resources.
