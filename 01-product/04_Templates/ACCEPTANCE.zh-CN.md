# 验收清单（{project_name}）— {version}

## 验收方式
- 验收环境：{accept_env}
- 上线地址：{live_url}
- 账号交接：见 `CREDENTIALS_HANDOFF.zh-CN.md`

## 验收项（按功能点）
> 勾选说明：客户验收通过请勾选 [x]，如需修改请备注。

{#each scope_items}
### {id} {title}
- 合同引用：{contract_ref}
- 验收标准：
  - {acceptance_criteria}
- 交付证据：
  - {evidence_list}
- 验收结果：[ ] 通过  / [ ] 需调整
- 备注：{notes}
{#end}

