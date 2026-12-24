/**
 * Native-feeling CSS stylesheet for dsh-aside, styled exclusively through
 * DeepSeek Harness `--dsw-*` design tokens with sensible fallbacks for light & dark mode.
 */

import { PLUGIN_NAME } from '../protocol.ts'

const STYLE_TAG_ID = `${PLUGIN_NAME}/styles.css`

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

/* ── Selection floating toolbar ─────────────────────────────────────── */

.dsh-btw-capsule {
  position: fixed;
  z-index: 975;
  display: inline-flex;
  box-sizing: border-box;
  width: max-content;
  max-width: calc(100vw - 20px);
  flex-wrap: wrap;
  justify-content: center;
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

.dsh-btw-quick {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
  border-radius: 14px;
  padding: 2px;
  background: var(--dsw-alias-state-business-tertiary, rgba(77, 107, 254, 0.09));
}

.dsh-btw-quick button {
  cursor: pointer;
  border: none;
  border-radius: 12px;
  background: transparent;
  color: var(--dsw-alias-state-business-primary, #3452cd);
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.4;
  white-space: nowrap;
  padding: 4px 8px;
}

.dsh-btw-quick button:hover:not(:disabled),
.dsh-btw-quick button:focus-visible {
  background: var(--dsw-alias-bg-layer-1, #fff);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.dsh-btw-quick button:disabled { opacity: 0.5; cursor: default; }
.dsh-btw-quotes-header .dsh-btw-quick button { padding: 2px 6px; font-size: 11.5px; }

@media (max-width: 480px) {
  .dsh-btw-capsule { border-radius: 18px; }
  .dsh-btw-capsule-kbd { display: none; }
  .dsh-btw-capsule-btn { padding-inline: 8px; }
  .dsh-btw-quick button { padding-inline: 6px; }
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
  flex-wrap: wrap;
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

.dsh-btw-quote-index {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 18px;
  min-width: 22px;
  padding: 0 5px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 600;
  background: var(--dsw-alias-state-business-tertiary, rgba(77, 107, 254, 0.14));
  color: var(--dsw-alias-state-business-primary, #4d6bfe);
  flex-shrink: 0;
  margin-top: 1px;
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
`

/**
 * Inject the plugin stylesheet into `document.head` once and return a Cordis disposer
 * that removes it cleanly on unload / HMR.
 */
export function installStyles(): () => void {
  if (typeof document === 'undefined') return () => {}
  const existing = document.querySelector<HTMLStyleElement>(
    `style[data-plugin-css=${JSON.stringify(STYLE_TAG_ID)}]`,
  )
  if (existing !== null) {
    existing.textContent = CSS_TEXT
    return () => {
      existing.remove()
    }
  }
  const style = document.createElement('style')
  style.dataset.plugin = PLUGIN_NAME
  style.dataset.pluginCss = STYLE_TAG_ID
  style.textContent = CSS_TEXT
  document.head.appendChild(style)
  return () => {
    style.remove()
  }
}
