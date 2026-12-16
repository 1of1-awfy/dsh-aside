# dsh-aside · 旁路追问

在 DSH Web 中选取一段或多段原文，单独讨论，确认后将答案放回主草稿。默认读取主会话上下文。希望限制发送范围时，在提问前选 **仅选中片段**。该模式不读取主会话，首次提问必须附选文。

本分支基于 [Skitre/dsh-aside](https://github.com/Skitre/dsh-aside) 开发。以下动图来自上游旧版。新控件、验证方法与限制见[验收手册](docs/VERIFY.zh-CN.md)。

![上游划词演示](docs/demo.gif)

## 安装与第一次提问

开发与验收采用 Node 24、pnpm 11.25.0 和 DeepSeek Harness 0.2.2-rc.5。安装前确认已配置 DSH 的可用模型。PowerShell 示例使用固定提交打包，启动时不需要开发服务器。将 SHA 换成要验收的完整提交号。每次测试用单独的 DSH_HOME，避免干扰已有配置。

```powershell
git clone --branch feat/aside-quality https://github.com/POWERRRRRRRR/dsh-aside.git
Set-Location dsh-aside
git switch --detach <SHA>
$env:DSH_HOME = Join-Path $env:TEMP ("aside-" + [guid]::NewGuid())
$pkg = npm pack --silent --ignore-scripts --pack-destination $env:TEMP
$archive = Join-Path $env:TEMP $pkg
dsh plugin --profile web add -w "$archive"
dsh web
```

1. 打开对话，选中一段文本，点「追问」。也可按 Ctrl+J、点击顶栏 BTW 或输入裸 `/btw`。
2. 选择「主对话与选文」或「仅选中片段」，输入问题。切换范围需要确认清空已有旁路历史，待发选文保留。侧栏与浮窗共用一份记录。
3. 「引用」直接插入选文。「填入主输入框」附上回答。两者均保留原草稿，需用户自行发送。

## 窗口操作

- 选中原文点「追问」时，浮窗会优先停靠在能让出选文的屏幕一侧。可继续划词添加最多 8 段。点「引用」可直接写入主草稿。
- 拖标题栏移动，拖右下角调节尺寸。用 Tab 聚焦右下角后，方向键每次调整 16 像素，Home 或「恢复自动布局」恢复默认。收起只保留标题栏。宽度 ≤680 或高度 ≤540 的窗口会自动切换为紧凑布局。
- 切换侧栏、收起、关闭再打开均保留当前会话的旁路输入。清空会删除未发问题、选文和旁路历史。页面重新加载后仅恢复同源的布局偏好，浏览器禁用存储时仍可临时调整。
- [交互体验评分卡](docs/UX-SCORE.zh-CN.md)列出 25 项可复测条件。

## 命令行旁路

在上面的仓库目录继续执行。使用附带的启动配置，专门替换本次运行的普通任务入口。

```powershell
dsh plugin --profile headless add -w "$archive"
dsh headless --patch ./headless-aside.yml "/btw 如何比较两次重试？"
```

**不要省略 `--patch`。** 0.2.2-rc.5 的默认 headless 会把整行交给普通 Agent，可能使用工具。专用入口接受 `/btw <问题>`，空问题返回用法和退出码 1。默认无主历史，指定已有 `--session-id` 时只读该会话。命令行参数可能出现在终端历史中。其他宿主若通过命令注册表执行，可自行记录命令生命周期和结果。Web 旁路与专用 Headless 入口直接调用引擎。

## 停用与卸载

先停止测试进程。临时停用 Web 时用独立的覆盖文件启动。恢复时去掉此参数。卸载后重新启动正常 Web，确认原会话仍可使用。

```powershell
$off = Join-Path $env:DSH_HOME 'aside-off.yml'
@('- id: dsh-aside', '  disabled: true') | Set-Content -Encoding utf8 $off
dsh web --patch "$off"
# 停止后恢复
dsh web
# 停止后卸载
dsh plugin --profile web remove -w dsh-aside
dsh plugin --profile headless remove -w dsh-aside
```

## 开发与复验

```powershell
pnpm install --frozen-lockfile --ignore-scripts
pnpm run check
pnpm run coverage
pnpm run browser
```

浏览器用例需要本机 Chrome，亦可用 `CHROMIUM_PATH` 指向 Chromium。真实宿主与本地模型替身的用法见[验收手册](docs/VERIFY.zh-CN.md)。[架构、配置与决策](docs/DESIGN.zh-CN.md) · [35 项标准](docs/ACCEPTANCE.zh-CN.md) · [空白记录表](docs/ACCEPTANCE-RESULTS.template.csv)。
