# Roadmap

`v0.1.0` and `v0.2.0` list completed work. Later versions are planned, and their scope may change. See the [changelog](CHANGELOG.md) for release details.

## v0.1.0 (Initial Release)

- Core 5-step Homebrew publishing workflow in `SKILL.md`.
- Deterministic GitHub release fetcher and SHA256 calculator in `scripts/fetch_release_info.sh`.
- Zero-dependency tap `README.md` table updater in `scripts/refactor_tap_readme.py`.
- `brew style` verified formula templates for Python, Go, Node.js, and Shell.
- Automated `unittest` suite and GitHub Actions CI.

## v0.2.0 (Multi-Agent Plugins)

- Plugin manifests for Claude Code, Google Antigravity, Gemini CLI, Cursor, and Codex.
- Installation through `npx skills`.
- Reference documentation for scripts, templates, workflow, and plugin packaging.

## v0.3.0 (Ecosystem Expansion)

- Dedicated `templates/rust.rb.tmpl` template using `std_cargo_args` with CI `brew style` coverage.
- Support for multi-binary formulas and shell completion installation stanzas (`generate_completions_from_executable`).
- Optional `--check` mode in `scripts/refactor_tap_readme.py` to detect unsorted or out-of-sync tap tables.

## v0.4.0 (Release Automation Helpers)

- Support for Homebrew Cask templates for macOS `.dmg` and `.zip` release assets.
- Optional support for pre-release tags and multi-architecture binary tarballs (`on_macos` / `on_linux`, `on_arm` / `on_intel`).
