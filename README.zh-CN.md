# Codex-DSH-Orchestrator

[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE) [![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)

[English](README.md) | **简体中文**

Codex-DSH-Orchestrator 让 Codex 把有明确范围的任务交给 DeepSeek Harness（DSH），观察进度、继续同一会话并审阅结果。Codex 负责规划与最终验收，DSH 承担实现、代码搜索、重构和测试。

本目录是本机个人维护副本，版本为 `0.1.0-personal.1`。它从上游项目 [Codex-DSH-Orchestrator](https://github.com/Fly2Kiana/Codex-DSH-Orchestrator) 的提交 `f68966d` 建立本地分支 `personal/maintenance`，保留可查阅的历史记录并移除了远端配置。后续维护只在此目录中进行。当前 DSH `0.3.0-rc.4` 使用的模型目录接口为 `models/catalog`，本副本已适配并保留旧版接口的只读回退。详细操作见[个人维护说明](docs/personal-maintenance.zh-CN.md)。

## 项目边界

connect-only MCP 注册名为 `dsh_agentlink`，连接由用户管理的 DSH Host。Desktop 启动、登录、权限和模型凭据由用户负责，审批需要人工确认。它不是 DSH Cordis bundle，请勿使用 `dsh plugin --profile ... add ...` 安装。

上游项目本身派生自 [dsh-Agentlink](https://github.com/hootandy321/dsh-Agentlink)。本个人副本保留 MIT 许可及 [NOTICE](NOTICE) 署名，后续由本机维护。

## 快速上手

准备 Node.js 22+、npm、Git、Codex 和对应平台的官方 DeepSeek Harness Desktop。仓库放在固定工具目录，因为 setup 会记录绝对路径。

| Host 路径 | setup 选项 |
| --- | --- |
| Windows 或 macOS 官方 Desktop | `--gateway --desktop-auto --no-preset` |
| 已知 origin 的官方 Gateway | `--gateway --host <origin> --no-preset` |
| 旧 rc.6 Web Host 或 Windows 社区 Desktop | 参见[旧版配置](docs/manual-configuration.zh-CN.md#旧版-host) |

上游基线版本为 `0.1.0-alpha.6`，包含 Windows 和 macOS 官方 Desktop 支持。Windows 与 Apple Silicon Mac 的历史验收及 CI 记录见[验证记录](docs/validation.md)。这些记录描述上游基线，不代表本个人维护版本的实时验收结果。

### 推荐：复制给 Agent 的安装 Prompt

```text
使用 `%USERPROFILE%\Tools\Codex-DSH-Orchestrator-personal` 中的个人维护副本。
不要从原作者仓库重新克隆、添加远端或运行会启动应用的脚本。
先执行 npm ci 和 npm run check，确认 Codex MCP 配置指向该目录的 dist/index.js。
保留其他配置，不读取或输出 DSH 授权值，不发送真实模型任务。
```

### 手动配置与验收

在本机个人副本中验证：

```powershell
Set-Location (Join-Path $env:USERPROFILE 'Tools/Codex-DSH-Orchestrator-personal')
npm ci
npm run check
```

Windows 和 macOS 官方 Desktop 使用同一组参数，先预览：

```sh
npm run setup -- --yes --gateway --desktop-auto --no-preset --dry-run
```

默认 Skill 位置是当前 checkout 的 `.agents/skills/codex-dsh-orchestrator/`。如需在任何项目中调用，在预览和安装命令中都加上 `--skill-path "$HOME/.agents/skills/codex-dsh-orchestrator"`。已有的 `~/.codex/skills` 安装可以继续使用原位置，显式指定该位置更新，避免出现同名双份 Skill。目录规则参见 [Codex Skill 官方文档](https://learn.chatgpt.com/docs/build-skills)。

确认目标后，去掉 `--dry-run` 正式安装：

```sh
npm run setup -- --yes --gateway --desktop-auto --no-preset
```

setup 注册 bridge，为审批保留 `approval_mode = "prompt"`，并复制 `SKILL.md` 和 `agents/openai.yaml`。MCP 与 Skill 内容冲突分别需要 `--replace`、`--replace-skill`；先检查冲突再替换。`--no-skill` 跳过 Skill 安装。替换成功时会产生备份；若只完成其中一部分，先核对状态再重试。

此个人版本不需要用脚本重新启动 Desktop 或 Codex。MCP 配置变更会在 Codex 重新加载 MCP 时生效，确认当前任务已保存后再重新加载。

重新加载后，通过 `/mcp` 或设置确认 `dsh_agentlink` 指向个人副本。随后仅调用 `dsh_host_status` 检查连接，不创建任务、不调用模型。该调用会按需交换授权、建立 Gateway API Peer；doctor 则有意将这一步报告为 `not_probed`。

### 换机与回滚

换电脑请重新 clone。单个 linked worktree 的 `.git` 指向原始 clone，不能直接当作独立安装复制。

将 `DSH_BRIDGE_HOME` 放在可靠的本地磁盘。遵守同一协作锁协议的兼容进程可以共用；独立管理或不兼容的 build 使用不同 home。新 home 的 mapping、cursor 和 claim 从头开始，DSH 对话历史仍由 Host 保留。

升级时保留旧 checkout、配置和已安装 Skill 的备份。回滚前先检查后续配置改动，只恢复目标 MCP 与 Skill，再在约定空窗重启调用方。锁恢复及 Windows 文件权限限制见[已知问题](KNOWN_ISSUES.md)。

## 给 AI Agents

读取聚焦的安装、验证文档和所需的非敏感配置，保留无关 MCP、Skill。准备工作不包含替换安装、关闭应用或调用模型的授权。

报告源码版本、构建结果、MCP/Skill 安装位置、调用方重载和连接结果。公开报告不包含凭据、真实会话标识及个人路径。应用空窗、DSH 审批和发布由用户批准。

## 使用方式

在已加载 bridge 和 Skill 的项目中说：

> 请委派给 DSH 完成这个有明确范围的任务，按当前项目状态交接，并由 Codex 审阅结果。

可用 `$codex-dsh-orchestrator` 显式调用，也可使用自然语言委派。Skill 根据进度、Git 状态、重点文件、测试和限制组织 compact handoff，让 DSH 先读重点文件。Bridge 不会自动取得此前的调用方对话。

同一已知任务使用 `dsh_followup`。跨 Codex 对话接续时，先由仅元数据 `dsh_find_sessions` 找到精确 canonical 工作区内唯一 mapped、idle root，再以新鲜 title/cwd/update 前置条件执行 `dsh_attach_session`。标题或措辞相似不足以决定复用。保留上下文能减少重复读取，也可能增加输入 token；Host 没有文档化用量遥测时，provider cache 证据保持 `not_exposed`。

## 模型路由

委派和 follow-up 共用显式启用、保留兼容的模型路由。

| 请求 | 行为 |
| --- | --- |
| 省略路由或使用 `inherit` | 验证当前会话路由，不写入模型选择 |
| `flash` / `pro` | 在当前账号/API Key provider 内选择目录实际提供的官方模型 |
| `reasoningEffort` | 要求目录明确支持该等级 |
| 低复杂度视觉任务 | `visualIntent="required"`、`complexity="low"`，有可信图片能力证据时才选择官方 Flash Vision |
| 高复杂度视觉任务 | 由用户在 `official-flash-vision` 与 `modlens-pro` 中选择 |

Flash 兼容 `deepseek-flash` 与旧 `deepseek-v4-flash`；Pro 使用 `deepseek-v4-pro`。Pro 不可用时拒绝继续，账号与 API Key provider 保持分离。选择后 bridge 会重读目录验证。选择保存为全局默认值时，委派和 follow-up 返回 `modelRouting.persistsAsDshDefault=true`；即使验证失败、尚未发出 prompt，这个副作用也可能已经发生。

DSH `0.3.0-rc.4` 的 `models/catalog` schema 未声明图片输入模态，因此仅凭 Vision 名称不能启用原生视觉。ModLens Flash 只在获批视觉路由耗尽符合条件的有界重试后尝试一次；无效输入、模型缺失、权限和配置错误不触发备用切换。prompt 写入不自动重试。省略视觉策略字段时，显式旧式 `modlens-flash` 仍保留兼容。

自动测试已覆盖路由策略；当前原生视觉、ModLens 及备用 provider 执行仍待真实验证。具体能力限制和旧 Code Mode 交接见 [Gateway 说明](docs/official-desktop-gateway.md#models-and-capabilities)。

## MCP 工具

| 工具 | 用途 |
| --- | --- |
| `dsh_host_status` | 连接状态和能力 |
| `dsh_find_sessions` | 有界 root 会话元数据发现 |
| `dsh_attach_session` | 以新鲜前置条件接管精确空闲 root |
| `dsh_delegate` | 创建 root 并排入初始 prompt |
| `dsh_followup` / `dsh_continue` | 在同一 root 排队或 steer |
| `dsh_status` | 执行、待交互项、最终回复与 claim |
| `dsh_tail` | 有界事件摘要和后续 cursor |
| `dsh_wait` / `dsh_observe` | 单次最多 30 秒的有界观察 |
| `dsh_cancel` | 取消当前 turn 或已观察到的队列项 |
| `dsh_list` | 映射任务列表 |
| `dsh_answer_question` | 回答类型化待答问题 |
| `dsh_resolve_approval` | 经人工批准的 `allow_once` 或拒绝 |
| `dsh_release_workspace` | 释放协作 claim，保留 DSH 会话 |

操作前保留最新 cursor/revision。单次等待结束后继续观察，直到真实终态或需要人工处理。Workspace claim 协调 bridge 用户，不执行 DSH 文件系统权限限制。

## 调用方支持

Codex 使用上述 canonical Skill 与 setup。Claude Code 保留项目级安装器：

```sh
npm run setup:claude -- --yes --project /absolute/path/to/project
```

该安装器配置 legacy 集成，新官方 Gateway 尚无近期 Claude Code 真实验收。ZCode、OpenCode、Workbuddy 和 Claude Desktop 暂缓，见[延期路线图](docs/deferred-roadmap.zh-CN.md)。

## 项目组成

- `src/`：共享 MCP runtime 与 setup。
- `skill/codex-dsh-orchestrator/`：canonical Codex Skill，修改此源文件而非安装副本。
- `skill/codex-dsh/`、`skill/claude-code-dsh/`：兼容 Skill。
- `test/`：模拟 Host、协议、持久化与安装回归。
- [项目总览](docs/project-overview.zh-CN.md)、[架构](docs/architecture.zh-CN.md)、[验证](docs/validation.md)、[手动配置](docs/manual-configuration.zh-CN.md)、[发布清单](docs/release-checklist.md)、[贡献](CONTRIBUTING.md)及[安全](SECURITY.md)。

## 相关项目

| 项目 | 关系 |
| --- | --- |
| [DeepSeek Harness](https://www.deepseek.com/harness/en/) / [源码](https://github.com/deepseek-ai/deepseek-harness) | 官方 Desktop 与 Host runtime |
| [DSH Desktop](https://github.com/anywhere-labs/dsh-desktop) | 社区客户端，保留 Windows legacy 自动发现 |
| [ModLens](https://github.com/liustack/modlens) | 可选视觉插件。本项目不维护 ModLens，也不与其存在隶属关系 |
| [Model Context Protocol](https://modelcontextprotocol.io/) | 调用方与 bridge 之间的协议 |
| [dsh-Agentlink](https://github.com/hootandy321/dsh-Agentlink) | 上游 MIT 源码与兼容沿革 |

## 许可证

[MIT](LICENSE)。升级共享 bridge home 前请阅读[已知问题](KNOWN_ISSUES.md)。
