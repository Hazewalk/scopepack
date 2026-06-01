# ScopePack Variables Schema (snake_case) — V0.1

This schema defines shared template variables used by:

- `README.*.md`
- `ACCEPTANCE.*.md`
- `SCOPE_TABLE.*.md`
- `CREDENTIALS_HANDOFF.*.md`

## Project-level
- `client_name`
- `project_name`
- `version` (e.g., `v1.0.0`)
- `export_date` (local time)
- `vendor_name`
- `vendor_email`
- `live_url`
- `staging_url` (optional)
- `env_requirements`
- `deploy_steps`
- `accept_env`

## Scope items
- `scope_items[]`
  - `scope_items[].id`
  - `scope_items[].title`
  - `scope_items[].contract_ref` (supports mixed refs separated by `;`)
  - `scope_items[].acceptance` (supports `;` separated checks)
  - `scope_items[].status` (`not_started` / `in_progress` / `delivered` / `deferred` / `out_of_scope`)
  - `scope_items[].notes` (optional)
  - `scope_items[].evidence_list[]`
    - `scope_items[].evidence_list[].type` (`file` / `folder`)
    - `scope_items[].evidence_list[].path`
    - `scope_items[].evidence_list[].purpose` (`source` / `deploy_script` / `docs` / `proof` / `other`)
    - `scope_items[].evidence_list[].mtime` (optional)
    - `scope_items[].evidence_list[].size` (optional)
    - `scope_items[].evidence_list[].hash` (optional)

## Preflight / summary
- `errors_count`
- `warnings_count`
- `risks[]`
- `delivered_count`
- `total_scope_count`

## Credentials handoff
- `admin_url`
- `admin_username`
- `admin_password_placeholder`
- `admin_2fa_notes`
- `admin_roles_notes`
- `hosting_provider`
- `envs`
- `server_host`
- `ssh_port`
- `ssh_user`
- `ssh_key_handoff_method`
- `deploy_commands`
- `domain`
- `dns_console_url`
- `dns_account_owner`
- `dns_records_summary`
- `cdn_provider`
- `cdn_console_url`
- `cdn_config_notes`
- `mail_provider`
- `mail_console_url`
- `mail_dns_notes`
- `payment_provider`
- `payment_console_url`
- `payment_webhook_url`
- `payment_env_notes`
- `analytics_provider`
- `analytics_console_url`
- `analytics_notes`
- `emergency_contact`
- `support_window`
- `rollback_strategy`
- `rollback_steps`
- `known_risks`

## Recommended safe placeholder
- zh-CN: `已通过密码管理器共享（不在文档中明文存储）`
- en-US: `Shared via a password manager (not stored in plaintext here)`

