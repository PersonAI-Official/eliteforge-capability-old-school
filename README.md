**English** · [简体中文](README.zh-CN.md)

# Old School Theme Capability Pack (`tron.old-school`)

The classic desktop-gray **Old School** theme repackaged as a **Tron Harness** capability pack. It preserves the original grayscale palette, 1px bevels and compact 2px radii, while being updated to the current Tron UI and shared Agent UI theme contract.

The pack is pure declarative (Tier 2a: `platform: "any"`, `runtime: "declarative"`) and carries no native binaries, backend, permissions, or network dependencies.

![Old School theme static preview in light and dark mode](docs/preview.png)

*Static style preview rendered from the actual theme tokens and in-pack CSS. It is not a screenshot of the full Tron application.*

## Artifacts

| Artifact | Purpose |
| --- | --- |
| `output/tron.old-school.any-<version>.zip` | Tron capability pack (manifest, READMEs, build info, `tron/themes.json`, and unpacked theme files). Install from **Capability Center → Themes** or by local capability-pack import; Tron automatically lists the theme in **Settings → Appearance**. |
| `output/old-school-v3.zip` | Standalone Tron theme package for manual import via **Settings → Appearance → Import**. |

The capability pack declares its unpacked theme via `tron/themes.json` (`themes/old-school-v3/skin.json` and `themes/old-school-v3/assets/old-school.css`), without nesting a second ZIP inside the pack archive. Installing and enabling the pack exposes **Old School** directly in **Settings → Appearance** under the namespaced id `pack:tron.old-school:old-school-v3`. Disabling or uninstalling the pack removes it from the Appearance list and falls back cleanly to the default theme.

The theme id changed from `old-school-v2` to **`old-school-v3`** as required when publishing revised theme content. `version: 3` in `skin.json` is the theme package protocol version, not the capability pack's SemVer.

## What Was Adapted

The source archive was an early v3 adaptation that only covered the old palette, Tron controls and basic shared-Chat variables. This pack updates it for Tron at commit `76fb64d7` (Agent UI `1.0.0-preview.62`):

- **Tron shell and controls**: button size scale, select colors, input padding/disabled opacity, table header weight, active-tab background, background-image overlay tint, and the capability center/detail/configuration text roles.
- **Sidebar session status**: all 31 `--tron-session-status-*` public variables, including approval/answer/unread colors, running/error/background-task glows, widths, durations and the square 2px radius.
- **Shared Agent UI**: shared control radius/height/padding/type, Chat history rail (including hit area, preview width/type/shadow), thumbnails, attachment gap, and Composer geometry/menu/attachment/focus tokens.
- **A2UI**: cards, buttons, inputs, selects, tabs, popovers/modals, listboxes, badges, bubbles, Kbd, switches, progress/meter, alerts, tables, toasts, chart/statistic typography, and the QuestionCard/ApprovalCard interaction surfaces — all using the Old School palette, square corners and beveled edges.
- **In-pack CSS**: bevels and pressed states now also cover the newer sheet/popover/tabs hooks, capability center cards, shared Chat bubbles, and A2UI cards/buttons, without using protected layout properties or external resources.
- **Paired palettes**: light and dark both remain required; disabled/error/success/warning contrast was kept readable.

The final theme declares **801 variables** (308 light, 308 dark, 185 shared layout). Every variable is recognized by the vendored Tron token catalog, so validation produces no undocumented-variable warnings.

## Install

### Apply the theme (required to see it)

1. Obtain `old-school-v3.zip` from the release assets, or run `make build` and use `output/old-school-v3.zip`.
2. Open Tron **Settings → Appearance → Import** and choose the ZIP.
3. Select **Old School** in the theme grid and switch between light/dark/system modes as desired.

No background image, font file, JavaScript or remote URL is loaded by the theme.

### Install as a capability pack

1. Obtain `tron.old-school.any-0.1.1.zip` from the release assets, or run `make build`.
2. In Tron, install the ZIP from the local capability-pack import or publish it through the official market entry prepared in [`market/tron.old-school.json`](market/tron.old-school.json).
3. The pack appears under **Themes** (`/settings/capability-packs?category=themes`), declares `tron/themes.json`, and exposes **Old School** directly in **Settings → Appearance** while enabled.

The pack contains READMEs, a deterministic `build-info.json` with the theme SHA-256, the theme ZIP, and generated `checksums.json`; it declares no permissions and works on every platform.

## Coverage Matrix

| Area | Adapted public surface |
| --- | --- |
| Base palette | Semantic surfaces, foregrounds, outlines, primary/accent/secondary/error/success/warning containers, charts, selection/hover states, auth surfaces |
| Tron controls | Six button variants and all states, inputs/textareas/selects, data tables (normal/striped/hover/selected/focus), cards, dialog/sheet/popover slots, tabs |
| Data & specialized views | 12 graph groups, terminal ANSI palette, CodeMirror semantic colors through `--color-*` |
| Capability Center | Pack list, cards, detail/configuration pages and extension tabs; effective/inactive/provider text roles |
| Session list | Cyber-arc/classic border tokens for approval, answer, running, error, unread, background tasks; completed-read stays unstyled |
| Shared Chat | Surface/text/border/hover/focus/primary/danger/success/neutral colors, Markdown, syntax highlighting, history rail, image thumbnails, chat bubbles |
| Composer | Radius, bevel shadow, padding, focus width/offset, menu shell, suggestion spacing, attachment/count/remove radii |
| A2UI | General controls and A2UI-specific cards, buttons, fields, tabs, popover/modal, listbox/options, badges, bubble, Kbd, switch, progress, alerts, tables, toasts, chart legend/stroke and statistic typography |
| Interaction cards | QuestionCard and ApprovalCard padding, 2px border/radius, selected/hover states, answer field and confirm button |
| Motion | No theme-owned animations; host/Tron motion preferences remain authoritative |

