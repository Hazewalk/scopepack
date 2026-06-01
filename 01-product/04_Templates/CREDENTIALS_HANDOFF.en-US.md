# Admin & Infrastructure Handoff — {project_name} ({version})

- Client: {client_name}
- Project: {project_name}
- Version: {version}
- Delivery date: {export_date}
- Live URL: {live_url}

> Security note: Please change all initial passwords/keys immediately and enable 2FA. Do not share plaintext credentials in tickets or group chats.

## 1) Admin Panel
- Admin URL: {admin_url}
- Username: {admin_username}
- Initial password: {admin_password_placeholder}
- 2FA instructions: {admin_2fa_notes}
- Roles/permissions: {admin_roles_notes}

## 2) Server / Hosting
- Provider: {hosting_provider}
- Environments: {envs} (e.g., prod/staging)
- Server details (if applicable):
  - Host/IP: {server_host}
  - SSH port: {ssh_port}
  - SSH user: {ssh_user}
  - Key handoff method: {ssh_key_handoff_method}
- Deployment entry:
  - Scripts folder: `02_Deploy/`
  - Key commands: {deploy_commands}

## 3) 3rd-party Services
> For each service, record: console URL, account ownership, where configs live, billing ownership.

### Domain / DNS
- Domain: {domain}
- DNS console: {dns_console_url}
- Account owner: {dns_account_owner}
- Key records: {dns_records_summary}

### CDN (if any)
- Provider: {cdn_provider}
- Console: {cdn_console_url}
- Key config: {cdn_config_notes}

### Email (if any)
- Provider: {mail_provider}
- Console: {mail_console_url}
- Domain setup: {mail_dns_notes}

### Payments (if any)
- Provider: {payment_provider}
- Console: {payment_console_url}
- Webhook/Callback URL: {payment_webhook_url}
- Environment notes: {payment_env_notes}

### Analytics/Tracking (if any)
- Provider: {analytics_provider}
- Console: {analytics_console_url}
- Key config: {analytics_notes}

## 4) Emergency & Rollback
- Emergency contact: {emergency_contact}
- Support window: {support_window}
- Rollback strategy (summary): {rollback_strategy}
- Rollback steps (if applicable): {rollback_steps}
- Known risks: {known_risks}

## 5) Delivery References
- Scope table: `SCOPE_TABLE.en-US.md`
- Acceptance checklist: `ACCEPTANCE.en-US.md`

