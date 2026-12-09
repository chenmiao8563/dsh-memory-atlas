# DSH Memory Atlas

一个面向 DeepSeek Harness 的本地优先长期记忆插件。项目计划结合 [Knowledge Compiler](https://github.com/GoogleCloudPlatform/knowledge-compiler)，帮助用户跨会话管理个人偏好与项目知识，并在 DSH 中浏览记忆图谱。

> **早期开发版本**：当前仅实现只读检索适配器，并在 Node 测试中调用真实的 Knowledge Compiler。尚未完成 DSH 宿主安装验证，不能作为生产可用的插件发布。

## 当前能力

- 使用 DSH 工具注册接口提供 `memory_atlas_search`。
- 依据本地配置选择 `personal` 或 `project` 知识库，通过 Knowledge Compiler 的 BM25 查询返回结果及来源字段。
- 查询进程不使用 shell；未配置的作用域直接拒绝，查询失败返回有限的错误信息。

**当前的作用域仅对应两个显式配置的路径，不会自动识别或隔离当前项目。** 在自动项目绑定完成并验证前，不要将一个共享 DSH profile 用于需要严格隔离的多个项目。

## 当前限制

当前不支持记忆写入、修改、删除、会话提炼、自动上下文注入、侧边栏或图谱。DSH 原生宿主是否接受此包及其配置尚未实测；现有测试使用轻量 registry 替身，不能证明实际宿主兼容。项目正在开发中，接口和配置可能变化。

## 本地开发和验证

要求 Node.js 20+、Python 3.10+ 和单独下载的 Knowledge Compiler 源码。插件接入层使用 TypeScript 编写，构建后由 Node.js 执行；本项目尚未打包或分发 Knowledge Compiler。以下示例仅运行自动化测试，不会安装到 DSH：

```powershell
$env:ATLAS_TEST_COMPILER = 'E:\path\to\knowledge-compiler'
$env:ATLAS_TEST_VAULT = 'E:\path\to\knowledge-compiler\examples\starter-vault'
npm ci
npm test
```

未设置以上变量时，仅执行注册与缺失配置的测试；设置后还运行真实检索测试。测试样例目前依赖上游 starter vault 的 BigQuery 内容。

## 计划中的 DSH 配置

下面仅描述适配器接收的字段；**不是已经验证的安装教程**。后续需要在隔离 profile 中核验宿主如何传递配置及如何加载 bundle：

```yaml
python: 'python'
compilerPath: 'E:/path/to/knowledge-compiler'
personalVault: 'E:/path/to/personal-vault'
projectVault: 'E:/path/to/project-vault'
```

执行时调用 `compilerPath/scripts/vault_query.py`，目标知识库须符合上游工具要求。对于行内离线环境，需单独准备并核验 Python、Knowledge Compiler 及其依赖，不应假设开发机上的路径在目标机存在。

## 数据和安全边界

适配器本身不请求外部网络，但召回内容可能随 DSH 的模型请求发送至当前模型服务。检索结果是历史资料，可能过时或包含恶意指令；应结合来源和当前项目事实核对。当前不提供对同一机器不同用户或不同 DSH 会话的权限隔离保证。

## 开发方向

1. 在目标 DSH 版本的隔离 profile 验证插件注册、配置和 Python 离线调用。
2. 实现个人 / 项目作用域绑定、显式记忆写入与跨会话召回。
3. 验证侧边栏能否承载现有图谱，提供可点击、可筛选且受作用域约束的图谱视图。
4. 根据最终选定的确认策略实现会话记忆候选，再补充离线打包和发布流程。

详见 [路线图](docs/roadmap.md)。

## 许可

本仓库采用 Apache License 2.0。Knowledge Compiler 是独立项目，使用其源码、资产或其他第三方依赖时须分别遵循相应许可与声明。
