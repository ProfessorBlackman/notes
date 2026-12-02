# GHIcons — Contribution Readiness Checklist

A step-by-step checklist to get the repo fully ready for open contributions.

---

## 1. Branch Setup

- [x] Create a `dev` branch from `master`
- [x] Set `dev` as the **default branch** (Settings → Branches → Default branch)
- [ ] Add a branch protection rule on `main`/`master`:
    - [x] Require pull request before merging
    - [x] Require at least 1 approving review
    - [ ] Require status checks to pass before merging (add the SVG validation workflow once it's run at least once)
    - [x] Disable direct pushes to `main`
- [x] Add a branch protection rule on `dev`:
    - [x] Require pull request before merging
    - [x] Require the SVG validation check to pass (for PRs touching `svg/`)

---

## 2. GitHub Actions Workflows

- [x] Add `dev-release.yml` to `.github/workflows/`
- [x] Add `svg-validation.yml` to `.github/workflows/`
- [x] Push both to `dev` and verify they appear under the **Actions** tab
- [x] Trigger a test push to `dev` and confirm the dev release workflow runs and produces a pre-release
- [x] Open a test PR with an SVG to confirm the validation workflow runs and reports results correctly

---

## 3. Issue Templates

- [x] Add `.github/ISSUE_TEMPLATE/icon_request.md`
- [x] Add `.github/ISSUE_TEMPLATE/icon_submission_non_svg.md`
- [x] Add `.github/ISSUE_TEMPLATE/bug_report.md`
- [x] Verify templates appear correctly when clicking **New Issue**

---

## 4. Pull Request Templates

- [x] Add `.github/pull_request_template.md` (default template)
- [x] Add `.github/PULL_REQUEST_TEMPLATE/icon_submission.md`
- [x] Add `.github/PULL_REQUEST_TEMPLATE/bug_fix.md`
- [x] Add `.github/PULL_REQUEST_TEMPLATE/maintenance.md`
- [x] Open a test PR and confirm the default template loads automatically

---

## 5. Documentation

- [x] Add `CONTRIBUTING.md` to the root of the repo
- [x] Update `README.md` to include:
    - [x] A "Contributing" section linking to `CONTRIBUTING.md`
    - [x] A link to GitHub Discussions
    - [x] Badges (build status, npm version, license) at the top
- [x] Add or update `DEVELOPMENT.md` with local setup instructions for code contributors

---

## 6. Labels

Create the following labels in **Issues → Labels**:

- [x] `icon-request` — purple or gold
- [x] `icon-submission` — green
- [x] `needs-conversion` — yellow
- [x] `needs-review` — orange
- [x] `bug` — red (likely exists already)
- [x] `good first issue` — light blue (marks beginner-friendly tasks)
- [x] `maintenance` — grey

---

## 7. GitHub Discussions

- [x] Enable Discussions (Settings → Features → Discussions)
- [x] Delete or rename default categories to match:
    - [x] 📣 Announcements
    - [x] 💬 General
    - [x] 💡 Icon Ideas
    - [x] 🙏 Q&A
    - [x] 🌍 Show & Tell
    - [x] 🗳️ Polls
- [x] Post the welcome message in **Announcements**
- [x] Pin the welcome post

---

## 8. Repository Settings

- [x] Add a clear repo **description** (e.g. "A React icon library containing Ghanaian symbols")
- [x] Add **topics/tags** to improve discoverability: `react`, `icons`, `ghana`, `adinkra`, `svg`, `typescript`, `icon-library`, `african`
- [x] Set the **website** field to `https://ghicons.methuselah.site`
- [x] Enable **Issues** (should be on already)
- [x] Enable **Discussions** (covered above)
- [ ] Set up a `CODEOWNERS` file if you want review requests routed automatically

---

## 9. First Issues to Seed the Backlog

Before announcing, create a few open issues so contributors have something to pick up immediately:

- [ ] Create 3–5 **icon request** issues for symbols not yet in the library
- [x] Label at least 2 issues as `good first issue`
- [ ] Create 1 meta issue: "Icon conversion volunteers needed" explaining the non-SVG workflow

---

## 10. npm Package

- [x] Create a separate workflow (`npm-release.yml`) that triggers on push to `main` and publishes to npm
- [x] Add `NPM_TOKEN` to repo secrets (Settings → Secrets and variables → Actions)
- [x] Confirm `.npmignore` excludes dev files (`.storybook`, `src`, `custom_scripts`, etc.)
- [x] Do a dry run: `pnpm publish --dry-run` locally to check what gets published

---

## 11. Final Checks Before Announcing

- [ ] Clone the repo fresh and follow the `CONTRIBUTING.md` as if you were a new contributor — fix anything confusing
- [x] Install the npm package in a fresh React project and verify icons render correctly
- [x] Check the project website is live and loads properly
- [ ] Share the Discussions link in your next community post so people know where to go

---

_Once all boxes are checked, the repo is open for business. 🇬🇭_