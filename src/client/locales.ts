/**
 * Bilingual locale dictionary (`zh` & `en`) for dsh-aside.
 */

export const LOCALE_NS = 'inlineBtw' as const

export const zh = {
  'brand.short': 'BTW',
  'brand.title': 'BTW 追问',
  'brand.subtitle': '隔离旁路 · 不污染主对话',

  'capsule.ask': '追问',
  'capsule.askTitle': '将选中内容引用到 BTW 旁路追问（⌘J / Ctrl+J）',
  'capsule.quote': '引用',
  'capsule.quoteTitle': '将选中内容直接引用到主对话框',

  'quick.title': '快捷追问',
  'quick.busy': '当前回答生成中，请在结束后使用快捷追问',
  'quick.explain': '解释',
  'quick.example': '举例',
  'quick.deep-dive': '深入分析',
  'quick.compare': '对比',
  'quick.connect': '分析关联',
  'question.explain': '请用通俗的话解释这段内容。',
  'question.example': '请举一个具体的例子说明这段内容。',
  'question.deep-dive': '请深入分析这段内容的原理、取舍和容易忽略的边界情况。',
  'question.compare': '请按选文编号对比这些片段，说明关键差异及其影响。',
  'question.connect': '请按选文编号分析这些片段之间的联系。',

  'composer.placeholder': '输入你的旁路追问…（Enter 发送，Shift+Enter 换行）',
  'composer.multiPlaceholder': '针对以上引用提问，例如「对比 #1 和 #2」…（Enter 发送）',
  'composer.followUpPlaceholder': '继续追问…',
  'scope.title': '回答依据',
  'scope.conversation': '主对话与选文',
  'scope.selection': '仅选中片段',
  'scope.required': '请先选择一段原文',
  'scope.confirm': '切换会清空旁路历史并停止当前回答，保留待发选文。继续吗？',
  'scope.hint': '仅发送选文、问题与本模式的追问记录',
  'composer.send': '发送',
  'composer.stop': '停止',

  'action.pinSidebar': '钉到右侧边栏',
  'action.popOut': '浮窗打开',
  'action.reset': '清空 / 新开 BTW',
  'action.autoLayout': '恢复自动布局',
  'action.resize': '调整大小（拖动或使用方向键，Home 恢复自动布局）',
  'action.minimize': '收起浮窗',
  'action.restore': '展开浮窗',
  'action.close': '关闭',
  'action.copy': '复制',
  'action.copied': '已复制',
  'action.insertDraft': '填入主输入框',
  'action.insertedDraft': '已填入主输入框',
  'action.quotedMain': '已引用到主对话框',
  'action.retry': '重试',
  'action.expandQuote': '展开',
  'action.collapseQuote': '收起',

  'quote.label': '引用片段',
  'quote.pendingLabel': '已引用片段',
  'quote.clearAll': '清空',
  'quote.remove': '移除该引用',
  'quote.stackHint': '可继续划词点「追问」叠加多处引用',
  'quote.stackedToast': '已加入 BTW 引用（共 {n} 处）',
  'quote.duplicateToast': '该片段已在 BTW 引用列表中',
  'quote.limitToast': '单轮最多叠加 8 处引用',

  'thinking.streaming': '思考中…',
  'thinking.done': '思考过程',
  'status.streaming': '生成中…',
  'status.aborted': '已停止生成',
  'status.incomplete': '回答未完整生成，请重试。残缺内容不会带入下轮。',
  'status.empty': '划词点「追问」或在下方直接输入，即可在独立旁路中提问。',
  'status.emptyHint': '不打断也不污染主对话；快捷键 ⌘J / Ctrl+J 或 /btw 随时唤出。',

  'header.tooltip': '打开 / 关闭 BTW 追问（⌘J / Ctrl+J）',
  'sidebar.tabTitle': 'BTW 追问',
  'sidebar.guideTitle': 'BTW 划词追问',
  'sidebar.guideDesc': '隔离旁路多轮追问，不污染主会话上下文',
  'command.description': '发起旁路追问（不污染主对话上下文）',
  'code.copy': '复制代码',
  'code.copied': '已复制',
} as const

export type InlineBtwLocaleKey = keyof typeof zh

