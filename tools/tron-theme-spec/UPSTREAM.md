# Vendored Tron theme spec tooling

This directory vendors the theme validator/packager used by the **Tron** repository so this capability pack can be validated and built standalone, without a sibling `Tron/` checkout or network access.

| File | Upstream path in `PersonAI-Official/Tron-Harness` |
| --- | --- |
| `scripts/theme_pack.py` | `tron-backend/crates/tron-harness-capability/skills/tron-theme-spec/scripts/theme_pack.py` |
| `references/tokens.json` | `tron-backend/crates/tron-harness-capability/skills/tron-theme-spec/references/tokens.json` |

- Synced from commit `76fb64d7` (`feat(chat): upgrade agent-ui to 1.0.0-preview.62 and sync workspace changes`), 2026-12-31.
- Upstream skill metadata version: `1.3.3`; theme package protocol version: `3`.
- Both files are copied unchanged and are covered by the repository's MITNA-1.0 license. `theme_pack.py` is Python standard-library only and needs Python 3.9+.

The validator confirms protocol fields, both palettes, per-variable syntax, CSS restrictions, in-pack resources, archive limits, and deterministic ZIP packaging. When Tron's theme format or `tokens.json` changes, re-sync these files from the upstream skill, then run `make lint && make test`.

The font and background resources are intentionally unused: Old School is a zero-network, CSS-only theme.