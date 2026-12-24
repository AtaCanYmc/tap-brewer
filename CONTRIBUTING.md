# Contributing to tap-brewer

Contributions to `tap-brewer` are welcome. Follow the workflow and standards below before opening a pull request.

## Development Setup

Clone the repository and run the local test suite:

```bash
git clone https://github.com/AtaCanYmc/tap-brewer.git
cd tap-brewer
make check
```

`make check` lints the scripts, templates, documentation, and plugin manifests, then runs the unit tests. Run `make help` to list the individual targets.

If `brew` is installed locally, `tests/test_tap_brewer.py` automatically runs `brew style` against rendered versions of all templates under `templates/`.

## Website

The website is plain HTML and CSS in `docs/`, with no build step. Preview it locally:

```bash
python3 -m http.server 8000 --directory docs
```

Then open `http://localhost:8000`. The formula samples in `docs/index.html` must match the rendered files in `templates/`. A unit test fails when they differ, so update both together.

GitHub Pages serves the site from the `/docs` folder on `main`.

## Branch Naming

Create a focused branch from `main` using one of these prefixes:

| Prefix | Purpose | Example |
| --- | --- | --- |
| `feat/` | New ecosystem template or workflow capability | `feat/rust-template` |
| `fix/` | Bug fix in scripts, templates, or skill rules | `fix/readme-pipe-escape` |
| `docs/` | Documentation or `SKILL.md` updates | `docs/clarify-poet-note` |
| `chore/` | CI, governance, or maintenance changes | `chore/update-ci-matrix` |

## Commit Convention

All commits must follow [Conventional Commits](https://www.conventionalcommits.org/):

```text
<type>(<scope>): <short imperative summary>
```

Common types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`.

## Pull Request Checklist

- Lint and tests pass via `make check`.
- Any changes to `templates/*.rb.tmpl` pass `ruby -c` and `brew style`.
- Scripts remain zero-dependency and executable (`chmod +x`).
- Documentation stays concise, grounded, and free of marketing fluff, emojis, or broken relative links.
- No unrelated files or temporary artifacts are included in the diff.

## Automatic Merging

The `auto-merge` job in `.github/workflows/ci.yml` squash-merges a pull request once all tests pass. It applies to:

- Pull requests opened by the repository owner. Open the pull request as a draft to hold it back.
- Minor and patch updates from Dependabot. Major updates are merged by hand.

Pull requests from forks and from `release-please` are always merged by hand.

The job needs a fine-grained personal access token for this repository, with read and write access to Contents, Pull requests, and Workflows. Save it as `AUTO_MERGE_TOKEN` in both the Actions and the Dependabot secrets. Without the token, the job leaves a notice and does not merge.