export const en: Record<InlineBtwLocaleKey, string> = {
  'brand.short': 'BTW',
  'brand.title': 'BTW Side Ask',
  'brand.subtitle': 'Isolated side thread · main chat stays clean',

  'capsule.ask': 'Ask BTW',
  'capsule.askTitle': 'Quote selection into BTW side chat (⌘J / Ctrl+J)',
  'capsule.quote': 'Quote',
  'capsule.quoteTitle': 'Quote selection directly into the main composer',

  'quick.title': 'Quick questions',
  'quick.busy': 'Wait for the current reply to finish before asking a quick question.',
  'quick.explain': 'Explain',
  'quick.example': 'Example',
  'quick.deep-dive': 'Deep dive',
  'quick.compare': 'Compare',
  'quick.connect': 'Connect',
  'question.explain': 'Explain this excerpt in plain language.',
  'question.example': 'Give a concrete example that illustrates this excerpt.',
  'question.deep-dive': 'Analyze how this works, its trade-offs and potential edge cases.',
  'question.compare': 'Compare the numbered excerpts and explain why the key differences matter.',
  'question.connect': 'Explain how the numbered excerpts relate to each other.',

  'composer.placeholder': 'Ask a quick side question… (Enter to send, Shift+Enter for newline)',
  'composer.multiPlaceholder': 'Ask about these excerpts, e.g. "Compare #1 and #2"… (Enter to send)',
  'composer.followUpPlaceholder': 'Ask a follow-up…',
  'scope.title': 'Context',
  'scope.conversation': 'Chat + excerpts',
  'scope.selection': 'Excerpts only',
  'scope.required': 'Select an excerpt first',
  'scope.confirm': 'Switching clears side history and stops the current reply. Pending excerpts stay. Continue?',
  'scope.hint': 'Only excerpts, questions and follow-ups in this mode are sent',
  'composer.send': 'Send',
  'composer.stop': 'Stop',

  'action.pinSidebar': 'Pin to right sidebar',
  'action.popOut': 'Pop out to floating',
  'action.reset': 'Clear / New BTW',
  'action.autoLayout': 'Restore automatic layout',
  'action.resize': 'Resize (drag or use arrow keys, Home to reset)',
  'action.minimize': 'Minimize window',
  'action.restore': 'Expand window',
  'action.close': 'Close',
  'action.copy': 'Copy',
  'action.copied': 'Copied',
  'action.insertDraft': 'Insert to main composer',
  'action.insertedDraft': 'Inserted into main composer',
  'action.quotedMain': 'Quoted into main composer',
  'action.retry': 'Retry',
  'action.expandQuote': 'Expand',
  'action.collapseQuote': 'Collapse',

  'quote.label': 'Quoted excerpt',
  'quote.pendingLabel': 'Queued excerpts',
  'quote.clearAll': 'Clear',
  'quote.remove': 'Remove excerpt',
  'quote.stackHint': 'Highlight more text & click "Ask BTW" to stack excerpts',
  'quote.stackedToast': 'Added to BTW ({n} total)',
  'quote.duplicateToast': 'Excerpt already queued in BTW',
  'quote.limitToast': 'Maximum 8 excerpts per turn',

  'thinking.streaming': 'Thinking…',
  'thinking.done': 'Reasoning',
  'status.streaming': 'Generating…',
  'status.aborted': 'Generation stopped',
  'status.incomplete': 'Incomplete reply. Retry to continue. This answer is excluded from follow-ups.',
  'status.empty': 'Highlight text and click "Ask BTW", or type a side question below.',
  'status.emptyHint': 'Never interrupts or pollutes main chat; press ⌘J / Ctrl+J or /btw anytime.',

  'header.tooltip': 'Toggle BTW Side Ask (⌘J / Ctrl+J)',
  'sidebar.tabTitle': 'BTW Ask',
  'sidebar.guideTitle': 'BTW Side Ask',
  'sidebar.guideDesc': 'Isolated multi-turn follow-ups without polluting main context',
  'command.description': 'Ask a side question without polluting main chat',
  'code.copy': 'Copy code',
  'code.copied': 'Copied',
}

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    inlineBtw: InlineBtwLocaleKey
  }
}

export type TranslateFn = (key: InlineBtwLocaleKey, params?: Record<string, string | number>) => string

export function formatMessage(
  template: string,
  params?: Record<string, string | number>,
): string {
  if (!params) return template
  return template.replace(/\{(\w+)\}/g, (_, k: string) =>
    params[k] !== undefined ? String(params[k]) : `{${k}}`,
  )
}

export function fallbackTranslate(
  key: InlineBtwLocaleKey,
  params?: Record<string, string | number>,
): string {
  const dict =
    typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('zh') ? zh : en
  return formatMessage(dict[key], params)
}
