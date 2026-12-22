# 个人维护说明

## Fork 仓库

维护仓库位于 `E:\ProgramData\workspace\source\repos\AI\Codex-DSH-Orchestrator`。`origin` 指向用户的 GitHub fork，`upstream` 指向原作者仓库。当前工作分支为 `personal/maintenance`，基于 fork 的 `main` 提交 `428c69f`，保留了 fork 后续提交，并包含两笔 DSH 适配提交和一笔本地迁移记录。迁移时没有向远端推送。

当前包版本为 `0.1.0-personal.1`。此前维护副本中的 DSH 适配和依赖锁文件安全补丁已移入 fork 分支。旧本地副本保留在 `%USERPROFILE%\Tools`，Codex 的 MCP 配置和启动器已改用本仓库。

工作区目录 `作业\_技术归档\DSH\协作桥\Codex-DSH-Orchestrator` 是指向本仓库的目录联接。全局 Skill 安装目录仍是独立副本，目前其中的 `SKILL.md` 和 `agents\openai.yaml` 与仓库版本逐文件哈希一致。

## 当前 DSH 适配

此前核对的本机 DeepSeek Harness Desktop 文件版本为 `0.3.0-rc.4`。本机 Gateway 当前未报告产品版本，因此实际产品版本兼容性仍标记为未验证。

DSH `0.3.0-rc.4` 的 API 注册表使用无参数 `models/catalog` 返回默认模型、可路由 provider、分组模型与 provider 错误。模型说明、推理选项和 badge 均按当前 schema 接收，推理选项列表允许为空。会话当前选择仍以 `session/projections` 的 `modelSelection` 为准。

对于旧版 DSH，本副本只在 `models/catalog` 明确返回 404 时读取旧接口 `session/modelCatalog`。当前接口返回结构错误时会停止并报告协议不匹配，不会用旧接口掩盖 schema 漂移。两条路径都只读模型目录，不选择模型、不创建会话，也不发送模型提示词。

## 构建与验证

在 PowerShell 中运行：

```powershell
Set-Location 'E:\ProgramData\workspace\source\repos\AI\Codex-DSH-Orchestrator'
npm ci
npm run check
```

`npm ci` 已审计 102 个包并报告 0 项漏洞。`npm run check` 会构建 TypeScript 并运行合成测试。本次结果为 314 项测试，其中 308 项通过、6 项跳过、0 项失败。MCP 入口是 `dist/index.js`。配置或代码更新要等 Codex 重启并重新加载 MCP 后才会用于新进程。

2026 年 12 月 22 日，Gateway 状态为 `connected`，通过继承的 `deepseek-account / deepseek-flash` 路由完成了一次短文本模型请求。DSH 返回了测试指定内容。该连接和模型往返测试不验证本机 DSH 产品版本。

## 后续维护

1. 查看 DSH 官方发布页并核对本机安装版本。
2. 对照新版本的 API 注册表确认 endpoint、参数和返回 schema。
3. 在适配层和合成 Gateway 测试中覆盖新接口，再保留仍需支持的旧版本路径。
4. 运行 `npm ci` 和 `npm run check`，检查 `git diff --check` 与工作区状态。
5. 更新 `package.json` 与 `package-lock.json` 的个人版本号，并提交到本地 `personal/maintenance` 分支。

如需重新安装其他人的副本或跨机器同步，应通过用户指定的私有方式完成。当前仓库没有配置远端。

DSH 官方发布记录见 [DeepSeek Harness Releases](https://github.com/deepseek-ai/deepseek-harness/releases)。上游桥接器来源可查阅[原作者发布记录](https://github.com/Fly2Kiana/Codex-DSH-Orchestrator/releases)。
