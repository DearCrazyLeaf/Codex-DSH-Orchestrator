# 个人维护说明

## 本地副本

个人副本位于 `%USERPROFILE%\Tools\Codex-DSH-Orchestrator-personal`，当前包版本为 `0.1.0-personal.1`，维护分支为 `personal/maintenance`。它从上游提交 `f68966d` 分出，保留原有 Git 历史供本机查阅，并已移除 `origin` 远端配置。后续更新在本地完成，不会自动跟随原作者仓库。

截至 2026 年 12 月 22 日，上游发布页最新条目仍为 `v0.1.0-alpha.6`，与本副本的起始提交一致。后续维护无需重新追随上游发布，除非用户明确要求比对或合并变更。

原工作目录里已有的 `package-lock.json` 修改也一并保留。它更新了若干传递依赖的补丁版本，没有更改直接依赖范围。

## 当前 DSH 适配

本机 DeepSeek Harness Desktop 的文件版本为 `0.3.0-rc.4`。截至 2026 年 12 月 22 日，官方 Releases 页面显示该版本是最新发布版本。

DSH `0.3.0-rc.4` 的 API 注册表使用无参数 `models/catalog` 返回默认模型、可路由 provider、分组模型与 provider 错误。模型说明、推理选项和 badge 均按当前 schema 接收，推理选项列表允许为空。会话当前选择仍以 `session/projections` 的 `modelSelection` 为准。

对于旧版 DSH，本副本只在 `models/catalog` 明确返回 404 时读取旧接口 `session/modelCatalog`。当前接口返回结构错误时会停止并报告协议不匹配，不会用旧接口掩盖 schema 漂移。两条路径都只读模型目录，不选择模型、不创建会话，也不发送模型提示词。

## 构建与验证

在 PowerShell 中运行：

```powershell
Set-Location (Join-Path $env:USERPROFILE 'Tools/Codex-DSH-Orchestrator-personal')
npm ci
npm run check
```

`npm run check` 会构建 TypeScript 并运行完整合成测试。MCP 入口是 `dist/index.js`。Codex 的 `dsh_agentlink` 配置应指向此入口，配置文件变更要等 MCP 重载后才会对新进程生效。

## 后续维护

1. 查看 DSH 官方发布页并核对本机安装版本。
2. 对照新版本的 API 注册表确认 endpoint、参数和返回 schema。
3. 在适配层和合成 Gateway 测试中覆盖新接口，再保留仍需支持的旧版本路径。
4. 运行 `npm ci` 和 `npm run check`，检查 `git diff --check` 与工作区状态。
5. 更新 `package.json` 与 `package-lock.json` 的个人版本号，并提交到本地 `personal/maintenance` 分支。

如需重新安装其他人的副本或跨机器同步，应通过用户指定的私有方式完成。当前仓库没有配置远端。

DSH 官方发布记录见 [DeepSeek Harness Releases](https://github.com/deepseek-ai/deepseek-harness/releases)。上游桥接器来源可查阅[原作者发布记录](https://github.com/Fly2Kiana/Codex-DSH-Orchestrator/releases)。
