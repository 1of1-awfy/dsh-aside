# 验收手册

## 范围和限制

本轮主验收环境为 Windows、Chrome、Node 24.24.0、pnpm 11.25.0、DSH 0.2.2-rc.5。Web 与专用 Headless 按以下步骤使用真实宿主和本地固定响应。真实商业模型的语义、延迟和计费未验证。Desktop、TUI、macOS 与 Linux 宿主未验证。Linux 和 Windows 上的 CI 仅代表构建及相应用例。新版本 DSH 应重新测试。

### 回归证据和用例索引

- 原版 9c719ab 的 16 项用例保留。可在独立工作树检出 faeda94，安装依赖后执行 `pnpm exec vitest run test/recovery.test.ts`。基线为 14 项中 7 项失败，含半截正文被当作 done 和迟到取消覆盖重试。0ace761 修复这两条路径并排除残缺历史。
- V03、A02、A03、E05 见 `test/host.test.ts` 与 `test/btw-engine.test.ts`。V04、V05、F02、F03、F05、A04 见 `test/scope.test.ts`。F01、F04、A05 还需 `test/lifecycle.test.ts`、`test/client.test.ts`、`scripts/browser.mjs` 和真实宿主记录。A01、R01 见 `test/architecture.test.ts`。
- E01–E04 见 `test/recovery.test.ts`、`test/host.test.ts` 和协议分片测试。运行 `pnpm exec vitest run --reporter=verbose` 可查每个用例名。T01–T05 见质量工作流与覆盖率报告。浏览器交互套件加载编译后的插件，模拟宿主插槽和网络，连续跑三轮。
- R01 需另核对 `npm pack --dry-run`、真实安装和 `git diff --exit-code -- lib`。R02–R05 需同一提交的实机和两人记录。D01–D05 由第二位成员按 README、设计文档和本手册复核。

### 真实 DSH 和固定响应

使用全新、无个人数据的测试配置，在空白工作目录运行宿主。只向本地测试模型发送合成标记。先按 README 安装 web 和 headless 两个 profile。以下三个终端均以检出的仓库为起点，终端二设置为安装时同一测试 DSH_HOME。不要把测试覆盖文件加入个人配置。

1. 终端一运行 `node scripts/model-fixture.mjs`，仅在本机 49378 端口提供测试响应。确认输出 Fixture ready。
2. 终端二设置 `$env:DSH_ASIDE_TEST_KEY='local-fixture-only'`。用 `dsh web --patch ./scripts/local-model.yml --dump-config` 确认 llm-deepseek 指向 127.0.0.1:49378。运行 `dsh web --patch ./scripts/local-model.yml --no-open --host 127.0.0.1 --port 0`。
3. 终端三把宿主打印的完整本地启动地址（含临时认证部分，不要分享、提交或写入证据）赋给 `$env:ASIDE_TEST_URL`，运行 `node scripts/web-smoke.mjs 1`。用 2、3 再跑两轮。脚本在新浏览器会话中选择原文、提问、追问、切换侧栏、停止并重试、回填草稿。截图仅在本地 artifacts 目录。检查模型进程记录的旁路工具数、测试标记、请求顺序。模型响应固定，不能据此判断回答质量。
4. 终端二停止 Web，运行 `dsh headless --patch ./scripts/local-model.yml --patch ./headless-aside.yml "/btw TEST_HEADLESS"`。输出应为包含 3、5 和差值 2 的回答，旁路工具为 0。空问题应返回用法且模型没有新增请求。
5. 按 README 验证停用、恢复和卸载。保留原会话测试词并核对。终止本地测试服务器。回退时从已验证的旧 SHA 重新打包安装，避免覆盖个人配置。

### 变更与 AI 复核记录

- 0.2.0-rc.1 增加上下文范围、流式故障恢复、专用 Headless 启动覆盖、生命周期清理、测试和 CI。原有 Web 多段划词和草稿功能保留。
- AI 最初建议只改客户端的结束回调。用模拟流验证后发现 Host 自身也会在缺失 finish 时合成成功，已同时修正并补充宿主异常测试。
- 原说明把默认 Headless 当成命令分发器。实测发现模型请求带工具，检查宿主运行入口后采用显式启动覆盖，重新验证工具数与退出码。上述为自动化调查记录，人工签字仍需独立记录。

### 0.2.0-rc.2 交互回归

使用 [交互评分卡](UX-SCORE.zh-CN.md)。scripts/browser.mjs 和 scripts/layout-checks.mjs 加载构建后的插件并在 Chromium 中用鼠标拖选，几何和存储边界见 test/layout.test.ts。真实宿主脚本 scripts/web-smoke.mjs 同样以鼠标命中页面上的文字，避免用脚本直接设置选区绕过遮挡。原来的 16 项行为测试仍保留，拖动边界断言升级为整个浮窗留在视口内。
