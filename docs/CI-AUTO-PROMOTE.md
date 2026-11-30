# Auto-Promote dev -> master (stillgelegt)

Seit dem Owner-Entscheid vom 30.11.2026 ist `master` der einzige Hauptbranch.
`.github/workflows/automerge.yml` (Promote `dev` → `master`) und
`.github/workflows/automerge-pr.yml` (Dependabot → `dev`) liegen unter
`.github/workflows.disabled/` und laufen nicht mehr. PRs gehen direkt gegen
`master`. Der Check läuft auf dem PR und auf jedem Push nach `master`.
Der Org-Bot mergt bei grünen Checks. Live-Deploy bleibt
`Live Deploy (Plan master)`.

Entscheid: `nimmsel23/vos` `org/DECISIONS/2026-11-30-trunk-based-dev-repos.md`
(PR nimmsel23/vos#187).
