# 旁路问答设计与边界

## 依赖与数据流

```mermaid
flowchart LR
  Host["src/index.ts · apply"] --> Engine["btw-engine.ts · streamBtw"]
  Engine --> Model["DSH llm.stream"]
  Engine --> Session["只读 Session 快照"]
  Host --> P["protocol.ts"]
  Engine --> P
  UI["client/index.tsx · apply"] --> View["BtwOverlayHost / BtwThreadView"]
  View --> Store["store.ts · BtwSessionStore"]
  Store --> Transport["stream-client.ts · fetchBtwStream"]
  Transport --> P
  Store --> P
  Transport -. POST /api/dsh-aside/stream .-> Host
```

```mermaid
sequenceDiagram
  actor User as 用户
  participant UI as BtwThreadView
  participant S as BtwSessionStore
  participant H as createSseStreamResponse
  participant L as streamBtw
  User->>UI: 选取原文并发送
  UI->>S: submitQuestion
  S->>H: fetchBtwStream，附范围和已完成历史
  H->>L: parseBtwStreamRequest 通过
  L->>L: resolveBtwRoute 和 buildBtwPrompt
  L-->>S: meta、正文和用量
  alt 非空正文且正常结束
    L-->>S: done
    S-->>UI: 可复制或回填
  else 用户停止
    UI->>S: stop
    S->>H: abort
    H->>L: 取消信号
  else 流中断
    S-->>UI: 残缺回答和重试入口
  end
  User->>UI: 点击重试
  UI->>S: retryTurn
  S->>H: 新请求，保留问题与引文
  Note over S: 忽略旧请求的迟到事件
```

## ADR 1 · 上下文由用户决定

只在界面隐藏主对话很容易遗漏请求中的工作目录或工具结果。采用客户端去除周边文本、宿主跳过主历史读取、提示词层再次过滤三处约束。切换范围会停止旧请求、清除历史，保留明确选择的待发引文。仅选中模式的追问允许引用本次新历史。若模型依赖会话级路由，跳过读取后会改用配置或默认模型。已选择的文字和问题仍会发送给模型服务。验证见 F05、V05、A03。

## ADR 2 · 状态按主会话持有

每个组件各存一份聊天历史会在切换停靠位置时发生分歧。客户端入口用 sessionId 映射到 BtwSessionStore，浮窗和侧栏只订阅。关闭后可重开，清空时删除本次旁路问答与待发引用。重载网页或卸载插件后旁路历史不持久化。主应用的草稿持久化由宿主管理。验证见 F03、A04、A05。

## ADR 3 · 流结束必须有确认

把连接关闭当作正常结束会接受半截答案。现在要求模型给出 stop 且正文非空，以首个结束事件为准。中断、输出上限和空答均可重试，不进入后续历史。停止时先解除控制器所有权，再发取消信号。迟到异常和正文按控制器身份过滤，避免同一轮复用 ID 时相互覆盖。验证见 E01–E04。

## ADR 4 · 命令入口隔离

实际试验发现普通 Headless 会把斜杠文本提交给 Agent。显式覆盖仅在本次运行禁用普通 runner，通过 startAsideOnly 调用与 SSE 相同的引擎。此方式需要附加参数，但不会改变用户其他任务的启动行为。命令注册表另设 recordInput=false。宿主仍可记录命令结果，因此对严格隔离使用 Web 旁路或专用 Headless。验证见 F01、A02。

## 配置与输入上限

Web profile 的 `cordis.patch.yml` 可按插件 ID 追加以下条目。不要覆盖已有配置。

```yaml
- id: dsh-aside
  config:
    maxContextChars: 32000
    maxOutputTokens: 2048
```

- provider、model 默认都未指定。成对设置时优先使用已注册提供方，再尝试会话路由、宿主默认、首个能列出模型的提供方。配置失败时可发生回退。asideOnly 默认 false，专用覆盖文件设为 true。
- 主历史正文默认取最近 32000 个字符，省略提示和分隔符可能增加长度。工作目录、工具参数摘要和结果摘要可进入主对话模式。输出默认最多 2048 token。
- 按 JS UTF-16 计。问题去空白后 1–12000，sessionId 为 1–256。非法请求返回 400。前端划词至少 2、最多截取 4000，周边最多 1800。服务端保留前 8 段，每段选文与周边各截到 8000。协议保留最后 40 条历史消息，每条文本最多 16000，每条最多 8 个引文，每个最多 8000。以上为单项限制，模型的总上下文可更小。
- 同一会话中连续加入相同选文会去重，第 9 段提示超限。UI 仅将已成功的问答送回模型。失败或取消的内容仍可查看。仅选中片段不是数据脱敏，请勿选择敏感信息。

## 05 · 自动布局和手动调整

0.2.0-rc.2 在能容纳浮窗的一侧贴边显示。空间不足时优先让出已选行和下一行，超长选区、跨屏内容无法保证完全避让，仍可收起或关闭。手动拖动与缩放用指针捕获，取消时丢弃预览。紧凑视口临时忽略桌面布局并将高度限制在半屏，回到桌面后沿用原值。屏幕宽度不超过 680 或高度不超过 540 时进入紧凑模式。

若仅把输入保存在组件中，切换侧栏会丢失未发送的问题。改为由会话状态独立保存，清空或刷新时丢弃。浏览器同源 localStorage 的 dsh-aside.layout.v1 仅保存手调位置、尺寸、侧栏偏好，不含标识符、问题、引文或历史。更换端口属于不同来源。禁用存储时使用内存，重新加载即失效。参见体验评分卡 S1–S4、L1–L5、U1–U3、E4–E5。
