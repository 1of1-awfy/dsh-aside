window.__ModuleLoader__.load({
	id: "dsh-aside",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react_jsx_runtime = require("react/jsx-runtime");
		let react = require("react");
		let react_dom = require("react-dom");
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		// src/client/icons.tsx
		function Svg({ size = 16, className, children }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				width: size,
				height: size,
				viewBox: "0 0 16 16",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.5",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				className,
				"aria-hidden": "true",
				children
			});
		}
		function SparkleIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Svg, {
				...props,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M8 2.2 9.4 6.1 13.3 7.5 9.4 8.9 8 12.8 6.6 8.9 2.7 7.5 6.6 6.1Z" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					d: "M12.5 2.5v2M11.5 3.5h2",
					strokeWidth: "1.3"
				})]
			});
		}
		function CloseIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Svg, {
				...props,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4 4l8 8M12 4l-8 8" })
			});
		}
		function PanelRightIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Svg, {
				...props,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
					x: "2.2",
					y: "2.8",
					width: "11.6",
					height: "10.4",
					rx: "2"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M9.8 2.8v10.4" })]
			});
		}
		function PopOutIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Svg, {
				...props,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M9.5 3h3.5v3.5M13 3 7.8 8.2" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M11.5 9.2v2.3a1.5 1.5 0 0 1-1.5 1.5H4.5A1.5 1.5 0 0 1 3 11.5V6a1.5 1.5 0 0 1 1.5-1.5h2.3" })]
			});
		}
		function SendIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Svg, {
				...props,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					d: "M8 12.5V3.8M4.5 7.2 8 3.7l3.5 3.5",
					strokeWidth: "1.7"
				})
			});
		}
		function StopIcon({ size = 16, className }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				width: size,
				height: size,
				viewBox: "0 0 16 16",
				fill: "currentColor",
				className,
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
					x: "4",
					y: "4",
					width: "8",
					height: "8",
					rx: "1.8"
				})
			});
		}
		function CopyIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Svg, {
				...props,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
					x: "5.5",
					y: "5.5",
					width: "7.5",
					height: "7.5",
					rx: "1.5"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M10.5 5.5V4a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5" })]
			});
		}
		function CheckIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Svg, {
				...props,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					d: "M3.5 8.3 6.5 11.2 12.5 4.8",
					strokeWidth: "1.7"
				})
			});
		}
		function InsertDraftIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Svg, {
				...props,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M9.8 2.8 13.2 6.2 6.4 13H3v-3.4l6.8-6.8Z" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M8.5 13h4.8" })]
			});
		}
		function RetryIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Svg, {
				...props,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M13 8a5 5 0 1 1-1.4-3.5" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M13 3.2v2.6h-2.6" })]
			});
		}
		function ThinkIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Svg, {
				...props,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M8 2.3a4.2 4.2 0 0 0-2.4 7.7c.4.3.6.7.6 1.2v.3h3.6v-.3c0-.5.2-.9.6-1.2A4.2 4.2 0 0 0 8 2.3Z" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M6.5 13.5h3" })]
			});
		}
		function ChevronDownIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Svg, {
				...props,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4.2 6.2 8 10l3.8-3.8" })
			});
		}
		function ChevronRightIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Svg, {
				...props,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M6.2 4.2 10 8l-3.8 3.8" })
			});
		}
		function MinimizeIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Svg, {
				...props,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					d: "M3.5 8h9",
					strokeWidth: "1.6"
				})
			});
		}
		function QuoteIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Svg, {
				...props,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M3.2 7.5h3.2v3.3H3.2V7.5Zm0 0c0-2.1 1-3.3 2.8-3.8" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M9.6 7.5h3.2v3.3H9.6V7.5Zm0 0c0-2.1 1-3.3 2.8-3.8" })]
			});
		}
		function TrashIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Svg, {
				...props,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M3.2 4.5h9.6M6.2 4.5V3.3c0-.5.4-.8.8-.8h2c.4 0 .8.3.8.8v1.2" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4.5 4.5l.6 8c.1.6.5 1 1.1 1h3.6c.6 0 1-.4 1.1-1l.6-8" })]
			});
		}
		function LayoutIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Svg, {
				...props,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
					x: "1.5",
					y: "2.5",
					width: "13",
					height: "11",
					rx: "2"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M9 3v10M4 6h2M4 9h2" })]
			});
		}
		function GripIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Svg, {
				...props,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4 13l9-9m-4 9 4-4" })
			});
		}
		// src/protocol.ts
		/**
		* Shared wire protocol between the Host Cordis plugin and the Web UI client.
		* Zero Node-only or DOM-only imports so both bundles share one contract.
		*/
		const PLUGIN_NAME = "dsh-aside";
		const BTW_STREAM_PATH = "/api/dsh-aside/stream";
		const BTW_SIDEBAR_TAB_ID = "dsh-aside";
		// src/client/locales.ts
		/**
		* Bilingual locale dictionary (`zh` & `en`) for dsh-aside.
		*/
		const LOCALE_NS = "inlineBtw";
		const zh = {
			"brand.short": "BTW",
			"brand.title": "BTW 追问",
			"brand.subtitle": "隔离旁路 · 不污染主对话",
			"capsule.ask": "追问",
			"capsule.askTitle": "将选中内容引用到 BTW 旁路追问（⌘J / Ctrl+J）",
			"capsule.quote": "引用",
			"capsule.quoteTitle": "将选中内容直接引用到主对话框",
			"composer.placeholder": "输入你的旁路追问…（Enter 发送，Shift+Enter 换行）",
			"composer.multiPlaceholder": "针对以上引用提问，例如「对比 #1 和 #2」…（Enter 发送）",
			"composer.followUpPlaceholder": "继续追问…",
			"scope.title": "回答依据",
			"scope.conversation": "主对话与选文",
			"scope.selection": "仅选中片段",
			"scope.required": "请先选择一段原文",
			"scope.confirm": "切换会清空旁路历史并停止当前回答，保留待发选文。继续吗？",
			"scope.hint": "仅发送选文、问题与本模式的追问记录",
			"composer.send": "发送",
			"composer.stop": "停止",
			"action.pinSidebar": "钉到右侧边栏",
			"action.popOut": "浮窗打开",
			"action.reset": "清空 / 新开 BTW",
			"action.autoLayout": "恢复自动布局",
			"action.resize": "调整大小（拖动或使用方向键，Home 恢复自动布局）",
			"action.minimize": "收起浮窗",
			"action.restore": "展开浮窗",
			"action.close": "关闭",
			"action.copy": "复制",
			"action.copied": "已复制",
			"action.insertDraft": "填入主输入框",
			"action.insertedDraft": "已填入主输入框",
			"action.quotedMain": "已引用到主对话框",
			"action.retry": "重试",
			"action.expandQuote": "展开",
			"action.collapseQuote": "收起",
			"quote.label": "引用片段",
			"quote.locate": "定位原文",
			"quote.unavailable": "原文已变化或未加载，暂时无法定位。",
			"quote.pendingLabel": "已引用片段",
			"quote.clearAll": "清空",
			"quote.remove": "移除该引用",
			"quote.stackHint": "可继续划词点「追问」叠加多处引用",
			"quote.stackedToast": "已加入 BTW 引用（共 {n} 处）",
			"quote.duplicateToast": "该片段已在 BTW 引用列表中",
			"quote.limitToast": "单轮最多叠加 8 处引用",
			"thinking.streaming": "思考中…",
			"thinking.done": "思考过程",
			"status.streaming": "生成中…",
			"status.aborted": "已停止生成",
			"status.incomplete": "回答未完整生成，请重试。残缺内容不会带入下轮。",
			"status.empty": "划词点「追问」或在下方直接输入，即可在独立旁路中提问。",
			"status.emptyHint": "不打断也不污染主对话；快捷键 ⌘J / Ctrl+J 或 /btw 随时唤出。",
			"header.tooltip": "打开 / 关闭 BTW 追问（⌘J / Ctrl+J）",
			"sidebar.tabTitle": "BTW 追问",
			"sidebar.guideTitle": "BTW 划词追问",
			"sidebar.guideDesc": "隔离旁路多轮追问，不污染主会话上下文",
			"command.description": "发起旁路追问（不污染主对话上下文）",
			"code.copy": "复制代码",
			"code.copied": "已复制"
		};
		const en = {
			"brand.short": "BTW",
			"brand.title": "BTW Side Ask",
			"brand.subtitle": "Isolated side thread · main chat stays clean",
			"capsule.ask": "Ask BTW",
			"capsule.askTitle": "Quote selection into BTW side chat (⌘J / Ctrl+J)",
			"capsule.quote": "Quote",
			"capsule.quoteTitle": "Quote selection directly into the main composer",
			"composer.placeholder": "Ask a quick side question… (Enter to send, Shift+Enter for newline)",
			"composer.multiPlaceholder": "Ask about these excerpts, e.g. \"Compare #1 and #2\"… (Enter to send)",
			"composer.followUpPlaceholder": "Ask a follow-up…",
			"scope.title": "Context",
			"scope.conversation": "Chat + excerpts",
			"scope.selection": "Excerpts only",
			"scope.required": "Select an excerpt first",
			"scope.confirm": "Switching clears side history and stops the current reply. Pending excerpts stay. Continue?",
			"scope.hint": "Only excerpts, questions and follow-ups in this mode are sent",
			"composer.send": "Send",
			"composer.stop": "Stop",
			"action.pinSidebar": "Pin to right sidebar",
			"action.popOut": "Pop out to floating",
			"action.reset": "Clear / New BTW",
			"action.autoLayout": "Restore automatic layout",
			"action.resize": "Resize (drag or use arrow keys, Home to reset)",
			"action.minimize": "Minimize window",
			"action.restore": "Expand window",
			"action.close": "Close",
			"action.copy": "Copy",
			"action.copied": "Copied",
			"action.insertDraft": "Insert to main composer",
			"action.insertedDraft": "Inserted into main composer",
			"action.quotedMain": "Quoted into main composer",
			"action.retry": "Retry",
			"action.expandQuote": "Expand",
			"action.collapseQuote": "Collapse",
			"quote.label": "Quoted excerpt",
			"quote.locate": "Jump to source",
			"quote.unavailable": "The source has changed or is no longer loaded.",
			"quote.pendingLabel": "Queued excerpts",
			"quote.clearAll": "Clear",
			"quote.remove": "Remove excerpt",
			"quote.stackHint": "Highlight more text & click \"Ask BTW\" to stack excerpts",
			"quote.stackedToast": "Added to BTW ({n} total)",
			"quote.duplicateToast": "Excerpt already queued in BTW",
			"quote.limitToast": "Maximum 8 excerpts per turn",
			"thinking.streaming": "Thinking…",
			"thinking.done": "Reasoning",
			"status.streaming": "Generating…",
			"status.aborted": "Generation stopped",
			"status.incomplete": "Incomplete reply. Retry to continue. This answer is excluded from follow-ups.",
			"status.empty": "Highlight text and click \"Ask BTW\", or type a side question below.",
			"status.emptyHint": "Never interrupts or pollutes main chat; press ⌘J / Ctrl+J or /btw anytime.",
			"header.tooltip": "Toggle BTW Side Ask (⌘J / Ctrl+J)",
			"sidebar.tabTitle": "BTW Ask",
			"sidebar.guideTitle": "BTW Side Ask",
			"sidebar.guideDesc": "Isolated multi-turn follow-ups without polluting main context",
			"command.description": "Ask a side question without polluting main chat",
			"code.copy": "Copy code",
			"code.copied": "Copied"
		};
		function formatMessage(template, params) {
			if (!params) return template;
			return template.replace(/\{(\w+)\}/g, (_, k) => params[k] !== void 0 ? String(params[k]) : `{${k}}`);
		}
		function fallbackTranslate(key, params) {
			return formatMessage((typeof navigator !== "undefined" && navigator.language.toLowerCase().startsWith("zh") ? zh : en)[key], params);
		}
		// src/client/styles.ts
		/**
		* Native-feeling CSS stylesheet for dsh-aside, styled exclusively through
		* DeepSeek Harness `--dsw-*` design tokens with sensible fallbacks for light & dark mode.
		*/
		const STYLE_TAG_ID = `${PLUGIN_NAME}/styles.css`;
		const CSS_TEXT = `
@keyframes dsh-btw-pop {
  from {
    opacity: 0;
    transform: translateY(4px) scale(0.97);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes dsh-btw-pulse {
  0%, 100% { opacity: 0.35; transform: scale(0.88); }
  50% { opacity: 1; transform: scale(1); }
}

/* ── Selection Floating Capsule (2 actions: 追问 / 引用) ────────────── */

.dsh-btw-capsule {
  position: fixed;
  z-index: 975;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 4px;
  border-radius: 999px;
  background: var(--dsw-specific-menu, var(--dsw-alias-bg-layer-1, #ffffff));
  border: 0.5px solid var(--dsw-alias-border-l3, rgba(128, 128, 128, 0.25));
  box-shadow: var(--dsw-elevation-prominent, 0 10px 30px rgba(0, 0, 0, 0.18));
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  font-family: var(--dsw-font-family, system-ui, -apple-system, sans-serif);
  animation: dsh-btw-pop 120ms cubic-bezier(0.2, 0.8, 0.2, 1);
  user-select: none;
}

.dsh-btw-capsule-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 11px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: var(--dsw-alias-label-primary, #1f2329);
  font: inherit;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 120ms ease, color 120ms ease;
}

.dsh-btw-capsule-btn:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.12));
}

.dsh-btw-capsule-btn--primary {
  background: var(--dsw-alias-state-business-primary, #4d6bfe);
  color: #ffffff;
}

.dsh-btw-capsule-btn--primary:hover {
  background: var(--dsw-alias-state-business-primary, #4d6bfe);
  filter: brightness(1.08);
}

.dsh-btw-capsule-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.24);
  color: #ffffff;
}

.dsh-btw-capsule-kbd {
  font-size: 10.5px;
  opacity: 0.84;
  padding: 1px 4px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.18);
  font-weight: 500;
}

.dsh-btw-capsule-sep {
  width: 1px;
  height: 16px;
  margin: 0 2px;
  background: var(--dsw-alias-separator-primary, rgba(128, 128, 128, 0.22));
}

/* ── Single Floating BTW Card ───────────────────────────────────────── */

.dsh-btw-card {
  position: fixed;
  z-index: 960;
  box-sizing: border-box;
  container-type: inline-size;
  max-height: min(620px, calc(100vh - 32px));
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  background: var(--dsw-alias-bg-layer-1, #ffffff);
  color: var(--dsw-alias-label-primary, #1f2329);
  border: 0.5px solid var(--dsw-alias-border-l3, rgba(128, 128, 128, 0.25));
  box-shadow: var(--dsw-elevation-prominent, 0 14px 40px rgba(0, 0, 0, 0.22));
  font-family: var(--dsw-font-family, system-ui, -apple-system, sans-serif);
  overflow: hidden;
  animation: dsh-btw-pop 140ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

.dsh-btw-card--dragging {
  user-select: none;
  box-shadow: var(--dsw-elevation-prominent, 0 18px 48px rgba(0, 0, 0, 0.28));
}

.dsh-btw-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 12px 10px 14px;
  border-bottom: 0.5px solid var(--dsw-alias-separator-primary, rgba(128, 128, 128, 0.16));
  background: var(--dsw-alias-bg-base, transparent);
  touch-action: none;
  cursor: grab;
  flex-shrink: 0;
}

.dsh-btw-card--dragging .dsh-btw-card-header {
  cursor: grabbing;
}

.dsh-btw-card-title-group {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.dsh-btw-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 20px;
  padding: 0 7px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.02em;
  background: var(--dsw-alias-state-business-tertiary, rgba(77, 107, 254, 0.12));
  color: var(--dsw-alias-state-business-primary, #4d6bfe);
  flex-shrink: 0;
}

.dsh-btw-card-subtitle {
  font-size: 12px;
  color: var(--dsw-alias-label-tertiary, #737a86);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-btw-card-actions {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
}

.dsh-btw-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 26px;
  min-width: 26px;
  padding: 0 6px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #5a6270);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 120ms ease, color 120ms ease;
}

.dsh-btw-icon-btn:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.12));
  color: var(--dsw-alias-label-primary, #1f2329);
}

.dsh-btw-icon-btn:disabled {
  opacity: 0.36;
  cursor: default;
}

.dsh-btw-icon-btn--accent {
  color: var(--dsw-alias-state-business-primary, #4d6bfe);
}

.dsh-btw-live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--dsw-alias-state-business-primary, #4d6bfe);
  animation: dsh-btw-pulse 1.1s ease-in-out infinite;
  flex-shrink: 0;
}

/* ── Thread Body & Quotes ───────────────────────────────────────────── */

.dsh-btw-thread-shell {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
}

.dsh-btw-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.dsh-btw-empty {
  padding: 20px 10px 14px;
  text-align: center;
  color: var(--dsw-alias-label-secondary, #5a6270);
  font-size: 13px;
  line-height: 1.6;
}

.dsh-btw-empty-hint {
  margin-top: 6px;
  font-size: 12px;
  color: var(--dsw-alias-label-tertiary, #737a86);
}

.dsh-btw-quotes-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11px;
  font-weight: 500;
  color: var(--dsw-alias-label-tertiary, #737a86);
}

.dsh-btw-quotes-item {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  padding: 6px 8px;
  border-radius: 9px;
  border-left: 2.5px solid var(--dsw-alias-state-business-primary, #4d6bfe);
  background: var(--dsw-specific-bubble, var(--dsw-alias-bg-module-platform, rgba(128, 128, 128, 0.08)));
}

::highlight(dsh-btw-source) {
  background-color: #ffe085;
  color: #352505;
}

.dsh-btw-quote-index {
  font-family: inherit;
  cursor: pointer;
  border: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 22px;
  min-width: 32px;
  padding: 0 6px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  background: var(--dsw-alias-state-business-tertiary, rgba(77, 107, 254, 0.14));
  color: var(--dsw-alias-state-business-primary, #4d6bfe);
  flex-shrink: 0;
  margin-top: 1px;
}

.dsh-btw-quote-index::after { content: '↗'; margin-left: 2px; }
.dsh-btw-quote-index:hover {
  background: var(--dsw-alias-state-business-primary, #4d6bfe);
  color: white;
}
.dsh-btw-quote-index:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary, #4d6bfe);
  outline-offset: 1px;
}

.dsh-btw-quotes-item-body {
  flex: 1 1 auto;
  min-width: 0;
}

.dsh-btw-quote-text {
  font-size: 12.5px;
  line-height: 1.48;
  color: var(--dsw-alias-label-secondary, #4b5262);
  white-space: pre-wrap;
  word-break: break-word;
  margin: 0;
}

.dsh-btw-quote-text--clamped {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.dsh-btw-quote-toggle {
  border: none;
  background: transparent;
  padding: 0;
  color: var(--dsw-alias-state-business-primary, #4d6bfe);
  font: inherit;
  font-size: 11px;
  cursor: pointer;
}

.dsh-btw-quote-remove {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-tertiary, #737a86);
  cursor: pointer;
  flex-shrink: 0;
}

.dsh-btw-quote-remove:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.14));
  color: var(--dsw-alias-label-primary, #1f2329);
}

.dsh-btw-quote-hint {
  font-size: 11px;
  color: var(--dsw-alias-label-caption, #8c93a0);
  padding: 0 2px;
}

.dsh-btw-pending-bar {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px 12px 6px;
  border-top: 0.5px solid var(--dsw-alias-separator-primary, rgba(128, 128, 128, 0.14));
  background: var(--dsw-alias-bg-base, transparent);
  flex-shrink: 0;
}

.dsh-btw-pending-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
  max-height: 150px;
  overflow-y: auto;
}

/* ── Turn Cards ─────────────────────────────────────────────────────── */

.dsh-btw-turn {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dsh-btw-turn-quotes {
  align-self: flex-end;
  max-width: 92%;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dsh-btw-turn-quote-card {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  padding: 5px 8px;
  border-radius: 8px;
  border-left: 2.5px solid var(--dsw-alias-state-business-primary, #4d6bfe);
  background: var(--dsw-alias-bg-base, rgba(128, 128, 128, 0.07));
}

.dsh-btw-turn-q {
  align-self: flex-end;
  max-width: 90%;
  padding: 7px 11px;
  border-radius: 12px 12px 4px 12px;
  background: var(--dsw-specific-bubble, rgba(77, 107, 254, 0.1));
  color: var(--dsw-alias-label-primary, #1f2329);
  font-size: 13px;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-word;
}

.dsh-btw-thinking {
  border-radius: 10px;
  background: var(--dsw-alias-bg-base, rgba(128, 128, 128, 0.05));
  border: 0.5px solid var(--dsw-alias-border-l4, rgba(128, 128, 128, 0.16));
  overflow: hidden;
}

.dsh-btw-thinking-toggle {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border: none;
  background: transparent;
  color: var(--dsw-alias-label-tertiary, #737a86);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
  text-align: left;
}

.dsh-btw-thinking-toggle:hover {
  color: var(--dsw-alias-label-secondary, #5a6270);
}

.dsh-btw-thinking-body {
  padding: 0 10px 8px;
  font-size: 12px;
  line-height: 1.55;
  color: var(--dsw-alias-label-tertiary, #737a86);
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 180px;
  overflow-y: auto;
}

.dsh-btw-turn-a {
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--dsw-alias-label-primary, #1f2329);
  word-break: break-word;
}

.dsh-btw-streaming-row {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--dsw-alias-label-tertiary, #737a86);
  padding: 4px 0;
}

.dsh-btw-error {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 10px;
  background: rgba(220, 38, 38, 0.08);
  color: var(--dsw-alias-state-error-primary, #dc2626);
  font-size: 12.5px;
  line-height: 1.45;
}

.dsh-btw-turn-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 2px;
  flex-wrap: wrap;
}

.dsh-btw-turn-actions {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.dsh-btw-action-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  padding: 0 8px;
  border-radius: 7px;
  border: 0.5px solid var(--dsw-alias-border-l4, rgba(128, 128, 128, 0.2));
  background: transparent;
  color: var(--dsw-alias-label-secondary, #5a6270);
  font: inherit;
  font-size: 11.5px;
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease, border-color 120ms ease;
}

.dsh-btw-action-pill:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.1));
  color: var(--dsw-alias-label-primary, #1f2329);
}

.dsh-btw-action-pill--primary {
  border-color: var(--dsw-alias-state-business-tertiary, rgba(77, 107, 254, 0.25));
  color: var(--dsw-alias-state-business-primary, #4d6bfe);
}

.dsh-btw-action-pill--primary:hover {
  background: var(--dsw-alias-state-business-tertiary, rgba(77, 107, 254, 0.14));
  color: var(--dsw-alias-state-business-primary, #4d6bfe);
}

.dsh-btw-usage {
  font-size: 11px;
  color: var(--dsw-alias-label-caption, #8c93a0);
}

/* ── Composer Input ─────────────────────────────────────────────────── */

.dsh-btw-scope {
  display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between;
  padding:8px 12px; gap:6px; font-size:12px; flex-shrink:0;
}
.dsh-btw-scope > div {display:flex; padding:3px; border-radius:10px; background:rgba(128,128,128,.12)}
.dsh-btw-scope button {
  font:inherit; cursor:pointer; color:inherit; background:transparent;
  border:none; border-radius:7px; padding:5px 8px;
}
.dsh-btw-scope button[aria-pressed="true"] {
  background:var(--dsw-alias-bg-base, #fff); color:var(--dsw-alias-label-primary, #1e3456);
  font-weight:600; box-shadow:0 1px 3px rgba(0,0,0,.13);
}
.dsh-btw-scope small {flex-basis:100%; font-size:11px; opacity:.85}
.dsh-btw-composer {
  display: flex;
  align-items: flex-end;
  gap: 6px;
  padding: 10px 12px;
  border-top: 0.5px solid var(--dsw-alias-separator-primary, rgba(128, 128, 128, 0.16));
  background: var(--dsw-alias-bg-base, transparent);
  flex-shrink: 0;
}

.dsh-btw-textarea {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 36px;
  max-height: 120px;
  padding: 8px 11px;
  border-radius: 11px;
  border: 0.5px solid var(--dsw-alias-border-l3, rgba(128, 128, 128, 0.25));
  background: var(--dsw-specific-input-major, var(--dsw-alias-bg-layer-1, #ffffff));
  color: var(--dsw-alias-label-primary, #1f2329);
  font: inherit;
  font-size: 13px;
  line-height: 1.45;
  resize: none;
  outline: none;
  box-sizing: border-box;
  transition: border-color 120ms ease;
}

.dsh-btw-textarea::placeholder {
  color: var(--dsw-alias-label-caption, #8c93a0);
}

.dsh-btw-textarea:focus {
  border-color: var(--dsw-alias-state-business-primary, #4d6bfe);
}

.dsh-btw-submit-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: none;
  background: var(--dsw-alias-state-business-primary, #4d6bfe);
  color: #ffffff;
  cursor: pointer;
  flex-shrink: 0;
  transition: filter 120ms ease, opacity 120ms ease;
}

.dsh-btw-submit-btn:hover:not(:disabled) {
  filter: brightness(1.08);
}

.dsh-btw-submit-btn:disabled {
  opacity: 0.35;
  cursor: default;
}

.dsh-btw-submit-btn--stop {
  background: var(--dsw-alias-state-error-primary, #dc2626);
}

/* ── Inline Toast ───────────────────────────────────────────────────── */

.dsh-btw-toast {
  position: fixed;
  z-index: 980;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  padding: 7px 14px;
  border-radius: 999px;
  background: var(--dsw-specific-tip, #1f2329);
  color: #ffffff;
  font-family: var(--dsw-font-family, system-ui, -apple-system, sans-serif);
  font-size: 12.5px;
  font-weight: 500;
  box-shadow: var(--dsw-elevation-panel, 0 8px 24px rgba(0, 0, 0, 0.2));
  pointer-events: none;
  animation: dsh-btw-pop 120ms ease;
}

/* ── Right Sidebar Docked Tab ───────────────────────────────────────── */

.dsh-btw-sidebar {
  width: 100%;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: var(--dsw-alias-bg-base, transparent);
  color: var(--dsw-alias-label-primary, #1f2329);
  font-family: var(--dsw-font-family, system-ui, -apple-system, sans-serif);
}

.dsh-btw-sidebar-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  border-bottom: 0.5px solid var(--dsw-alias-separator-primary, rgba(128, 128, 128, 0.16));
  flex-shrink: 0;
}

.dsh-btw-tab-title {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  max-width: 100%;
}

.dsh-btw-tab-title-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ── Session Header Utility Button ──────────────────────────────────── */

.dsh-btw-header-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 28px;
  padding: 0 8px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #5a6270);
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease;
}

.dsh-btw-header-btn:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.12));
  color: var(--dsw-alias-label-primary, #1f2329);
}

.dsh-btw-header-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 999px;
  background: var(--dsw-alias-state-business-tertiary, rgba(77, 107, 254, 0.14));
  color: var(--dsw-alias-state-business-primary, #4d6bfe);
  font-size: 10.5px;
  font-weight: 600;
}

/* Keep the composer reachable while the answer and pending excerpts scroll independently. */
.dsh-btw-grip {
  position: absolute;
  right: 0;
  bottom: 0;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border: 0;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #667085);
  cursor: nwse-resize;
  touch-action: none;
}
.dsh-btw-grip:hover, .dsh-btw-grip:focus-visible { color: var(--dsw-alias-state-business-primary,#4d6bfe); }
.dsh-btw-grip:focus-visible { outline-offset: -3px; }
.dsh-btw-card:not([data-compact="true"]) .dsh-btw-composer { padding-right: 24px; }
.dsh-btw-card[data-compact="true"] .dsh-btw-card-header { cursor: default; touch-action: auto; }
.dsh-btw-card[data-collapsed="true"] .dsh-btw-card-header { border-bottom: 0; }
.dsh-btw-card[data-short="true"] .dsh-btw-card-header { padding: 5px 9px; }
.dsh-btw-card[data-short="true"] .dsh-btw-scroll { padding: 5px 10px; gap: 8px; }
.dsh-btw-card[data-short="true"] .dsh-btw-quote-hint,
.dsh-btw-card[data-short="true"] .dsh-btw-empty-hint,
.dsh-btw-card[data-short="true"] .dsh-btw-scroll:has(.dsh-btw-empty):has(+ .dsh-btw-pending-bar) { display:none; }
.dsh-btw-card[data-short="true"] .dsh-btw-pending-bar { gap: 2px; padding: 3px 10px; }
.dsh-btw-card[data-short="true"] .dsh-btw-pending-list { max-height: 44px; }
.dsh-btw-card[data-short="true"] .dsh-btw-textarea { max-height: 50px; }
.dsh-btw-card[data-short="true"] .dsh-btw-scope { gap: 1px; padding: 2px 10px; }
.dsh-btw-card[data-short="true"] .dsh-btw-composer { padding-block: 5px; }
.dsh-btw-card[data-compact="true"] .dsh-btw-thread-shell:has(.dsh-btw-empty):has(.dsh-btw-pending-bar) { flex: 0 0 auto; }
.dsh-btw-card[data-short="true"] .dsh-btw-empty { padding: 6px 4px; }
.dsh-btw-quotes-item, .dsh-btw-turn { flex-shrink: 0; }
@container (max-width: 415px) {
  .dsh-btw-card-actions .dsh-btw-icon-btn--accent span,
  .dsh-btw-turn-footer .dsh-btw-usage { display:none; }
}
@media (max-height: 480px) {
  .dsh-btw-card[data-compact="true"] .dsh-btw-scope small,
  .dsh-btw-card[data-compact="true"] .dsh-btw-quotes-header { display:none; }
  .dsh-btw-card[data-compact="true"] .dsh-btw-pending-list { max-height: 30px; }
  .dsh-btw-card[data-compact="true"] .dsh-btw-textarea { max-height: 36px; }
}
@media (prefers-reduced-motion: reduce) {
  .dsh-btw-capsule,
  .dsh-btw-card,
  .dsh-btw-toast,
  .dsh-btw-live-dot {
    animation: none;
  }
}
`;
		/**
		* Inject the plugin stylesheet into `document.head` once and return a Cordis disposer
		* that removes it cleanly on unload / HMR.
		*/
		function installStyles() {
			if (typeof document === "undefined") return () => {};
			const existing = document.querySelector(`style[data-plugin-css=${JSON.stringify(STYLE_TAG_ID)}]`);
			if (existing !== null) {
				existing.textContent = CSS_TEXT;
				return () => {
					existing.remove();
				};
			}
			const style = document.createElement("style");
			style.dataset.plugin = PLUGIN_NAME;
			style.dataset.pluginCss = STYLE_TAG_ID;
			style.textContent = CSS_TEXT;
			document.head.appendChild(style);
			return () => {
				style.remove();
			};
		}
		// src/client/layout.ts
		const key = "dsh-aside.layout.v1";
		function readLayout() {
			try {
				const { position, size, sidebar } = JSON.parse(window.localStorage.getItem(key) ?? "{}");
				const result = {};
				if (Number.isFinite(position?.x) && Number.isFinite(position?.y)) result.position = {
					x: position.x,
					y: position.y
				};
				if (Number.isFinite(size?.width) && Number.isFinite(size?.height)) result.size = {
					width: size.width,
					height: size.height
				};
				if (sidebar === true) result.sidebar = true;
				return result;
			} catch {
				return {};
			}
		}
		function saveLayout(layout) {
			try {
				const { position, size, sidebar } = layout;
				if (!position && !size && !sidebar) window.localStorage.removeItem(key);
				else window.localStorage.setItem(key, JSON.stringify({
					position,
					size,
					sidebar
				}));
			} catch {}
		}
		const compactView = (vp) => vp.width <= 680 || vp.height <= 540;
		function fitSize(size, vp) {
			return {
				width: Math.min(Math.max(340, Math.round(size.width)), vp.width - 16),
				height: Math.min(Math.max(320, Math.round(size.height)), vp.height - 16)
			};
		}
		// src/client/stream-client.ts
		/**
		* Carrier-neutral SSE fetch client for `/api/dsh-aside/stream`.
		*
		* Respects DSH's `__DSH_TRANSPORT__.fetch` hook (used by Electron Desktop / custom shells)
		* and falls back to `globalThis.fetch` (used by `dsh web` over loopback HTTP).
		*/
		function getTransportFetch() {
			const hook = globalThis.__DSH_TRANSPORT__?.fetch;
			if (typeof hook === "function") return hook;
			return globalThis.fetch.bind(globalThis);
		}
		/**
		* Parse incremental SSE text buffer into complete `BtwStreamEvent` frames plus
		* any trailing incomplete buffer.
		*/
		function consumeSseChunk(pending, chunkText) {
			const blocks = (pending + chunkText).replace(/\r\n/g, "\n").split("\n\n");
			const remainder = blocks.pop() ?? "";
			const events = [];
			for (const block of blocks) {
				const dataLines = [];
				for (const line of block.split("\n")) if (line.startsWith("data:")) dataLines.push(line.slice(5).trimStart());
				if (dataLines.length === 0) continue;
				const payload = dataLines.join("\n");
				try {
					const parsed = JSON.parse(payload);
					if (parsed && typeof parsed === "object" && "type" in parsed) events.push(parsed);
				} catch {}
			}
			return {
				events,
				remainder
			};
		}
		/**
		* Stream a BTW request over SSE, invoking `onEvent` as chunks arrive.
		*/
		async function fetchBtwStream(request, onEvent, signal) {
			const response = await getTransportFetch()(BTW_STREAM_PATH, {
				method: "POST",
				headers: {
					"content-type": "application/json",
					accept: "text/event-stream"
				},
				credentials: "same-origin",
				body: JSON.stringify(request),
				signal
			});
			if (!response.ok) {
				let message = `HTTP ${response.status}`;
				try {
					const json = await response.clone().json();
					if (typeof json.error === "string" && json.error.length > 0) message = json.error;
				} catch {
					try {
						const text = await response.text();
						if (text.trim().length > 0) message = text.trim();
					} catch {}
				}
				throw new Error(message);
			}
			if (!response.body) throw new Error("Response stream unavailable.");
			const reader = response.body.getReader();
			const decoder = new TextDecoder();
			let remainder = "";
			try {
				while (true) {
					const { value, done } = await reader.read();
					if (done) break;
					if (value) {
						const text = decoder.decode(value, { stream: true });
						const consumed = consumeSseChunk(remainder, text);
						remainder = consumed.remainder;
						for (const event of consumed.events) {
							onEvent(event);
							if (event.type === "done" || event.type === "error") return;
						}
					}
				}
				const tail = decoder.decode();
				if (tail.length > 0 || remainder.trim().length > 0) {
					const consumed = consumeSseChunk(remainder, `${tail}\n\n`);
					for (const event of consumed.events) onEvent(event);
				}
			} finally {
				try {
					await reader.cancel();
				} catch {}
			}
		}
		// src/client/store.ts
		/**
		* Single BTW conversation reactive state store per session.
		*
		* Guarantees:
		* 1. At most ONE BTW conversation exists per session.
		* 2. Floating card and Right Sidebar tab are strictly mutually exclusive (`mode: 'closed' | 'floating' | 'sidebar'`).
		* 3. Highlighting text offers two clean actions:
		*    - "追问" (`addQuoteToBtw`): stacks the excerpt into `pendingQuotes` for the sole BTW conversation and reveals it.
		*    - "引用" (`quoteToMainComposer`): formats and inserts the excerpt directly into the main composer.
		*/
		function makeId(prefix) {
			return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
		}
		function toBtwQuote(input) {
			return {
				id: makeId("q"),
				text: input.text.trim(),
				...input.source ? { source: input.source } : {},
				...input.context !== void 0 ? { context: input.context } : {}
			};
		}
		function buildFollowUpHistory(turns) {
			const history = [];
			for (const turn of turns) {
				if (turn.status !== "done") continue;
				if (turn.answer.trim().length === 0) continue;
				history.push({
					role: "user",
					text: turn.question,
					...turn.quotes.length > 0 ? { quotes: turn.quotes.map((q) => q.text) } : {}
				});
				history.push({
					role: "assistant",
					text: turn.answer
				});
			}
			return history;
		}
		function toSelectionPayloads(quotes) {
			return quotes.map((q) => ({
				text: q.text,
				...q.context !== void 0 ? { context: q.context } : {}
			}));
		}
		/** Format a highlighted excerpt as a clean Markdown blockquote for the main composer. */
		function formatMainQuoteInsertion(existingDraft, quoteText) {
			const lines = quoteText.trim().split(/\r?\n/).map((line) => `> ${line}`).join("\n");
			const trimmedDraft = existingDraft.trimEnd();
			if (trimmedDraft.length === 0) return `${lines}\n\n`;
			return `${trimmedDraft}\n\n${lines}\n\n`;
		}
		/** Format a BTW answer cleanly when inserting it into the main composer draft. */
		function formatDraftInsertion(existingDraft, answer, quoteTexts) {
			const cleanedAnswer = answer.trim();
			const quotes = typeof quoteTexts === "string" ? quoteTexts.trim().length > 0 ? [quoteTexts.trim()] : [] : (quoteTexts ?? []).map((q) => q.trim()).filter((q) => q.length > 0);
			let snippet = cleanedAnswer;
			if (quotes.length === 1) {
				const one = quotes[0].replace(/\s+/g, " ");
				snippet = `> ${one.slice(0, 120)}${one.length > 120 ? "…" : ""}\n\n${cleanedAnswer}`;
			} else if (quotes.length > 1) snippet = `${quotes.map((q, idx) => {
				const line = q.replace(/\s+/g, " ");
				return `> [#${idx + 1}] ${line.slice(0, 100)}${line.length > 100 ? "…" : ""}`;
			}).join("\n")}\n\n${cleanedAnswer}`;
			const trimmedDraft = existingDraft.trimEnd();
			if (trimmedDraft.length === 0) return snippet;
			return `${trimmedDraft}\n\n${snippet}`;
		}
		var BtwSessionStore = class {
			sessionId;
			deps;
			listeners = /* @__PURE__ */ new Set();
			activeController = null;
			mountedSidebarTabId = null;
			composerBridge = null;
			toastTimer = null;
			toastSeq = 0;
			disposed = false;
			state = {
				scope: "conversation",
				mode: "closed",
				turns: [],
				pendingQuotes: [],
				anchor: null,
				layout: readLayout(),
				questionDraft: "",
				toast: null
			};
			constructor(deps) {
				this.sessionId = deps.sessionId;
				this.deps = deps;
			}
			getSnapshot = () => this.state;
			subscribe = (listener) => {
				this.listeners.add(listener);
				return () => {
					this.listeners.delete(listener);
				};
			};
			commit(next) {
				if (this.disposed) return;
				this.state = next;
				for (const listener of this.listeners) listener();
			}
			updateTurn(turnId, updater) {
				let changed = false;
				const turns = this.state.turns.map((turn) => {
					if (turn.id !== turnId) return turn;
					changed = true;
					return updater(turn);
				});
				if (changed) this.commit({
					...this.state,
					turns
				});
			}
			setComposerBridge(bridge) {
				this.composerBridge = bridge;
			}
			canPinSidebar() {
				return this.deps.canPinSidebar?.() ?? false;
			}
			showToast(message) {
				if (this.toastTimer !== null) {
					clearTimeout(this.toastTimer);
					this.toastTimer = null;
				}
				const id = ++this.toastSeq;
				this.commit({
					...this.state,
					toast: {
						id,
						message
					}
				});
				this.toastTimer = setTimeout(() => {
					this.toastTimer = null;
					if (this.state.toast?.id === id) this.commit({
						...this.state,
						toast: null
					});
				}, 2200);
			}
			openingMode() {
				const narrow = typeof window !== "undefined" && compactView({
					width: window.innerWidth,
					height: window.innerHeight
				});
				return this.state.layout.sidebar && this.canPinSidebar() && !narrow ? "sidebar" : "floating";
			}
			setQuestionDraft(questionDraft) {
				this.commit({
					...this.state,
					questionDraft
				});
			}
			setLayout(layout) {
				saveLayout(layout);
				this.commit({
					...this.state,
					layout
				});
			}
			/** Open the sole BTW surface (reveals sidebar if already docked, otherwise opens floating). */
			open(anchor = null) {
				if (this.state.mode === "sidebar") {
					this.deps.openSidebarTab?.();
					return;
				}
				if (this.state.mode === "floating") return;
				const mode = this.openingMode();
				this.commit({
					...this.state,
					mode,
					anchor
				});
				if (mode === "sidebar") this.deps.openSidebarTab?.();
			}
			/** Toggle the BTW surface from the header button or `⌘J` without a selection. */
			toggle(anchor = null) {
				if (this.state.mode === "floating") {
					this.closeFloating();
					return;
				}
				if (this.state.mode === "sidebar") {
					if (this.mountedSidebarTabId !== null && this.deps.closeSidebarTab) this.deps.closeSidebarTab(this.mountedSidebarTabId);
					this.commit({
						...this.state,
						mode: "closed"
					});
					return;
				}
				this.open(anchor);
			}
			closeFloating() {
				if (this.state.mode !== "floating") return;
				this.commit({
					...this.state,
					mode: "closed"
				});
			}
			setDragPosition(pos) {
				this.setLayout({
					...this.state.layout,
					position: pos
				});
			}
			/** Switch the sole BTW conversation from floating card into the single Right Sidebar tab. */
			pinToSidebar() {
				const layout = {
					...this.state.layout,
					sidebar: true
				};
				saveLayout(layout);
				this.commit({
					...this.state,
					mode: "sidebar",
					layout
				});
				this.deps.openSidebarTab?.();
			}
			/** Switch the sole BTW conversation from Right Sidebar back to floating card. */
			popOutToFloating(closeTab) {
				const tabId = this.mountedSidebarTabId;
				this.mountedSidebarTabId = null;
				const layout = {
					...this.state.layout,
					sidebar: false
				};
				saveLayout(layout);
				this.commit({
					...this.state,
					mode: "floating",
					anchor: null,
					layout
				});
				if (closeTab) closeTab();
				else if (tabId !== null) this.deps.closeSidebarTab?.(tabId);
			}
			/** Called when the single native Right Sidebar BTW tab mounts. */
			onSidebarTabMounted(tabId) {
				this.mountedSidebarTabId = tabId;
				if (this.state.mode !== "sidebar") this.commit({
					...this.state,
					mode: "sidebar"
				});
			}
			/** Called when the native Right Sidebar BTW tab is closed (`tab.signal` aborts). */
			onSidebarTabClosed(tabId) {
				if (this.mountedSidebarTabId !== tabId) return;
				this.mountedSidebarTabId = null;
				if (this.state.mode === "sidebar") this.commit({
					...this.state,
					mode: "closed"
				});
			}
			/**
			* Action 1 ("追问"): Add highlighted text to the sole BTW conversation's pending quotes
			* and reveal/focus whichever BTW surface is active (sidebar if docked, else floating).
			*/
			addQuoteToBtw(quote, anchor = null) {
				const normalized = quote.text.trim();
				const targetMode = this.state.mode === "closed" ? this.openingMode() : this.state.mode;
				const reveal = (nextPending) => {
					this.commit({
						...this.state,
						mode: targetMode,
						pendingQuotes: [...nextPending],
						...this.state.mode === "closed" || !this.state.anchor ? { anchor } : {}
					});
					if (targetMode === "sidebar") this.deps.openSidebarTab?.();
				};
				if (this.state.pendingQuotes.some((q) => q.text === normalized)) {
					reveal(this.state.pendingQuotes);
					return {
						status: "duplicate",
						count: this.state.pendingQuotes.length
					};
				}
				if (this.state.pendingQuotes.length >= 8) {
					reveal(this.state.pendingQuotes);
					return {
						status: "limit",
						count: this.state.pendingQuotes.length
					};
				}
				const nextPending = [...this.state.pendingQuotes, toBtwQuote(quote)];
				reveal(nextPending);
				return {
					status: "added",
					count: nextPending.length
				};
			}
			/**
			* Action 2 ("引用"): Quote highlighted text directly into the main composer (does NOT open BTW).
			*/
			quoteToMainComposer(quoteText, toastMessage) {
				if (!this.composerBridge) return false;
				const next = formatMainQuoteInsertion(this.composerBridge.getDraft(), quoteText);
				this.composerBridge.setDraft(next);
				this.composerBridge.focus?.();
				this.showToast(toastMessage);
				return true;
			}
			removePendingQuote(quoteId) {
				const next = this.state.pendingQuotes.filter((q) => q.id !== quoteId);
				if (next.length === this.state.pendingQuotes.length) return;
				this.commit({
					...this.state,
					pendingQuotes: next
				});
			}
			clearPendingQuotes() {
				if (this.state.pendingQuotes.length === 0) return;
				this.commit({
					...this.state,
					pendingQuotes: []
				});
			}
			/** Clear/reset the sole BTW conversation while keeping the current window open. */
			resetConversation() {
				this.stop();
				this.commit({
					...this.state,
					turns: [],
					questionDraft: "",
					pendingQuotes: []
				});
			}
			setScope(scope) {
				if (scope === this.state.scope) return;
				this.stop();
				this.commit({
					...this.state,
					scope,
					turns: [],
					toast: null
				});
			}
			needsSelection() {
				return this.state.scope === "selection" && !this.state.pendingQuotes.length && !this.state.turns.some((turn) => turn.status === "done");
			}
			submitQuestion(question) {
				const trimmed = question.trim();
				if (!trimmed || this.needsSelection() || this.disposed) return;
				this.stop();
				const priorHistory = buildFollowUpHistory(this.state.turns);
				const turnQuotes = this.state.pendingQuotes;
				const newTurn = {
					id: makeId("turn"),
					question: trimmed,
					quotes: turnQuotes,
					reasoning: "",
					answer: "",
					status: "streaming",
					expandedReasoning: false
				};
				this.commit({
					...this.state,
					pendingQuotes: [],
					questionDraft: "",
					turns: [...this.state.turns, newTurn]
				});
				this.runStream(newTurn.id, trimmed, turnQuotes, priorHistory);
			}
			retryTurn(turnId) {
				const idx = this.state.turns.findIndex((t) => t.id === turnId);
				if (idx === -1) return;
				const target = this.state.turns[idx];
				this.stop();
				const priorHistory = buildFollowUpHistory(this.state.turns.slice(0, idx));
				this.updateTurn(turnId, (turn) => ({
					...turn,
					reasoning: "",
					answer: "",
					status: "streaming",
					error: void 0,
					incomplete: false,
					usage: void 0
				}));
				this.runStream(turnId, target.question, target.quotes, priorHistory);
			}
			runStream(turnId, question, quotes, history) {
				const controller = new AbortController();
				this.activeController = controller;
				const scope = this.state.scope;
				const selections = scope === "selection" ? quotes.map(({ text }) => ({ text })) : toSelectionPayloads(quotes);
				let settled = false;
				const handleEvent = (event) => {
					if (settled || this.disposed || this.activeController !== controller) return;
					settled = event.type === "done" || event.type === "error";
					switch (event.type) {
						case "meta":
							this.updateTurn(turnId, (turn) => ({
								...turn,
								provider: event.provider,
								model: event.model
							}));
							break;
						case "reasoning-delta":
							this.updateTurn(turnId, (turn) => ({
								...turn,
								reasoning: turn.reasoning + event.text
							}));
							break;
						case "text-delta":
							this.updateTurn(turnId, (turn) => ({
								...turn,
								answer: turn.answer + event.text
							}));
							break;
						case "usage":
							this.updateTurn(turnId, (turn) => ({
								...turn,
								usage: event.usage
							}));
							break;
						case "done":
							this.updateTurn(turnId, (turn) => turn.answer.trim() && event.finishKind === "stop" ? {
								...turn,
								status: "done"
							} : {
								...turn,
								status: "error",
								incomplete: true,
								error: "Incomplete answer"
							});
							break;
						case "error": this.updateTurn(turnId, (turn) => ({
							...turn,
							status: event.code === "ABORTED" ? "aborted" : "error",
							incomplete: event.code === "INCOMPLETE",
							error: event.code === "ABORTED" ? void 0 : event.message
						}));
					}
				};
				fetchBtwStream({
					sessionId: this.sessionId,
					scope,
					question,
					...selections.length === 1 ? { selection: selections[0] } : {},
					...selections.length > 0 ? { selections } : {},
					...history.length > 0 ? { history } : {}
				}, handleEvent, controller.signal).then(() => {
					if (this.activeController === controller) {
						this.activeController = null;
						this.updateTurn(turnId, (turn) => turn.status === "streaming" ? {
							...turn,
							status: "error",
							incomplete: true,
							error: "Incomplete stream"
						} : turn);
					}
				}).catch((error) => {
					if (this.disposed || this.activeController !== controller) return;
					this.activeController = null;
					if (settled) return;
					const message = error instanceof Error ? error.message : String(error);
					this.updateTurn(turnId, (turn) => ({
						...turn,
						status: "error",
						error: message
					}));
				});
			}
			stop() {
				const controller = this.activeController;
				if (controller) {
					this.activeController = null;
					controller.abort();
				}
				if (!this.state.turns.some((t) => t.status === "streaming")) return;
				this.commit({
					...this.state,
					turns: this.state.turns.map((turn) => turn.status === "streaming" ? {
						...turn,
						status: "aborted"
					} : turn)
				});
			}
			toggleReasoning(turnId) {
				this.updateTurn(turnId, (turn) => ({
					...turn,
					expandedReasoning: !turn.expandedReasoning
				}));
			}
			insertToMainComposer(answer, quoteTexts, toastMessage) {
				if (!this.composerBridge) return false;
				const next = formatDraftInsertion(this.composerBridge.getDraft(), answer, quoteTexts);
				this.composerBridge.setDraft(next);
				this.composerBridge.focus?.();
				this.showToast(toastMessage);
				return true;
			}
			dispose() {
				this.disposed = true;
				if (this.activeController) {
					this.activeController.abort();
					this.activeController = null;
				}
				if (this.toastTimer !== null) {
					clearTimeout(this.toastTimer);
					this.toastTimer = null;
				}
				this.listeners.clear();
			}
		};
		// src/client/quote-source.ts
		const highlightName = "dsh-btw-source";
		const duration = 2500;
		function conversationSession(el) {
			return el.closest("[data-conversation-session]")?.getAttribute("data-conversation-session") ?? null;
		}
		/** DOM offsets survive syntax highlighting that splits a code line into new text nodes. */
		function captureSource(range, limit) {
			const node = range.commonAncestorContainer;
			const block = (node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement)?.closest("p, pre, li, td, th, blockquote, [data-chat-turn], [data-chat-flow], [data-conversation-scroll]");
			const raw = range.toString();
			const exact = raw.trim().slice(0, limit);
			if (!block || !exact) return void 0;
			const before = range.cloneRange();
			before.selectNodeContents(block);
			before.setEnd(range.startContainer, range.startOffset);
			return {
				block: new WeakRef(block),
				session: conversationSession(block),
				offset: before.toString().length + raw.length - raw.trimStart().length,
				exact
			};
		}
		/** Never guess by searching the whole page: quotes and other turns can repeat the same text. */
		function resolveSource(source, sessionId) {
			const block = source.block.deref();
			if (!block?.isConnected || conversationSession(block) !== source.session) return null;
			if (source.session !== null && source.session !== sessionId) return null;
			if (!block.closest("[data-chat-turn], [data-chat-flow], [data-conversation-scroll]")) return null;
			const range = block.ownerDocument.createRange();
			const walker = block.ownerDocument.createTreeWalker(block, NodeFilter.SHOW_TEXT);
			const end = source.offset + source.exact.length;
			let pos = 0;
			for (let node = walker.nextNode(); node; node = walker.nextNode()) {
				const next = pos + node.length;
				if (pos <= source.offset && source.offset < next) range.setStart(node, source.offset - pos);
				if (end <= next) {
					range.setEnd(node, end - pos);
					return range.toString() === source.exact ? range : null;
				}
				pos = next;
			}
			return null;
		}
		/** Center the selected line even if its enclosing code block spans several screens. */
		function scrollToRange(range, card) {
			const start = range.startContainer.parentElement;
			start.scrollIntoView({
				block: "center",
				inline: "nearest",
				behavior: "instant"
			});
			const port = start.closest("[data-conversation-scroll]");
			const pre = start.closest("pre");
			if (pre && (pre.scrollWidth > pre.clientWidth || pre.scrollHeight > pre.clientHeight)) {
				const box = pre.getBoundingClientRect();
				const line = range.getClientRects()[0];
				pre.scrollBy({
					left: line.left < box.left || line.right > box.right ? line.left - box.left - 12 : 0,
					top: line.top - box.top - (pre.clientHeight - line.height) / 2,
					behavior: "instant"
				});
			}
			const bounds = port?.getBoundingClientRect();
			const line = range.getClientRects()[0];
			let top = Math.max(bounds?.top ?? 0, 0);
			let bottom = Math.min(bounds?.bottom ?? innerHeight, innerHeight);
			const composer = port?.querySelector("[data-composer-seat]")?.getBoundingClientRect();
			if (composer && composer.height && composer.bottom > top) bottom = Math.min(bottom, composer.top);
			if (card && line.right > card.left && line.left < card.right) {
				if (card.top - top >= bottom - card.bottom) bottom = Math.min(bottom, card.top);
				else top = Math.max(top, card.bottom);
			}
			if (bottom > top) (port ?? window).scrollBy({
				top: (line.top + line.bottom - top - bottom) / 2,
				behavior: "instant"
			});
		}
		/** Highlight without changing the user's selection or editing the host's React tree. */
		function revealSource(source, sessionId, card) {
			const range = resolveSource(source, sessionId);
			if (!range || !range.getClientRects().length) return null;
			scrollToRange(range, card);
			if (typeof Highlight === "undefined" || !globalThis.CSS?.highlights) {
				const animation = range.startContainer.parentElement.animate([{ backgroundColor: "#ffd666" }, { backgroundColor: "transparent" }], duration);
				return () => animation.cancel();
			}
			let mark = new Highlight(range);
			CSS.highlights.set(highlightName, mark);
			const clear = () => {
				if (CSS.highlights.get(highlightName) === mark) CSS.highlights.delete(highlightName);
				mark = null;
			};
			const timer = setTimeout(clear, duration);
			return () => {
				clearTimeout(timer);
				clear();
			};
		}
		// src/client/selection.ts
		/**
		* DOM selection extraction and viewport-safe floating geometry helpers.
		*/
		const MIN_SELECTION_LENGTH = 2;
		const MAX_SELECTION_TEXT = 4e3;
		const MAX_SURROUNDING_CONTEXT = 1800;
		function elementFromNode(node) {
			if (node === null) return null;
			if (node.nodeType === Node.ELEMENT_NODE) return node;
			return node.parentElement;
		}
		function isExcludedElement(el) {
			if (el === null) return true;
			if (el.closest("[data-dsh-btw-root]")) return true;
			if (el.closest("[data-composer-seat], [data-conversation-region=\"composer\"]")) return true;
			if (el.closest("[data-composer-card]")) return true;
			if (el.closest("[data-composer-input]")) return true;
			if (el.closest("textarea, input, select, [contenteditable=\"true\"], [role=\"dialog\"]")) return true;
			return false;
		}
		function findTranscriptAncestor(el) {
			if (el === null) return null;
			return el.closest("[data-chat-flow]") ?? el.closest("[data-conversation-scroll]") ?? el.closest("[data-chat-turn]");
		}
		function extractSurroundingContext(anchorEl, selectedText) {
			const container = anchorEl.closest("[data-chat-flow]") ?? anchorEl.closest("[data-chat-turn]") ?? anchorEl.closest("pre, blockquote, p, li, article");
			if (!container) return void 0;
			const full = (container.textContent ?? "").replace(/\s+/g, " ").trim();
			if (full.length === 0 || full === selectedText) return void 0;
			if (full.length <= MAX_SURROUNDING_CONTEXT) return full;
			const idx = full.indexOf(selectedText.slice(0, 64));
			if (idx === -1) return full.slice(0, MAX_SURROUNDING_CONTEXT);
			const half = Math.floor((MAX_SURROUNDING_CONTEXT - selectedText.length) / 2);
			const start = Math.max(0, idx - Math.max(200, half));
			const end = Math.min(full.length, start + MAX_SURROUNDING_CONTEXT);
			const slice = full.slice(start, end);
			return `${start > 0 ? "…" : ""}${slice}${end < full.length ? "…" : ""}`;
		}
		/**
		* Inspect the browser's current text selection and return a structured `ChatSelection`
		* if and only if the user highlighted readable text inside the conversation transcript.
		*/
		function extractChatSelection(win = window, sessionId) {
			const sel = win.getSelection();
			if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null;
			const text = sel.toString().trim();
			if (text.length < MIN_SELECTION_LENGTH) return null;
			const anchorEl = elementFromNode(sel.anchorNode);
			const focusEl = elementFromNode(sel.focusNode);
			if (isExcludedElement(anchorEl) || isExcludedElement(focusEl)) return null;
			const range = sel.getRangeAt(0);
			const transcriptEl = findTranscriptAncestor(elementFromNode(range.commonAncestorContainer));
			if (!transcriptEl) return null;
			const owner = conversationSession(transcriptEl);
			if (owner !== null && sessionId !== void 0 && owner !== sessionId) return null;
			let rawRect = range.getBoundingClientRect();
			if (rawRect.width === 0 && rawRect.height === 0) {
				const first = range.getClientRects()[0];
				if (!first) return null;
				rawRect = first;
			}
			if (rawRect.width === 0 && rawRect.height === 0) return null;
			const clippedText = text.slice(0, MAX_SELECTION_TEXT);
			const context = anchorEl ? extractSurroundingContext(anchorEl, clippedText) : void 0;
			return {
				text: clippedText,
				source: captureSource(range, MAX_SELECTION_TEXT),
				...context !== void 0 ? { context } : {},
				rect: {
					top: rawRect.top,
					left: rawRect.left,
					bottom: rawRect.bottom,
					right: rawRect.right,
					width: rawRect.width,
					height: rawRect.height
				}
			};
		}
		/**
		* Position the selection capsule right above (or below if near viewport top) the highlighted text.
		*/
		function computeCapsulePosition(anchor, capsule, viewport) {
			const margin = 10;
			const gap = 8;
			const centerX = anchor.left + anchor.width / 2;
			const x = Math.max(margin, Math.min(viewport.width - capsule.width - margin, centerX - capsule.width / 2));
			const aboveY = anchor.top - capsule.height - gap;
			const belowY = anchor.bottom + gap;
			const y = aboveY >= margin ? aboveY : Math.min(viewport.height - capsule.height - margin, Math.max(margin, belowY));
			return {
				x: Math.round(x),
				y: Math.round(y)
			};
		}
		/** Keep the selected line and the following line available for another drag. */
		function computeFloatingCardPosition(anchor, card, viewport) {
			const right = viewport.width - card.width;
			const bottom = viewport.height - card.height;
			if (!anchor) return clampCardPosition({
				x: right - 24,
				y: bottom - 96
			}, card, viewport);
			const gap = 12;
			const y = anchor.top - 56;
			if (right - 16 >= anchor.right + gap) return clampCardPosition({
				x: right - 16,
				y
			}, card, viewport);
			if (anchor.left >= card.width + gap + 16) return clampCardPosition({
				x: 16,
				y
			}, card, viewport);
			const above = anchor.top - gap - card.height;
			const below = anchor.bottom + Math.max(56, anchor.height * 2) + gap;
			return clampCardPosition({
				x: right / 2,
				y: above >= 8 || below > bottom - 8 && anchor.top > viewport.height - anchor.bottom ? 8 : bottom - 8
			}, card, viewport);
		}
		/** Keep the complete surface reachable even after a viewport change. */
		function clampCardPosition(point, card, viewport) {
			return {
				x: Math.max(8, Math.min(Math.round(point.x), viewport.width - card.width - 8)),
				y: Math.max(8, Math.min(Math.round(point.y), viewport.height - card.height - 8))
			};
		}
		// src/client/SelectionCapsule.tsx
		/**
		* Minimal 2-button floating action capsule anchored to the user's text selection inside chat:
		* - "追问 / Ask BTW" (`⌘J` / `Ctrl+J`): quotes/stacks the excerpt into the sole BTW conversation.
		* - "引用 / Quote": inserts the excerpt directly into the main composer as a Markdown blockquote.
		*/
		const isMac = typeof navigator !== "undefined" && /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent);
		function SelectionCapsule({ selection, pendingCount, t, onAskBtw, onQuoteToMain }) {
			const ref = (0, react.useRef)(null);
			const [pos, setPos] = (0, react.useState)(() => computeCapsulePosition(selection.rect, {
				width: 186,
				height: 38
			}, {
				width: typeof window !== "undefined" ? window.innerWidth : 1280,
				height: typeof window !== "undefined" ? window.innerHeight : 800
			}));
			(0, react.useLayoutEffect)(() => {
				const el = ref.current;
				if (!el) return;
				const rect = el.getBoundingClientRect();
				setPos(computeCapsulePosition(selection.rect, {
					width: rect.width || 186,
					height: rect.height || 38
				}, {
					width: window.innerWidth,
					height: window.innerHeight
				}));
			}, [selection.rect, pendingCount]);
			if (typeof document === "undefined") return null;
			return (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				ref,
				className: "dsh-btw-capsule",
				"data-dsh-btw-root": "capsule",
				role: "toolbar",
				"aria-label": t("brand.title"),
				style: {
					left: `${pos.x}px`,
					top: `${pos.y}px`
				},
				onMouseDown: (e) => {
					e.preventDefault();
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "dsh-btw-capsule-btn dsh-btw-capsule-btn--primary",
						title: t("capsule.askTitle"),
						onClick: () => onAskBtw(selection),
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SparkleIcon, { size: 13 }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("capsule.ask") }),
							pendingCount > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-btw-capsule-count",
								children: pendingCount
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-btw-capsule-kbd",
								children: isMac ? "⌘J" : "Ctrl+J"
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-btw-capsule-sep",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "dsh-btw-capsule-btn",
						title: t("capsule.quoteTitle"),
						onClick: () => onQuoteToMain(selection),
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(QuoteIcon, { size: 13 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("capsule.quote") })]
					})
				]
			}), document.body);
		}
		// src/client/BtwThreadView.tsx
		/**
		* Shared single-conversation BTW thread body, queued excerpts bar, and composer.
		* Rendered identically inside both the Floating Card and the Right Sidebar tab
		* (which are strictly mutually exclusive).
		*/
		function formatTokens(turn) {
			if (!turn.usage) return null;
			return `${turn.usage.totalTokens ?? turn.usage.inputTokens + turn.usage.outputTokens + (turn.usage.cacheReadTokens ?? 0)} tok`;
		}
		function BtwThreadView({ store, autoFocus = false, t, onEscapeEmpty }) {
			const state = (0, react.useSyncExternalStore)(store.subscribe, store.getSnapshot);
			const input = state.questionDraft;
			const [expandedQuotes, setExpandedQuotes] = (0, react.useState)({});
			const [copiedTurnId, setCopiedTurnId] = (0, react.useState)(null);
			const [insertedTurnId, setInsertedTurnId] = (0, react.useState)(null);
			const scrollRef = (0, react.useRef)(null);
			const textareaRef = (0, react.useRef)(null);
			const stickToBottomRef = (0, react.useRef)(true);
			const { turns, pendingQuotes } = state;
			const isStreaming = turns.some((turn) => turn.status === "streaming");
			const lastTurn = turns[turns.length - 1];
			const markdownLabels = (0, react.useMemo)(() => ({
				code: {
					copyLabel: t("code.copy"),
					copiedLabel: t("code.copied")
				},
				footnotes: "Footnotes"
			}), [t]);
			(0, react.useEffect)(() => {
				if (!autoFocus && !pendingQuotes.length) return;
				const el = textareaRef.current;
				if (!el) return;
				const raf = requestAnimationFrame(() => {
					el.focus();
				});
				return () => cancelAnimationFrame(raf);
			}, [autoFocus, pendingQuotes]);
			(0, react.useEffect)(() => {
				const el = textareaRef.current;
				if (!el) return;
				el.style.height = "auto";
				el.style.height = `${Math.min(120, Math.max(36, el.scrollHeight))}px`;
			}, [input]);
			(0, react.useEffect)(() => {
				const el = scrollRef.current;
				if (!el || !stickToBottomRef.current) return;
				el.scrollTop = el.scrollHeight;
			}, [
				turns.length,
				lastTurn?.answer,
				lastTurn?.reasoning,
				lastTurn?.status
			]);
			const handleScroll = (0, react.useCallback)(() => {
				const el = scrollRef.current;
				if (!el) return;
				const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
				stickToBottomRef.current = distanceFromBottom < 48;
			}, []);
			const handleSubmit = (0, react.useCallback)(() => {
				const trimmed = input.trim();
				if (!trimmed || isStreaming || store.needsSelection()) return;
				stickToBottomRef.current = true;
				store.submitQuestion(trimmed);
			}, [
				input,
				isStreaming,
				store
			]);
			const handleKeyDown = (0, react.useCallback)((e) => {
				if (e.nativeEvent.isComposing || e.keyCode === 229) return;
				if (e.key === "Enter" && !e.shiftKey) {
					e.preventDefault();
					handleSubmit();
					return;
				}
				if (e.key === "Escape" && input.length === 0 && onEscapeEmpty) {
					e.preventDefault();
					onEscapeEmpty();
				}
			}, [
				handleSubmit,
				input.length,
				onEscapeEmpty
			]);
			const handleCopy = (0, react.useCallback)((turn) => {
				(0, _deepseek_ai_dsh_client_ui_primitives.writeClipboard)(turn.answer).then((ok) => {
					if (!ok) return;
					setCopiedTurnId(turn.id);
					store.showToast(t("action.copied"));
					setTimeout(() => {
						setCopiedTurnId((curr) => curr === turn.id ? null : curr);
					}, 1600);
				});
			}, [store, t]);
			const handleInsertDraft = (0, react.useCallback)((turn) => {
				const relevantQuotes = turn.quotes.map((q) => q.text);
				if (!store.insertToMainComposer(turn.answer, relevantQuotes, t("action.insertedDraft"))) return;
				setInsertedTurnId(turn.id);
				setTimeout(() => {
					setInsertedTurnId((curr) => curr === turn.id ? null : curr);
				}, 1800);
			}, [store, t]);
			const toggleQuoteExpand = (id) => {
				setExpandedQuotes((prev) => ({
					...prev,
					[id]: !prev[id]
				}));
			};
			const clearSource = (0, react.useRef)(null);
			const empty = !pendingQuotes.length && !turns.length;
			(0, react.useEffect)(() => () => {
				clearSource.current?.();
				clearSource.current = null;
			}, [
				store,
				state.scope,
				empty
			]);
			function quoteNumber(source, index) {
				const label = `${t("quote.locate")} #${index + 1}`;
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "dsh-btw-quote-index",
					title: label,
					"aria-label": label,
					onClick: (event) => {
						clearSource.current?.();
						const card = event.currentTarget.closest(".dsh-btw-card")?.getBoundingClientRect();
						clearSource.current = source ? revealSource(source, store.sessionId, card) : null;
						if (!clearSource.current) store.showToast(t("quote.unavailable"));
					},
					children: ["#", index + 1]
				});
			}
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-btw-thread-shell",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						ref: scrollRef,
						className: "dsh-btw-scroll",
						onScroll: handleScroll,
						children: turns.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-btw-empty",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: t("status.empty") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dsh-btw-empty-hint",
								children: t("status.emptyHint")
							})]
						}) : turns.map((turn) => {
							const hasReasoning = turn.reasoning.trim().length > 0;
							const hasAnswer = turn.answer.trim().length > 0;
							const tokensLabel = formatTokens(turn);
							const settled = turn.status === "done" || turn.status === "aborted";
							return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-btw-turn",
								children: [
									turn.quotes.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "dsh-btw-turn-quotes",
										children: turn.quotes.map((q, qIdx) => {
											const isLong = q.text.length > 110 || q.text.split("\n").length > 2;
											const expanded = Boolean(expandedQuotes[q.id]);
											return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: "dsh-btw-turn-quote-card",
												title: q.text,
												children: [quoteNumber(q.source, qIdx), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
													className: "dsh-btw-quotes-item-body",
													children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
														className: `dsh-btw-quote-text${!expanded && isLong ? " dsh-btw-quote-text--clamped" : ""}`,
														children: q.text
													}), isLong && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
														type: "button",
														className: "dsh-btw-quote-toggle",
														onClick: () => toggleQuoteExpand(q.id),
														children: expanded ? t("action.collapseQuote") : t("action.expandQuote")
													})]
												})]
											}, q.id);
										})
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "dsh-btw-turn-q",
										children: turn.question
									}),
									hasReasoning && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dsh-btw-thinking",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "dsh-btw-thinking-toggle",
											"aria-expanded": turn.expandedReasoning,
											onClick: () => store.toggleReasoning(turn.id),
											children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ThinkIcon, { size: 13 }),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: turn.status === "streaming" && !hasAnswer ? t("thinking.streaming") : t("thinking.done") }),
												turn.expandedReasoning ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ChevronDownIcon, { size: 12 }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ChevronRightIcon, { size: 12 })
											]
										}), turn.expandedReasoning && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: "dsh-btw-thinking-body",
											children: turn.reasoning
										})]
									}),
									hasAnswer && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "dsh-btw-turn-a",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.MarkdownText, {
											text: turn.answer,
											streaming: turn.status === "streaming",
											labels: markdownLabels
										})
									}),
									turn.status === "streaming" && !hasAnswer && !hasReasoning && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dsh-btw-streaming-row",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dsh-btw-live-dot" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("status.streaming") })]
									}),
									turn.status === "error" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dsh-btw-error",
										role: "alert",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: turn.incomplete ? t("status.incomplete") : turn.error || "Request failed" }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "dsh-btw-action-pill",
											onClick: () => store.retryTurn(turn.id),
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(RetryIcon, { size: 12 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("action.retry") })]
										})]
									}),
									settled && (hasAnswer || turn.status === "aborted") && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dsh-btw-turn-footer",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "dsh-btw-turn-actions",
											children: [hasAnswer && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
												type: "button",
												className: "dsh-btw-action-pill dsh-btw-action-pill--primary",
												onClick: () => handleInsertDraft(turn),
												children: [insertedTurnId === turn.id ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CheckIcon, { size: 12 }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(InsertDraftIcon, { size: 12 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: insertedTurnId === turn.id ? t("action.insertedDraft") : t("action.insertDraft") })]
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
												type: "button",
												className: "dsh-btw-action-pill",
												onClick: () => handleCopy(turn),
												children: [copiedTurnId === turn.id ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CheckIcon, { size: 12 }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CopyIcon, { size: 12 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: copiedTurnId === turn.id ? t("action.copied") : t("action.copy") })]
											})] }), turn.status === "aborted" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
												type: "button",
												className: "dsh-btw-action-pill",
												onClick: () => store.retryTurn(turn.id),
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(RetryIcon, { size: 12 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("action.retry") })]
											})]
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dsh-btw-usage",
											children: turn.status === "aborted" ? t("status.aborted") : [turn.model, tokensLabel].filter(Boolean).join(" / ")
										})]
									})
								]
							}, turn.id);
						})
					}),
					pendingQuotes.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-btw-pending-bar",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-btw-quotes-header",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [t("quote.pendingLabel"), pendingQuotes.length > 1 ? ` (${pendingQuotes.length})` : ""] }), pendingQuotes.length > 1 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dsh-btw-quote-toggle",
									onClick: () => store.clearPendingQuotes(),
									children: t("quote.clearAll")
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dsh-btw-pending-list",
								children: pendingQuotes.map((q, idx) => {
									const isLong = q.text.length > 110 || q.text.split("\n").length > 2;
									const expanded = Boolean(expandedQuotes[q.id]);
									return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dsh-btw-quotes-item",
										title: q.text,
										children: [
											quoteNumber(q.source, idx),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: "dsh-btw-quotes-item-body",
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
													className: `dsh-btw-quote-text${!expanded && isLong ? " dsh-btw-quote-text--clamped" : ""}`,
													children: q.text
												}), isLong && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: "dsh-btw-quote-toggle",
													onClick: () => toggleQuoteExpand(q.id),
													children: expanded ? t("action.collapseQuote") : t("action.expandQuote")
												})]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												className: "dsh-btw-quote-remove",
												title: t("quote.remove"),
												"aria-label": t("quote.remove"),
												onClick: () => store.removePendingQuote(q.id),
												children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CloseIcon, { size: 11 })
											})
										]
									}, q.id);
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dsh-btw-quote-hint",
								children: t("quote.stackHint")
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-btw-scope",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("scope.title") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								role: "group",
								"aria-label": t("scope.title"),
								children: ["conversation", "selection"].map((scope) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-pressed": scope === state.scope,
									onClick: () => {
										if (scope === state.scope) return;
										if (!turns.length || window.confirm(t("scope.confirm"))) store.setScope(scope);
									},
									children: scope === "selection" ? t("scope.selection") : t("scope.conversation")
								}, scope))
							}),
							state.scope === "selection" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", {
								role: "status",
								children: store.needsSelection() ? t("scope.required") : t("scope.hint")
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-btw-composer",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
							ref: textareaRef,
							"aria-label": t("composer.placeholder"),
							className: "dsh-btw-textarea",
							rows: 1,
							value: input,
							placeholder: pendingQuotes.length > 1 ? t("composer.multiPlaceholder") : turns.length > 0 ? t("composer.followUpPlaceholder") : t("composer.placeholder"),
							onChange: (e) => store.setQuestionDraft(e.target.value),
							onKeyDown: handleKeyDown
						}), isStreaming ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dsh-btw-submit-btn dsh-btw-submit-btn--stop",
							"aria-label": t("composer.stop"),
							title: t("composer.stop"),
							onClick: () => store.stop(),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StopIcon, { size: 14 })
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dsh-btw-submit-btn",
							"aria-label": t("composer.send"),
							title: t("composer.send"),
							disabled: input.trim().length === 0 || store.needsSelection(),
							onClick: handleSubmit,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SendIcon, { size: 15 })
						})]
					})
				]
			});
		}
		// src/client/BtwFloatingCard.tsx
		/** A single floating surface. Pointer capture keeps drags local to the card. */
		function viewport() {
			return {
				width: window.innerWidth,
				height: window.innerHeight
			};
		}
		function BtwFloatingCard({ store, t }) {
			return (0, react.useSyncExternalStore)(store.subscribe, store.getSnapshot).mode === "floating" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FloatingSurface, {
				store,
				t
			}) : null;
		}
		function FloatingSurface({ store, t }) {
			const state = (0, react.useSyncExternalStore)(store.subscribe, store.getSnapshot);
			const cardRef = (0, react.useRef)(null);
			const [vp, setVp] = (0, react.useState)(viewport);
			const [height, setHeight] = (0, react.useState)(380);
			const [collapsed, setCollapsed] = (0, react.useState)(false);
			const [gesture, setGesture] = (0, react.useState)(null);
			const compact = compactView(vp);
			const layout = gesture?.preview ?? state.layout;
			const size = !compact && layout.size ? fitSize(layout.size, vp) : null;
			const width = size?.width ?? Math.min(compact ? 440 : 468, vp.width - 16);
			const box = {
				width,
				height
			};
			const auto = compact && !state.anchor ? {
				x: Math.round((vp.width - width) / 2),
				y: vp.height - height - 8
			} : computeFloatingCardPosition(state.anchor, box, vp);
			const manual = !compact && layout.position && clampCardPosition(layout.position, box, vp);
			const a = state.anchor;
			const obstructs = manual && a && manual.x < a.right + 12 && manual.x + width > a.left - 12 && manual.y < a.bottom + 60 && manual.y + height > a.top;
			const pos = manual && (!obstructs || gesture || !state.pendingQuotes.length) ? manual : auto;
			(0, react.useLayoutEffect)(() => {
				const el = cardRef.current;
				const measure = () => setHeight(el.offsetHeight);
				const resize = () => {
					setVp(viewport());
					setGesture(null);
					measure();
				};
				measure();
				const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
				observer?.observe(el);
				window.addEventListener("resize", resize);
				return () => {
					observer?.disconnect();
					window.removeEventListener("resize", resize);
				};
			}, []);
			(0, react.useLayoutEffect)(() => {
				if (state.pendingQuotes.length) setCollapsed(false);
			}, [state.pendingQuotes]);
			const start = (e, resize) => {
				if (compact || gesture || e.button !== 0 || !e.isPrimary) return;
				if (!resize && e.target.closest("button")) return;
				e.preventDefault();
				e.currentTarget.setPointerCapture(e.pointerId);
				setGesture({
					id: e.pointerId,
					x: e.clientX,
					y: e.clientY,
					box: cardRef.current.getBoundingClientRect(),
					resize,
					preview: state.layout
				});
			};
			const move = (e) => {
				if (!gesture || gesture.id !== e.pointerId) return;
				const dx = e.clientX - gesture.x;
				const dy = e.clientY - gesture.y;
				const b = gesture.box;
				const preview = gesture.resize ? {
					...state.layout,
					size: fitSize({
						width: b.width + dx,
						height: b.height + dy
					}, vp),
					position: {
						x: b.left,
						y: b.top
					}
				} : {
					...state.layout,
					position: clampCardPosition({
						x: b.left + dx,
						y: b.top + dy
					}, b, vp)
				};
				setGesture({
					...gesture,
					preview
				});
			};
			const finish = (e) => {
				if (!gesture || gesture.id !== e.pointerId) return;
				if (e.type === "pointerup" && state.layout !== gesture.preview) store.setLayout(gesture.preview);
				setGesture(null);
			};
			const reset = () => {
				setGesture(null);
				setCollapsed(false);
				store.setLayout({});
			};
			const minimizeLabel = t(collapsed ? "action.restore" : "action.minimize");
			const dragging = gesture !== null;
			const streaming = state.turns.some((turn) => turn.status === "streaming");
			const hasContent = state.turns.length > 0 || state.pendingQuotes.length > 0 || Boolean(state.questionDraft);
			const canPin = store.canPinSidebar();
			const headerSubtitle = state.turns.length > 0 ? state.turns[0].question.replace(/\s+/g, " ").slice(0, 32) : state.pendingQuotes.length > 0 ? state.pendingQuotes[0].text.replace(/\s+/g, " ").slice(0, 32) : t("brand.subtitle");
			return (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				ref: cardRef,
				className: `dsh-btw-card${dragging ? " dsh-btw-card--dragging" : ""}`,
				"data-dsh-btw-root": "card",
				role: "dialog",
				"data-compact": compact,
				"data-collapsed": collapsed,
				"data-short": compact || size && size.height < 480 || void 0,
				onPointerMove: move,
				onPointerUp: finish,
				onLostPointerCapture: finish,
				onPointerCancel: finish,
				"aria-label": t("brand.title"),
				style: {
					left: pos.x,
					top: pos.y,
					width,
					height: collapsed ? "auto" : size?.height,
					maxHeight: compact ? Math.min(350, Math.floor(vp.height / 2)) : size ? vp.height - 16 : void 0
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-btw-card-header",
						onPointerDown: (e) => start(e, false),
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-btw-card-title-group",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "dsh-btw-badge",
								children: [streaming ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dsh-btw-live-dot" }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SparkleIcon, { size: 11 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("brand.short") })]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-btw-card-subtitle",
								title: headerSubtitle,
								children: headerSubtitle
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-btw-card-actions",
							children: [
								!compact && (state.layout.size || state.layout.position) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dsh-btw-icon-btn",
									"aria-label": t("action.autoLayout"),
									title: t("action.autoLayout"),
									onClick: reset,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LayoutIcon, { size: 15 })
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dsh-btw-icon-btn",
									title: minimizeLabel,
									"aria-label": minimizeLabel,
									"aria-expanded": !collapsed,
									onClick: () => setCollapsed(!collapsed),
									children: collapsed ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ChevronDownIcon, { size: 15 }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MinimizeIcon, { size: 15 })
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dsh-btw-icon-btn",
									title: t("action.reset"),
									"aria-label": t("action.reset"),
									disabled: !hasContent,
									onClick: () => store.resetConversation(),
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TrashIcon, { size: 14 })
								}),
								canPin && !compact && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "dsh-btw-icon-btn dsh-btw-icon-btn--accent",
									title: t("action.pinSidebar"),
									"aria-label": t("action.pinSidebar"),
									onClick: () => store.pinToSidebar(),
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PanelRightIcon, { size: 14 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("action.pinSidebar") })]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dsh-btw-icon-btn",
									title: t("action.close"),
									"aria-label": t("action.close"),
									onClick: () => store.closeFloating(),
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CloseIcon, { size: 14 })
								})
							]
						})]
					}),
					!collapsed && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(BtwThreadView, {
						store,
						autoFocus: true,
						t,
						onEscapeEmpty: () => store.closeFloating()
					}),
					!compact && !collapsed && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: "dsh-btw-grip",
						title: t("action.resize"),
						"aria-label": t("action.resize"),
						onPointerDown: (e) => start(e, true),
						onKeyDown: (e) => {
							if (e.key === "Home") {
								e.preventDefault();
								reset();
								return;
							}
							const dx = e.key === "ArrowRight" ? 16 : e.key === "ArrowLeft" ? -16 : 0;
							const dy = e.key === "ArrowDown" ? 16 : e.key === "ArrowUp" ? -16 : 0;
							if (!dx && !dy) return;
							e.preventDefault();
							store.setLayout({
								position: pos,
								size: fitSize({
									width: width + dx,
									height: height + dy
								}, vp)
							});
						},
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(GripIcon, { size: 14 })
					})
				]
			}), document.body);
		}
		// src/client/BtwOverlayHost.tsx
		/**
		* Per-session overlay controller mounted in `conversation.input.overlay`.
		*
		* Responsibilities:
		* 1. Bridges DSH's `inputActions.setDraft` & live draft text into `BtwSessionStore`.
		* 2. Watches text selections inside the chat transcript and renders the 2-button
		*    `SelectionCapsule` ("追问" -> BTW, "引用" -> Main Composer).
		* 3. Handles shortcuts:
		*    - `⌘J` / `Ctrl+J`: quote current selection into BTW (or toggle BTW window).
		*    - `Esc`: close floating BTW card when active.
		* 4. Renders the single `BtwFloatingCard` (when `mode === 'floating'`) plus toast feedback.
		*/
		function BtwOverlayHost({ inputActions, useInput, t: slotT, store }) {
			const t = (0, react.useCallback)((key, params) => {
				if (slotT) return formatMessage(slotT(key), params);
				return fallbackTranslate(key, params);
			}, [slotT]);
			const draft = useInput((s) => s.draft);
			const draftRef = (0, react.useRef)(draft);
			draftRef.current = draft;
			const state = (0, react.useSyncExternalStore)(store.subscribe, store.getSnapshot);
			const [selection, setSelection] = (0, react.useState)(null);
			(0, react.useEffect)(() => {
				store.setComposerBridge({
					setDraft: (text) => inputActions.setDraft(text),
					getDraft: () => draftRef.current,
					focus: () => {
						document.querySelector("[data-composer-card] [contenteditable=\"true\"], [data-composer-input] [contenteditable=\"true\"], [data-composer-card] textarea")?.focus();
					}
				});
				return () => {
					store.setComposerBridge(null);
				};
			}, [store, inputActions]);
			(0, react.useEffect)(() => {
				setSelection(null);
				let timer = null;
				const refreshSelection = () => {
					if (timer !== null) clearTimeout(timer);
					timer = setTimeout(() => {
						timer = null;
						setSelection(extractChatSelection(window, store.sessionId));
					}, 24);
				};
				const onMouseDown = (e) => {
					if (e.target?.closest("[data-dsh-btw-root=\"capsule\"]")) return;
					setSelection(null);
				};
				const onSelectionChange = () => {
					const sel = window.getSelection();
					if (!sel || sel.isCollapsed) setSelection(null);
				};
				const onScroll = () => {
					setSelection(null);
				};
				document.addEventListener("mouseup", refreshSelection);
				document.addEventListener("keyup", refreshSelection);
				document.addEventListener("mousedown", onMouseDown);
				document.addEventListener("selectionchange", onSelectionChange);
				window.addEventListener("scroll", onScroll, true);
				return () => {
					if (timer !== null) clearTimeout(timer);
					document.removeEventListener("mouseup", refreshSelection);
					document.removeEventListener("keyup", refreshSelection);
					document.removeEventListener("mousedown", onMouseDown);
					document.removeEventListener("selectionchange", onSelectionChange);
					window.removeEventListener("scroll", onScroll, true);
				};
			}, [store]);
			const clearNativeSelection = () => {
				try {
					window.getSelection()?.removeAllRanges();
				} catch {}
			};
			const handleAskBtw = (0, react.useCallback)((sel) => {
				setSelection(null);
				clearNativeSelection();
				const res = store.addQuoteToBtw({
					text: sel.text,
					source: sel.source,
					...sel.context !== void 0 ? { context: sel.context } : {}
				}, sel.rect);
				if (res.status === "added" && res.count > 1) store.showToast(t("quote.stackedToast", { n: res.count }));
				else if (res.status === "duplicate") store.showToast(t("quote.duplicateToast"));
				else if (res.status === "limit") store.showToast(t("quote.limitToast"));
			}, [store, t]);
			const handleQuoteToMain = (0, react.useCallback)((sel) => {
				setSelection(null);
				clearNativeSelection();
				store.quoteToMainComposer(sel.text, t("action.quotedMain"));
			}, [store, t]);
			(0, react.useEffect)(() => {
				const onKeyDown = (e) => {
					if (e.isComposing) return;
					if (e.key === "Escape" && store.getSnapshot().mode === "floating") {
						const active = document.activeElement;
						if (active && active.closest("[data-dsh-btw-root=\"card\"] textarea")) return;
						store.closeFloating();
						return;
					}
					if (!(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return;
					if (e.key.toLowerCase() !== "j") return;
					e.preventDefault();
					const liveSelection = extractChatSelection(window);
					if (liveSelection) {
						const owner = liveSelection.source?.session;
						if (owner && owner !== store.sessionId) return;
						handleAskBtw(liveSelection);
						return;
					}
					store.toggle(null);
				};
				window.addEventListener("keydown", onKeyDown);
				return () => window.removeEventListener("keydown", onKeyDown);
			}, [store, handleAskBtw]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				selection !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SelectionCapsule, {
					selection,
					pendingCount: state.pendingQuotes.length,
					t,
					onAskBtw: handleAskBtw,
					onQuoteToMain: handleQuoteToMain
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(BtwFloatingCard, {
					store,
					t
				}),
				state.toast !== null && typeof document !== "undefined" && (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-btw-toast",
					"data-dsh-btw-root": "toast",
					role: "status",
					"aria-live": "polite",
					children: state.toast.message
				}), document.body)
			] });
		}
		// src/client/BtwHeaderButton.tsx
		/**
		* Compact session-header utility button for toggling the sole BTW window
		* (floating card or Right Sidebar tab) and showing live turn / streaming state.
		*/
		function BtwHeaderButton({ t: slotT, store }) {
			const state = (0, react.useSyncExternalStore)(store.subscribe, store.getSnapshot);
			const t = slotT ?? fallbackTranslate;
			const badgeCount = state.turns.length > 0 ? state.turns.length : state.pendingQuotes.length;
			const anyStreaming = state.turns.some((turn) => turn.status === "streaming");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "dsh-btw-header-btn",
				"data-dsh-btw-root": "header-btn",
				title: t("header.tooltip"),
				"aria-label": t("header.tooltip"),
				"aria-pressed": state.mode !== "closed",
				onClick: () => store.toggle(null),
				children: [
					anyStreaming ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dsh-btw-live-dot" }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SparkleIcon, { size: 14 }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("brand.short") }),
					badgeCount > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-btw-header-count",
						children: badgeCount
					})
				]
			});
		}
		// src/client/BtwSidebarTab.tsx
		/**
		* Single native Right Sidebar tab (`sidebar.right.pane.tab`) and live chip title
		* (`sidebar.right.pane.tab.title`) for the session's sole BTW conversation.
		*
		* Mounting this tab switches the store to `mode: 'sidebar'` (closing any floating card);
		* clicking "浮窗打开" closes this sidebar tab and switches back to `mode: 'floating'`.
		*/
		/** Live chip title for the single Right Sidebar BTW tab. */
		function BtwSidebarTabTitle({ useTabInfo, t: slotT, store }) {
			const state = (0, react.useSyncExternalStore)(store.subscribe, store.getSnapshot);
			useTabInfo();
			const t = slotT ?? fallbackTranslate;
			const streaming = state.turns.some((turn) => turn.status === "streaming");
			const label = t("sidebar.tabTitle");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: "dsh-btw-tab-title",
				title: label,
				children: [streaming ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dsh-btw-live-dot" }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SparkleIcon, { size: 13 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dsh-btw-tab-title-text",
					children: label
				})]
			});
		}
		/** Single Right Sidebar tab body synced strictly with `BtwSessionStore`. */
		function BtwSidebarTab({ useTabInfo, t: slotT, store }) {
			const state = (0, react.useSyncExternalStore)(store.subscribe, store.getSnapshot);
			const { tab } = useTabInfo();
			const tabId = String(tab.id);
			const tabSignal = tab.signal;
			const tabActions = tab.actions;
			const t = slotT ?? fallbackTranslate;
			(0, react.useEffect)(() => {
				store.onSidebarTabMounted(tabId);
			}, [tabId, store]);
			(0, react.useEffect)(() => {
				const onAbort = () => {
					store.onSidebarTabClosed(tabId);
				};
				if (tabSignal.aborted) {
					onAbort();
					return;
				}
				tabSignal.addEventListener("abort", onAbort, { once: true });
				return () => {
					tabSignal.removeEventListener("abort", onAbort);
				};
			}, [
				tabId,
				tabSignal,
				store
			]);
			const streaming = state.turns.some((turn) => turn.status === "streaming");
			const hasContent = state.turns.length > 0 || state.pendingQuotes.length > 0 || Boolean(state.questionDraft);
			const headerLabel = state.turns.length > 0 ? state.turns[0].question.replace(/\s+/g, " ").slice(0, 32) : state.pendingQuotes.length > 0 ? state.pendingQuotes[0].text.replace(/\s+/g, " ").slice(0, 32) : t("brand.subtitle");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-btw-sidebar",
				"data-dsh-btw-root": "sidebar",
				"data-btw-sidebar-tab": tabId,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-btw-sidebar-toolbar",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-btw-card-title-group",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: "dsh-btw-badge",
							children: [streaming ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dsh-btw-live-dot" }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SparkleIcon, { size: 11 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("brand.short") })]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-btw-card-subtitle",
							title: headerLabel,
							children: headerLabel
						})]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-btw-card-actions",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dsh-btw-icon-btn",
							title: t("action.reset"),
							"aria-label": t("action.reset"),
							disabled: !hasContent,
							onClick: () => store.resetConversation(),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TrashIcon, { size: 14 })
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "dsh-btw-icon-btn",
							title: t("action.popOut"),
							"aria-label": t("action.popOut"),
							onClick: () => {
								store.popOutToFloating(() => tabActions.close());
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PopOutIcon, { size: 14 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("action.popOut") })]
						})]
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(BtwThreadView, {
					store,
					autoFocus: false,
					t
				})]
			});
		}
		// src/client/index.tsx
		const name = PLUGIN_NAME;
		const inject = ["slots"];
		function SidebarGuideGlyph({ size, className }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SparkleIcon, {
				size: size ?? 16,
				className
			});
		}
		function apply(ctx) {
			ctx.effect(() => installStyles(), "dsh-aside: styles");
			ctx.inject(["locale"], (localeCtx) => {
				localeCtx.effect(() => localeCtx.locale.register(LOCALE_NS, {
					zh,
					en
				}), "dsh-aside: locales");
			});
			let openSidebarFn = null;
			let closeSidebarFn = null;
			const stores = /* @__PURE__ */ new Map();
			const storeFor = (sessionId) => {
				let store = stores.get(sessionId);
				if (store === void 0) {
					store = new BtwSessionStore({
						sessionId,
						canPinSidebar: () => openSidebarFn !== null,
						openSidebarTab: () => {
							openSidebarFn?.();
						},
						closeSidebarTab: (tabId) => {
							closeSidebarFn?.(tabId);
						}
					});
					stores.set(sessionId, store);
				}
				return store;
			};
			ctx.effect(() => () => {
				for (const store of stores.values()) store.dispose();
				stores.clear();
			}, "dsh-aside: session stores");
			ctx.slots.inject("conversation.input.overlay", () => ctx.slots.register({
				name: "conversation.input.overlay",
				id: "dsh-aside-overlay",
				order: 20,
				locale: LOCALE_NS,
				inject: (sessionId) => ({ store: storeFor(String(sessionId)) })
			}, BtwOverlayHost));
			ctx.slots.inject("conversation.session.header.utilities", () => ctx.slots.register({
				name: "conversation.session.header.utilities",
				id: "dsh-aside-trigger",
				order: 40,
				locale: LOCALE_NS,
				inject: (sessionId) => ({ store: storeFor(String(sessionId)) })
			}, BtwHeaderButton));
			ctx.inject(["commandUi"], (cmdCtx) => {
				cmdCtx.effect(() => cmdCtx.commandUi.decorate({
					name: "btw",
					available: () => true,
					ui: {
						kind: "action",
						run: (session) => {
							storeFor(String(session.sessionId)).open(null);
						}
					}
				}), "dsh-aside: /btw decoration");
			});
			ctx.inject(["sidebarRight", "sidebarRightTabs"], (sbCtx) => {
				const translate = (key) => {
					const locale = ctx.get("locale");
					if (locale) return locale.bind(LOCALE_NS)(key);
					return fallbackTranslate(key);
				};
				sbCtx.effect(() => {
					openSidebarFn = () => {
						try {
							sbCtx.sidebarRight.openTab("btw");
						} catch {}
					};
					closeSidebarFn = (tabId) => {
						try {
							sbCtx.sidebarRight.close(tabId);
						} catch {}
					};
					return () => {
						openSidebarFn = null;
						closeSidebarFn = null;
					};
				}, "dsh-aside: sidebar controller bridge");
				if (typeof sbCtx.sidebarRight.registerCloseHandler === "function") sbCtx.effect(() => sbCtx.sidebarRight.registerCloseHandler("btw", (sid, tab) => {
					stores.get(String(sid))?.onSidebarTabClosed(String(tab.id));
				}), "dsh-aside: sidebar close sync");
				sbCtx.effect(() => sbCtx.sidebarRightTabs.register({
					id: BTW_SIDEBAR_TAB_ID,
					kind: "btw",
					keepMounted: true,
					priority: "extension",
					title: () => translate("sidebar.tabTitle"),
					guide: [{
						id: "btw-main",
						order: 25,
						title: () => translate("sidebar.guideTitle"),
						description: () => translate("sidebar.guideDesc"),
						icon: SidebarGuideGlyph
					}]
				}), "dsh-aside: sidebar tab type");
				sbCtx.effect(() => sbCtx.slots.inject("sidebar.right.pane.tab", () => sbCtx.slots.register({
					name: "sidebar.right.pane.tab",
					key: BTW_SIDEBAR_TAB_ID,
					locale: LOCALE_NS,
					inject: (sessionId) => ({ store: storeFor(String(sessionId)) })
				}, BtwSidebarTab)), "dsh-aside: sidebar tab body");
				sbCtx.effect(() => sbCtx.slots.inject("sidebar.right.pane.tab.title", () => sbCtx.slots.register({
					name: "sidebar.right.pane.tab.title",
					key: BTW_SIDEBAR_TAB_ID,
					locale: LOCALE_NS,
					inject: (sessionId) => ({ store: storeFor(String(sessionId)) })
				}, BtwSidebarTabTitle)), "dsh-aside: sidebar tab title");
			});
		}
		exports.apply = apply;
		exports.inject = inject;
		exports.name = name;
		return module.exports;
	}
});
