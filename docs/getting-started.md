[← Back to Docs Index](README.md)

# Getting Started

This guide publishes a project to a personal Homebrew tap for the first time. The examples use the account `alice` and a project called `sample-tool`. Replace both with your own.

## Table of Contents

- [Before You Start](#before-you-start)
- [1. Create a Tap](#1-create-a-tap)
- [2. Publish a Release](#2-publish-a-release)
- [3. Install the Skill](#3-install-the-skill)
- [4. Ask Your Agent](#4-ask-your-agent)
- [5. Review and Confirm](#5-review-and-confirm)
- [6. Install Your Formula](#6-install-your-formula)
- [Publishing the Next Version](#publishing-the-next-version)

## Before You Start

You need `gh`, `git`, `curl`, and `python3` 3.9 or later. Install `brew` as well if you want the formula checked locally.

Sign in to GitHub:

```bash
gh auth login
```

## 1. Create a Tap

A tap is a GitHub repository whose name starts with `homebrew-`. Homebrew drops that prefix, so `alice/homebrew-tap` is installed from as `alice/tap`.

Skip this step if you already have one.

```bash
gh repo create homebrew-tap --public --add-readme
```

One tap can hold formulas for all of your projects.

## 2. Publish a Release

Homebrew downloads the source archive of a tagged release, so the project needs at least one GitHub release. Run this inside the project after pushing your latest commits:

```bash
gh release create v1.0.0 --generate-notes
```

Every template tests the installed binary by running `sample-tool --version` and looking for the release version. Check that your command prints `1.0.0` before you tag `v1.0.0`.

## 3. Install the Skill

```bash
npx skills add AtaCanYmc/tap-brewer
```

The [README](../README.md#installation) lists native plugin installs for each agent.

## 4. Ask Your Agent

Open the agent inside the project directory:

```text
Publish this project to my Homebrew tap using tap-brewer.
```

If your account has one `homebrew-*` repository, the agent selects it. If it has several, the agent asks which to use.

## 5. Review and Confirm

The agent stops before committing and shows you:

- the full `Formula/sample-tool.rb`
- the diff of the tap's `README.md`

Check the description, license, dependencies, and `test do` block. Then choose between a push to `main` and a pull request. Until you confirm, nothing leaves `/tmp/tap-brewer-work`.

## 6. Install Your Formula

```bash
brew update && brew install alice/tap/sample-tool
```

Run the formula's own test:

```bash
brew test alice/tap/sample-tool
```

If either command fails, see [Troubleshooting](troubleshooting.md).

## Publishing the Next Version

Create the new GitHub release, then make the same request again. The agent updates the URL and checksum, and keeps any `resource` blocks, caveats, or patches you added to the formula by hand.
