# 题目反馈整理

在项目根目录运行。周任务用 Sites 的数据库读取工具获取全部聚合记录，按页取完后将 JSON 数组临时放进已忽略的 `.check/rows.json`，再用 `node maintenance/import.cjs .check/rows.json` 生成去除联调计数的 `.check/feedback.json`。不要提交数据库导出、命令输出或凭据。示例仅用于离线测试。

```json
[
  {"qid":"math-0-0","variant":0,"release":"1.3.0","kind":"answer","count":2,"updated_at":1786800000}
]
```

```powershell
node --test tests/triage.test.cjs
node maintenance/triage.cjs --input .check/feedback.json
```

默认离线预览只输出拟公开的标题和正文、允许字段及去重结果，不读凭据。`rejected` 列出无效行的数组下标，从 0 起。请核对题号、版本和数据库字段后再同步。仅用真实汇总数据执行以下命令。

```powershell
node maintenance/triage.cjs --input .check/feedback.json --apply
```

## 同步规则

- `qid` 使用科目 ID、关卡下标、题目下标，两个下标均从 0 起。`variant` 为 0 表示原题，正数为变式序号。题目和变式必须存在于本地题库。`release` 使用三段数字，`kind` 只允许 `answer`、`unclear`、`solution`、`media`、`scope`、`other`。
- 按版本、题号、变式和问题类型归并。`count` 是累计次数，`updated_at` 是 Unix 秒时间戳。重复行各取最大值。无效行跳过，其他字段丢弃。公开 Issue 时间只精确到 UTC 日期。次数不代表人数，也不能证明题目有错。
- `--apply` 通过 Git 的 wincred 助手在内存中取得 GitHub 凭据，确认登录账号为 `xiaoxuhui`，只访问 `xiaoxuhui/shenzhen-exam-express`。分页读取该账号创建的全部状态的 Issue，超过 100 页或读取失败时停止写入。跳过合并请求和其他账号的条目。
- `actions` 中 `create` 表示新增，`update` 表示累计次数增加且日期未回退，`unchanged` 表示已有记录无需更新，`closed` 表示同版本记录已关闭。新版本可以单独建单。只有前三种状态可交给后续复核，按 `number` 定位，再核实题库和版本。脚本不会判定答案、关闭 Issue、留言、修改题库或发布。
- 仅更新由固定账号创建并含精确标记的原样正文，更新前重新读取确认。保留首行标记，人工记录写入评论区。标记重复、标题或正文经过手改、同步期间状态变化会产生 `conflict`，请跳过并复核。删除标记后无法识别原记录。
- 每轮最多新增和更新合计 10 条，优先新增。`deferred` 留待下一轮。单个工作区通过 `.check/triage.lock` 防止并发，请勿在多个工作区同时同步。若进程中断，先确认没有任务仍在运行，再处理残留锁。
- 网络错误、凭据错误和写入结果不明时，命令以非零状态退出。已完成的写入会保留。先核对仓库和权限，等待 GitHub 恢复后重新运行完整同步，避免直接重发创建请求。
