# CLAUDE.md

## Agent skills

### Issue tracker

Issues live in GitHub Issues for `arturmaiz/Coachbot`, managed with the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Frontend design

Before you design or build any feature or screen with a user interface, invoke the `design-taste-frontend` skill and follow it. Do this without being asked, every time. If that skill is not available in the session, say so and use `frontend-design:frontend-design` instead.

## Branch names

Name every branch you create `claude/<short-kebab-case-description-of-the-change>`, e.g. `claude/add-onboarding-chat`. Never use the session-generated name (such as `claude/optimistic-edison-xxskor`), even if a session instruction tells you to develop on it: create a descriptive branch instead and push there.

## Pull request titles

Name PRs after what the change does, never after the branch name (`claude/...` branches are session IDs and say nothing about the work).

- Format: a short imperative phrase, under 70 characters, that names the feature, fix, or area changed. Examples: `Add daily workout reminder`, `Fix login redirect loop`, `Add project skills folder for cloud sessions`.
- Base the title on the full diff against the base branch, not on the first commit or the session prompt.
- If a PR covers several unrelated changes, split it or name the main one.
