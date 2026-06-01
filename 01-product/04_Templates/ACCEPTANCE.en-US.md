# Acceptance Checklist ({project_name}) — {version}

## How to verify

- Environment: {accept_env}
- Live URL: {live_url}
- Credentials handoff: `CREDENTIALS_HANDOFF.en-US.md`

## Checklist (by feature)

{#each scope_items}

### {id} {title}

- Contract reference: {contract_ref}
- Acceptance criteria:
  - {acceptance_criteria}
- Evidence:
  - {evidence_list}
- Result: [ ] Pass / [ ] Needs changes
- Notes: {notes}
  {#end}
