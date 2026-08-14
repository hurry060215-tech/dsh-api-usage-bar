window.__ModuleLoader__.load({
	id: "dsh-api-usage-bar",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react_jsx_runtime = require("react/jsx-runtime");
		//#region src/client/usage.ts
		/**
		* Normalize provider-neutral token accounting into cache reads, other prompt
		* input, and output. Cache writes belong to other prompt input because they
		* are not cache reads; DeepSeek currently reports no cache-write bucket.
		*/
		function apiUsageBreakdown(usage) {
			const cachedInput = usage.cacheReadTokens;
			const uncachedInput = usage.uncachedInputTokens + usage.cacheWriteTokens;
			const output = usage.outputTokens;
			return {
				cachedInput,
				uncachedInput,
				output,
				total: cachedInput + uncachedInput + output
			};
		}
		/** Format a token count as 517, 12.2K, 517K, or 1.2M. */
		function formatTokens(value) {
			const scaled = (n) => n >= 100 ? String(Math.round(n)) : String(Math.round(n * 10) / 10);
			if (value < 1e3) return String(value);
			if (value < 1e6) return `${scaled(value / 1e3)}K`;
			return `${scaled(value / 1e6)}M`;
		}
		//#endregion
		//#region src/client/ApiUsageBar.tsx
		const SEGMENTS = [
			{
				key: "cached",
				field: "cachedInput",
				label: "cached"
			},
			{
				key: "uncached",
				field: "uncachedInput",
				label: "uncached"
			},
			{
				key: "output",
				field: "output",
				label: "output"
			}
		];
		/** Render the complete-session cache/input/output distribution. */
		function ApiUsageBar({ useProjection, t }) {
			const usage = useProjection("tokenUsage");
			if (usage === void 0) return null;
			const breakdown = apiUsageBreakdown(usage);
			if (breakdown.total === 0) return null;
			const values = {
				cached: formatTokens(breakdown.cachedInput),
				uncached: formatTokens(breakdown.uncachedInput),
				output: formatTokens(breakdown.output)
			};
			const title = t("breakdown", values);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-api-usage-bar",
				"data-api-usage-bar": "",
				role: "img",
				"aria-label": title,
				title,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dsh-api-usage-bar__track",
					"aria-hidden": "true",
					children: SEGMENTS.map((segment) => {
						const value = breakdown[segment.field];
						if (value === 0) return null;
						return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: `dsh-api-usage-bar__segment--${segment.key}`,
							"data-api-usage-segment": segment.key,
							style: { width: `${value / breakdown.total * 100}%` }
						}, segment.key);
					})
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dsh-api-usage-bar__legend",
					"aria-hidden": "true",
					children: SEGMENTS.map((segment) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: "dsh-api-usage-bar__item",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: `dsh-api-usage-bar__dot dsh-api-usage-bar__segment--${segment.key}` }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-api-usage-bar__kind",
								children: t(segment.label)
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: values[segment.key] })
						]
					}, segment.key))
				})]
			});
		}
		//#endregion
		//#region src/client/locales.ts
		const zh = {
			label: "API 用量",
			breakdown: "API 用量：缓存输入 {cached} tok · 未缓存输入 {uncached} tok · 输出 {output} tok",
			cached: "缓存",
			uncached: "未缓存",
			output: "输出"
		};
		const en = {
			label: "API usage",
			breakdown: "API usage: cached input {cached} tok · uncached input {uncached} tok · output {output} tok",
			cached: "Cached",
			uncached: "Uncached",
			output: "Output"
		};
		/** Locale namespace owned by this plugin. */
		const NS = "api-usage-bar";
		//#endregion
		//#region src/client/styles.ts
		const STYLE_ID = "dsh-api-usage-bar-styles";
		const CSS = `
.dsh-api-usage-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  max-width: var(--dsh-chat-content-width);
  box-sizing: border-box;
  margin: 0 auto;
  padding: 2px calc(var(--dsh-composer-side-clearance) + 16px) 0;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 18px;
  white-space: nowrap;
}
.dsh-api-usage-bar__track {
  display: flex;
  flex: 0 0 128px;
  height: 6px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--dsw-alias-interactive-bg-hover);
}
.dsh-api-usage-bar__segment--cached { background: var(--dsw-alias-state-success-primary); }
.dsh-api-usage-bar__segment--uncached { background: var(--dsw-alias-state-warn-primary); }
.dsh-api-usage-bar__segment--output { background: var(--dsw-alias-state-business-primary); }
.dsh-api-usage-bar__legend { display: inline-flex; align-items: center; gap: 9px; }
.dsh-api-usage-bar__item { display: inline-flex; align-items: center; gap: 4px; }
.dsh-api-usage-bar__dot { width: 6px; height: 6px; border-radius: 50%; }
@media (max-width: 640px) {
  .dsh-api-usage-bar { gap: 7px; padding-inline: 14px; }
  .dsh-api-usage-bar__track { flex-basis: 72px; }
  .dsh-api-usage-bar__kind { display: none; }
  .dsh-api-usage-bar__legend { gap: 7px; }
}
`;
		/** Install the plugin stylesheet and return an idempotent disposer. */
		function installStyles(document) {
			if (document.getElementById(STYLE_ID) !== null) return () => {};
			const style = document.createElement("style");
			style.id = STYLE_ID;
			style.dataset.plugin = "dsh-api-usage-bar";
			style.textContent = CSS;
			document.head.appendChild(style);
			return () => {
				style.remove();
			};
		}
		//#endregion
		//#region src/client/index.ts
		/** Required services; conversation is the ordering edge for its dock slot. */
		const inject = [
			"slots",
			"conversation",
			"locale"
		];
		/** Register dictionaries, styles, and the composer-dock usage bar. */
		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "api-usage-bar: dictionaries");
			ctx.effect(() => installStyles(document), "api-usage-bar: styles");
			ctx.effect(() => ctx.slots.register({
				name: "conversation.composer.dock",
				id: "api-usage-bar",
				order: -10,
				locale: NS
			}, ApiUsageBar), "api-usage-bar: composer dock");
		}
		//#endregion
		exports.apiUsageBreakdown = apiUsageBreakdown;
		exports.apply = apply;
		exports.formatTokens = formatTokens;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map