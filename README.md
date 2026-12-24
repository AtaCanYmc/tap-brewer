<p align="center">
  <a href="https://atacanymc.com.tr/tap-brewer/"><img src="docs/assets/social.png" alt="tap-brewer: put your project on tap" width="820" /></a>
</p>

<p align="center">
  <a href="https://atacanymc.com.tr/tap-brewer/">Website</a> |
  <a href="docs/getting-started.md">Getting started</a> |
  <a href="docs/README.md">Documentation</a> |
  <a href="docs/troubleshooting.md">Troubleshooting</a> |
  <a href="CHANGELOG.md">Changelog</a>
</p>

# tap-brewer

[![CI](https://github.com/AtaCanYmc/tap-brewer/actions/workflows/ci.yml/badge.svg)](https://github.com/AtaCanYmc/tap-brewer/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/AtaCanYmc/tap-brewer?sort=semver)](https://github.com/AtaCanYmc/tap-brewer/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

`tap-brewer` is a skill for AI coding agents. Ask from inside a project and the agent writes its Homebrew formula, updates the README of your personal tap (`homebrew-*`), and shows you the diff before anything is pushed.

It runs in Claude Code, Google Antigravity, Gemini CLI, Cursor, and Codex.

## Table of Contents

- [Quick Start](#quick-start)
- [What You Get](#what-you-get)
- [How It Works](#how-it-works)
- [Safety Rules](#safety-rules)
- [Installation](#installation)
- [Supported Ecosystems](#supported-ecosystems)
- [Requirements](#requirements)
- [Using the Scripts Directly](#using-the-scripts-directly)
- [Documentation](#documentation)
- [Repository Layout](#repository-layout)
- [Contributing](#contributing)
- [License](#license)

## Quick Start

You need a GitHub project with a published release, and a GitHub repository named `homebrew-<something>` to act as your tap. [Getting started](docs/getting-started.md) covers creating both.

1. Install the skill and sign in to GitHub:

   ```bash
   npx skills add AtaCanYmc/tap-brewer
   gh auth login
   ```

2. Open your agent inside the project and ask:

   ```text
   Publish this project to my Homebrew tap using tap-brewer.
   ```

3. Review the formula and README diff, then confirm a push to `main` or a pull request.

To choose the tap, release, and delivery method yourself, name them:

```text
Use tap-brewer to update my formula in alice/homebrew-tap for tag v1.4.0 and open a PR.
```

## What You Get

For a shell project called `sample-tool`, the agent writes `Formula/sample-tool.rb` in your tap:

```ruby
class SampleTool < Formula
  desc "Inspect local build caches"
  homepage "https://github.com/alice/sample-tool"
  url "https://github.com/alice/sample-tool/archive/refs/tags/v1.0.0.tar.gz"
  sha256 "<digest computed from the downloaded tarball>"
  license "MIT"

  def install
    bin.install "sample-tool.sh" => "sample-tool"
  end

  test do
    assert_match version.to_s, shell_output("#{bin}/sample-tool --version")
  end
end
```

It also adds a row to the tap's `README.md`, sorted by formula name:

| Formula | Description | Install | Source |
| --- | --- | --- | --- |
| `sample-tool` | Inspect local build caches | `brew install alice/tap/sample-tool` | [alice/sample-tool](https://github.com/alice/sample-tool) |

For a working tap, see [AtaCanYmc/homebrew-tap](https://github.com/AtaCanYmc/homebrew-tap).

## How It Works

```mermaid
flowchart TD
    A["Check gh auth and find your tap"] --> B["Clone or pull the tap into /tmp/tap-brewer-work"]
    B --> C["Read the project manifest, fetch the release and its SHA256"]
    C --> D{"GitHub release exists?"}
    D -->|"No (exit 2)"| E["Stop and ask whether to create one"]
    D -->|"Yes"| F["Render Formula/name.rb from a template"]
    F --> G["Update the tap README"]
    G --> H["Run brew style and show the diff"]
    H --> I{"You confirm?"}
    I -->|"Yes"| J["Commit, then push or open a PR"]
    I -->|"No"| K["Nothing is committed"]
```

Each step is described in the [publishing workflow](docs/workflow.md).

## Safety Rules

[`SKILL.md`](SKILL.md) gives the agent four hard constraints:

- **Your project stays untouched.** Tap changes happen in `/tmp/tap-brewer-work`, never in your working directory.
- **Checksums are computed, not guessed.** A script downloads the release tarball and hashes it.
- **You approve every commit.** The agent shows the diff and waits for your confirmation.
- **No force-pushes.** `--force` and `--force-with-lease` are both prohibited.

These are instructions to an AI agent, not a sandbox. Your agent's own permission settings still apply.

## Installation

| Agent | Command |
| --- | --- |
| Any agent supported by the Skills CLI | `npx skills add AtaCanYmc/tap-brewer` (add `-g` to install globally) |
| Claude Code | `claude plugin marketplace add AtaCanYmc/tap-brewer`, then `claude plugin install tap-brewer@tap-brewer` |
| Gemini CLI | `gemini extensions install https://github.com/AtaCanYmc/tap-brewer` |
| Google Antigravity | `git clone https://github.com/AtaCanYmc/tap-brewer.git ~/.gemini/config/plugins/tap-brewer` |
| Codex | `git clone https://github.com/AtaCanYmc/tap-brewer.git ~/.codex/skills/tap-brewer` |
| Cursor | `git clone https://github.com/AtaCanYmc/tap-brewer.git ~/.cursor/skills/tap-brewer` |

The Claude Code plugin also adds a slash command, `/tap-brewer:tap-brew`.

From a local clone, `make install-all` links the skill into every supported agent directory, and `make uninstall` removes the links. See [plugin packaging](docs/plugins.md) for the manifests behind each option.

## Supported Ecosystems

| Ecosystem | Detected By | Formula Strategy | Template |
| --- | --- | --- | --- |
| Python | `pyproject.toml` | `virtualenv_install_with_resources` | [`python.rb.tmpl`](templates/python.rb.tmpl) |
| Go | `go.mod` | `go build` with `std_go_args` | [`go.rb.tmpl`](templates/go.rb.tmpl) |
| Node.js | `package.json` | `npm install` with `std_npm_args` | [`node.rb.tmpl`](templates/node.rb.tmpl) |
| Shell | Standalone executable script | `bin.install` | [`shell.rb.tmpl`](templates/shell.rb.tmpl) |
| Rust | `Cargo.toml` | `cargo install` with `std_cargo_args` | Rules in [`SKILL.md`](SKILL.md) |

## Requirements

| Tool | Required | Purpose |
| --- | --- | --- |
| `gh` | Yes | Tap discovery, cloning, release lookup, and pull requests |
| `git` | Yes | Managing the tap working copy |
| `curl` | Yes | Downloading release tarballs |
| `shasum` or `sha256sum` | Yes | Computing SHA256 checksums |
| `python3` (3.9+) | Yes | Updating the tap README, standard library only |
| `brew` | Optional | Running `brew style` and `brew audit` |
| [`well-document`](https://github.com/AtaCanYmc/well-document) skill | Optional | Polishing the tap's documentation after an update |

## Using the Scripts Directly

Both helpers work without an agent:

```bash
# Print the latest release tag, tarball URL, and SHA256 as JSON
./scripts/fetch_release_info.sh --repo owner/project

# Preview a new formula row in a tap README without writing the file
python3 ./scripts/refactor_tap_readme.py \
  --readme /path/to/homebrew-tap/README.md \
  --formula my-cli \
  --description "Inspect local build caches" \
  --tap owner/tap \
  --source https://github.com/owner/my-cli \
  --dry-run
```

Flags, exit codes, and the JSON schema are in the [scripts reference](docs/scripts.md).

## Documentation

| Guide | Read It To |
| --- | --- |
| [Getting started](docs/getting-started.md) | Create a tap and publish a first formula |
| [Publishing workflow](docs/workflow.md) | See what happens in each step |
| [Formula templates](docs/templates.md) | Look up placeholders and ecosystem notes |
| [Helper scripts](docs/scripts.md) | Call the scripts from your own tooling |
| [Plugin packaging](docs/plugins.md) | Understand the manifests and symlinks |
| [Troubleshooting](docs/troubleshooting.md) | Fix a failed run |

## Repository Layout

```text
tap-brewer/
├── SKILL.md          Agent instructions, the source of truth
├── scripts/          Release fetcher and tap README updater
├── templates/        Formula templates
├── commands/         Claude Code slash command
├── skills/           Symlinks that expose the skill to plugin loaders
├── docs/             Guides, plus the website (index.html and assets/)
├── tests/            unittest suite
├── assets/           Logo
└── Makefile          Lint, test, and install targets
```

Plugin manifests sit at the root (`plugin.json`, `gemini-extension.json`) and in `.claude-plugin/`, `.cursor-plugin/`, and `.codex-plugin/`.

## Contributing

Run the lint and test suite before opening a pull request:

```bash
make check
```

[CONTRIBUTING.md](CONTRIBUTING.md) covers branch names, commit format, and previewing the website. Planned work is in the [roadmap](ROADMAP.md). Report vulnerabilities privately, as described in the [security policy](SECURITY.md).

## License

MIT. See [LICENSE](LICENSE).