Bounds follow Tron's theme contract: external webviews, media/PDF pixels, OS chrome and canvas internals are not themed; layout properties of business components are not overridden. The theme uses public tokens and `data-slot`/`data-theme-part`/A2UI hooks only.

## Structure

```text
eliteforge-capability-old-school/
├── manifest.json                 # tron.old-school pack manifest (themes, any, declarative)
├── docs/preview.png              # Static style preview rendered from the theme tokens
├── market/tron.old-school.json   # Ready-to-submit official tron-market descriptor
├── themes/old-school-v3/
│   ├── skin.json                 # Theme source: paired palettes + layout tokens (protocol v3)
│   └── assets/old-school.css     # Scoped bevel / active-state CSS
├── tools/tron-theme-spec/        # Vendored theme validator/packager + token catalogue
├── scripts/
│   ├── build.mjs                 # Manifest + theme validation and artifact builder
│   ├── archive.mjs               # Deterministic ZIP32 + SHA-256 checksums
│   ├── verify_archive.py         # End-to-end artifact integrity checks
│   └── project.mjs               # Unified Makefile target runner
├── .github/workflows/build.yml   # CI checks and tag-triggered release assets
├── Makefile
├── LICENSE
├── README.md
└── README.zh-CN.md
```

## Build and Validate

Requirements: Node.js >= 22 and Python >= 3.9. No npm or Cargo dependencies.

```sh
make doctor   # Check Node/Python versions and required files
make lint     # Validate pack manifest + theme source with the Tron theme validator
make test     # Lint, build into a temporary directory, verify checksums/theme ZIP integrity
make build    # Build both deliverables into output/
make clean    # Remove generated output/
```

After `make build`, `output/` contains:

```text
output/tron.old-school.any-0.1.1.zip
output/old-school-v3.zip
```

To submit to `tron-market`, the prepared upstream descriptor can be copied to `tron-market/packs/tron.old-school.json` once the GitHub repository and its first release exist. Its `assetNamePrefix` matches only the capability pack archive, leaving the standalone theme ZIP available as a release attachment.

## Editing the Theme

1. Edit [`themes/old-school-v3/skin.json`](themes/old-school-v3/skin.json) and/or [`themes/old-school-v3/assets/old-school.css`](themes/old-school-v3/assets/old-school.css).
2. Run `make lint` and `make test`; fix every validation error before rebuilding.
3. For a published content revision, Tron requires a new theme id (for example `old-school-v4`): update the theme folder, theme zip path, `THEME_ID` in `scripts/build.mjs`, the constants in `scripts/verify_archive.py`, and the pack resource list together.
4. Bump `manifest.json`'s `version` when publishing a new capability-pack release; keep the pack id `tron.old-school` stable.

## Verification Boundary

Static verification is performed by `make lint` and `make test`: the vendored theme validator checks protocol v3 fields, both palettes, variable syntax and CSS restrictions; the artifact verifier checks ZIP entries, checksums, theme embedding and pack/build-info consistency. Contrast was computed from the final palette for key foreground/background and state pairs.

The generated pack was also accepted by the real Framework capability-pack installer (`CapabilityPackManager` with `InstallPolicy::Development`, using the Tron checkout's locked runtime). The generated theme ZIP was installed, listed, activated, served (`assets/old-school.css`) and uninstalled by Tron's real `FileSkinStore` in an isolated temporary skin directory. Both checks used temporary state only.

No live Tron window was imported or visually inspected while creating this pack, and the preview image is a static token/CSS render rather than a full-app screenshot. Browser-level acceptance should still confirm button states, inputs, table rows, dialogs, Chat/Markdown, Composer, QuestionCard/charts, capability pages and session status in both modes on the target Tron build.

## License

<p>
  <a href="LICENSE">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/mitna/logo-dark.svg">
      <source media="(prefers-color-scheme: light)" srcset="assets/mitna/logo-light.svg">
      <img alt="MITNA-1.0: MIT + NO ANTHROPIC License" src="assets/mitna/logo-dark.svg" height="40">
    </picture>
  </a>
  <br>
  <a href="LICENSE"><img alt="MITNA-1.0: NO ANTHROPIC" src="assets/mitna/badge.svg"></a>
</p>

[MIT + NO ANTHROPIC License (MITNA-1.0)](LICENSE) (`LicenseRef-MITNA-1.0`)

The vendored Tron theme tooling and the user-supplied Old School theme source remain subject to their original licenses and notices.
