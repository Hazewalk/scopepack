# 后台与基础设施交接说明 — {project_name}（{version}）

- 客户：{client_name}
- 项目：{project_name}
- 版本：{version}
- 交付日期：{export_date}
- 上线地址：{live_url}

> 安全提示：交付后请立即修改所有初始密码/密钥，并启用 2FA。请勿在工单或群聊中明文传播密码。

## 1) 后台管理（Admin）
- 后台登录地址：{admin_url}
- 账号：{admin_username}
- 初始密码：{admin_password_placeholder}
- 2FA/验证码绑定说明：{admin_2fa_notes}
- 权限角色说明：{admin_roles_notes}

## 2) 服务器 / 主机（Server / Hosting）
- 云厂商/主机商：{hosting_provider}
- 环境：{envs}（如：prod/staging）
- 服务器信息（如适用）：
  - IP/域名：{server_host}
  - SSH 端口：{ssh_port}
  - 登录用户：{ssh_user}
  - 密钥交接方式：{ssh_key_handoff_method}
- 部署入口：
  - 脚本目录：`02_Deploy/`
  - 关键命令：{deploy_commands}

## 3) 第三方平台与服务（3rd-party Services）
> 建议为每项服务记录：控制台入口、账号归属、关键配置位置、账单归属。

### 域名 / DNS
- 域名：{domain}
- DNS 控制台：{dns_console_url}
- 账号归属：{dns_account_owner}
- 关键记录：{dns_records_summary}

### CDN（如有）
- CDN 服务商：{cdn_provider}
- 控制台：{cdn_console_url}
- 关键配置：{cdn_config_notes}

### 邮件服务（如有）
- 服务商：{mail_provider}
- 控制台：{mail_console_url}
- 发信域名配置：{mail_dns_notes}

### 支付（如有）
- 支付服务商：{payment_provider}
- 控制台：{payment_console_url}
- Webhook/回调地址：{payment_webhook_url}
- 环境区分：{payment_env_notes}

### 数据分析/埋点（如有）
- 平台：{analytics_provider}
- 控制台：{analytics_console_url}
- 关键配置：{analytics_notes}

## 4) 应急与回滚（Emergency & Rollback）
- 应急联系人：{emergency_contact}
- 支持时间窗口：{support_window}
- 回滚策略（概要）：{rollback_strategy}
- 回滚步骤（如适用）：{rollback_steps}
- 风险提示：{known_risks}

## 5) 交付确认
- 已交付范围对照表：`SCOPE_TABLE.zh-CN.md`
- 验收清单：`ACCEPTANCE.zh-CN.md`

