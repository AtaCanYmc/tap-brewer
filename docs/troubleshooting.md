[← Back to Docs Index](README.md)

# Troubleshooting

## Table of Contents

- [Script Errors](#script-errors)
- [Tap Problems](#tap-problems)
- [Formula Problems](#formula-problems)
- [Common Questions](#common-questions)

## Script Errors

These messages come from `scripts/fetch_release_info.sh`.

| Message | Cause | Fix |
| --- | --- | --- |
| `gh CLI is not installed` | `gh` is not on `PATH` | Install it from [cli.github.com](https://cli.github.com/) |
| `gh CLI is not authenticated` | No active GitHub login | Run `gh auth login` |
| `could not determine GitHub repository from CWD` | The directory has no GitHub remote | Pass `--repo OWNER/REPO` |
| `no GitHub releases found` (exit `2`) | The project has no published release. Tags, drafts, and prereleases do not count | Run `gh release create <tag>` |
| `release '<tag>' not found` (exit `2`) | The tag has no GitHub release attached | Create the release, or check the spelling, including any `v` prefix |
| `failed to download tarball` | The archive URL is not publicly readable, or the network failed | Confirm that the repository is public, then retry |
| `working tree has uncommitted changes` | Warning only | Commit, push, and create a new release if the formula should include those changes |

## Tap Problems

### No tap is found

The agent looks for repositories on your account named `homebrew-*`, within the first 100 that `gh repo list` returns. If the tap belongs to an organization, name it in the request:

```text
Use tap-brewer to publish this project to acme/homebrew-tools.
```

### The working copy is dirty

A previous run may have left changes in `/tmp/tap-brewer-work/<tap>`. The agent stops instead of overwriting them. Inspect the directory first:

```bash
git -C /tmp/tap-brewer-work/homebrew-tap status
```

If you do not need the changes, `make clean` in a `tap-brewer` clone deletes all of `/tmp/tap-brewer-work`.

### A second formula table appears in the README

The updater only recognizes a table that has at least four columns, has `Formula` as the first, and also has columns named `Description` and `Install`. When no table matches, it appends a new section.

Either rename your columns to `Formula`, `Description`, `Install`, and `Source`, or ask the agent to edit your custom table by hand. Use `--dry-run` to preview the result.

## Formula Problems

### `brew test` fails on the version

The templates expect `<binary> --version` to print the release version. If your tool uses another command, ask the agent to change the `test do` block to one it supports.

Go projects often set the version at build time. The Go template passes only `-s -w`, so add your own flag to `ldflags`:

```ruby
system "go", "build", *std_go_args(ldflags: "-s -w -X main.version=#{version}"), "."
```

### A Python package fails with `ModuleNotFoundError`

The formula is missing `resource` blocks for its PyPI dependencies. See the Python entry in [Ecosystem Notes](templates.md#ecosystem-notes).

### A Go build finds no `main` package

`main.go` is not at the repository root. Set the build path to its directory, such as `./cmd/sample-tool`.

### `brew audit` rejects the description

Keep `desc` under 80 characters, without a trailing period, and do not start it with the formula name, `A`, `An`, or `The`. The other rules are in [Homebrew Strict Audit Rules](workflow.md#homebrew-strict-audit-rules).

### SHA256 mismatch during `brew install`

The tag was moved after the formula was published. Ask the agent to update the formula so that the checksum is computed again. Avoid moving published tags, because every existing formula for that tag stops installing.

## Common Questions

### Can it publish a private project?

No. The formula points at a public GitHub archive URL, and the script downloads it without credentials.

### Can it submit to homebrew-core?

No. It targets personal and organization taps. [Homebrew's documentation](https://docs.brew.sh/Adding-Software-to-Homebrew) explains how to submit to homebrew-core.

### Does it support casks or prebuilt binaries?

Not yet. Both are on the [roadmap](../ROADMAP.md).

### Can it publish a prerelease?

Only by request. The latest-release lookup skips prereleases, but naming the tag works if a GitHub release exists for it.

Still stuck? [Open an issue](https://github.com/AtaCanYmc/tap-brewer/issues/new/choose) with the command output and your `gh`, `python3`, and `brew` versions.
