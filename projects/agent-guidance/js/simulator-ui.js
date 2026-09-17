/**
 * Agent-Guidance v2.0.5 Dual-View Showcase UI Controller
 * 100% Offline-friendly: relies on window.AgShowcaseData, window.McpMockData, window.McpSimulatorCore
 */
(function () {
    const DATA = window.AgShowcaseData;
    const { MOCK_TOOLS } = window.McpMockData;
    const McpSimulatorCore = window.McpSimulatorCore;

    function esc(str) {
        return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }

    class McpSimulatorUI {
        constructor() {
            this.core = new McpSimulatorCore();
            this.lang = localStorage.getItem("lang") === "en" ? "en" : "vi";
            this.theme = localStorage.getItem("theme") === "dark" ? "dark" : "light";
            this.viewMode = window.location.hash === "#tech" ? "tech" : "hr";
            this.activeScenario = DATA.HR_SCENARIOS[0].id;
            this.init();
        }

        init() {
            this.applyTheme();
            this.applyLang();
            this.applyViewMode(this.viewMode);
            this.renderHrSection();
            this.renderTechSection();
            this.bindEvents();
            this.runToolInvocation("task_pipeline");
            if (window.initAgScrollReveal) window.initAgScrollReveal();
        }

        applyTheme() {
            document.documentElement.setAttribute("data-theme", this.theme);
            const btn = document.getElementById("theme-toggle-btn");
            if (btn) btn.textContent = this.theme === "dark" ? "Dark" : "Light";
        }

        applyLang() {
            document.documentElement.setAttribute("lang", this.lang);
            const dict = DATA.UI_I18N[this.lang] || DATA.UI_I18N.vi;
            document.querySelectorAll("[data-ag-i18n]").forEach((el) => {
                const key = el.getAttribute("data-ag-i18n");
                if (dict[key]) el.textContent = dict[key];
            });
            const btn = document.getElementById("lang-toggle-btn");
            if (btn) btn.textContent = this.lang.toUpperCase();
        }

        applyViewMode(mode) {
            this.viewMode = mode === "tech" ? "tech" : "hr";
            const hrPanel = document.getElementById("view-hr");
            const techPanel = document.getElementById("view-tech");
            if (hrPanel) hrPanel.hidden = this.viewMode !== "hr";
            if (techPanel) techPanel.hidden = this.viewMode !== "tech";
            document.querySelectorAll(".ag-view-btn").forEach((btn) => {
                const active = btn.getAttribute("data-view-mode") === this.viewMode;
                btn.classList.toggle("active", active);
                btn.setAttribute("aria-selected", active ? "true" : "false");
            });
            if (window.refreshAgScrollReveal) window.refreshAgScrollReveal();
        }

        renderHrSection() {
            this.renderScenarioTabs();
            this.renderActiveScenario();
            this.renderGates();
            this.renderDeckHighlights();
            this.renderIdePills();
        }

        renderScenarioTabs() {
            const box = document.getElementById("hr-scenario-tabs");
            if (!box) return;
            box.innerHTML = DATA.HR_SCENARIOS.map((s) => {
                const name = this.lang === "vi" ? s.name_vi : s.name_en;
                return `<button type="button" class="ag-scen-btn" data-scen-id="${esc(s.id)}" role="tab" aria-selected="false">
                    <span class="ag-scen-tag">${esc(s.tag)}</span>
                    <span class="ag-scen-name">${esc(name)}</span>
                </button>`;
            }).join("");
            this.updateScenarioTabStates();
        }

        updateScenarioTabStates() {
            document.querySelectorAll("#hr-scenario-tabs .ag-scen-btn").forEach((btn) => {
                const active = btn.getAttribute("data-scen-id") === this.activeScenario;
                btn.classList.toggle("active", active);
                btn.setAttribute("aria-selected", active ? "true" : "false");
            });
        }

        renderCompareBox(cls, badge, title, points, metricLabel, pct, fillCls) {
            const pts = points.map((p) => `<li>${esc(p)}</li>`).join("");
            return `<article class="ag-ba-box ${cls}">
                <span class="ag-ba-badge">${esc(badge)}</span>
                <h3 class="ag-ba-heading">${esc(title)}</h3>
                <ul class="ag-ba-list">${pts}</ul>
                <div class="ag-meter-row">
                    <div class="ag-meter-head"><span>${esc(metricLabel)}</span><span>${pct}%</span></div>
                    <div class="ag-meter-track"><div class="ag-meter-fill ${fillCls}" style="width:${pct}%"></div></div>
                </div>
            </article>`;
        }

        renderActiveScenario() {
            const stage = document.getElementById("hr-ba-stage");
            const scen = DATA.HR_SCENARIOS.find((s) => s.id === this.activeScenario) || DATA.HR_SCENARIOS[0];
            if (!stage || !scen) return;
            const d = DATA.UI_I18N[this.lang];
            const k = this.lang === "vi" ? "vi" : "en";
            const before = this.renderCompareBox("ag-ba-before", d.before_label, scen["before_title_" + k], scen["before_points_" + k], scen["before_metric_label_" + k], scen.before_pct, "ag-fill-warn");
            const after = this.renderCompareBox("ag-ba-after", d.after_label, scen["after_title_" + k], scen["after_points_" + k], scen["after_metric_label_" + k], scen.after_pct, "ag-fill-good");
            stage.innerHTML = `<div class="ag-ba-cols">${before}${after}</div>
                <div class="ag-takeaway-bar">
                    <div><strong>${esc(d.takeaway_label)}</strong> <span>${esc(scen["takeaway_" + k])}</span></div>
                    <span class="ag-takeaway-pill">${esc(scen["pill_" + k])}</span>
                </div>`;
        }

        renderGates() {
            const grid = document.getElementById("hr-gates-grid");
            if (!grid) return;
            const vi = this.lang === "vi";
            grid.innerHTML = DATA.CONTROL_GATES.map((g) => `<article class="ag-gate-card">
                <div class="ag-gate-top">
                    <span class="ag-gate-step">${esc(vi ? g.step_vi : g.step_en)}</span>
                    <span class="ag-gate-tool">${esc(g.tool)}</span>
                </div>
                <p class="ag-gate-desc">${esc(vi ? g.desc_vi : g.desc_en)}</p>
            </article>`).join("");
        }

        renderDeckHighlights() {
            const list = document.getElementById("hr-deck-highlights");
            if (!list) return;
            const vi = this.lang === "vi";
            list.innerHTML = DATA.DASHBOARD_HIGHLIGHTS.map((h) => `<div class="ag-deck-item">
                <strong>${esc(vi ? h.title_vi : h.title_en)}</strong>
                <span>${esc(vi ? h.desc_vi : h.desc_en)}</span>
            </div>`).join("");
        }

        renderIdePills() {
            const box = document.getElementById("hr-ide-pills");
            if (!box) return;
            box.innerHTML = DATA.SUPPORTED_IDES.map((name) => `<span class="ag-ide-pill">${esc(name)}</span>`).join("");
        }

        renderTechSection() {
            this.renderToolsNav();
            this.renderPresets();
            this.loadToolPayload(this.core.activeTool);
            this.updateStats();
        }

        renderToolsNav() {
            const nav = document.getElementById("tools-nav-list");
            const desc = document.getElementById("tech-tool-desc");
            if (!nav) return;
            nav.innerHTML = this.core.getAllTools().map((t) => {
                const active = t.id === this.core.activeTool;
                return `<button type="button" class="ag-tool-pill ${active ? "active" : ""}" data-tool-id="${esc(t.id)}">${esc(t.name)}</button>`;
            }).join("");
            const cur = this.core.getTool();
            if (desc && cur) desc.textContent = this.lang === "vi" ? cur.desc_vi : cur.desc_en;
        }

        renderPresets() {
            const box = document.getElementById("presets-list");
            if (!box) return;
            const vi = this.lang === "vi";
            box.innerHTML = this.core.getPresets().map((p) => `<button type="button" class="ag-preset-btn" data-preset-id="${esc(p.id)}">
                <strong>${esc(vi ? p.label_vi : p.label_en)}</strong>
                <span>${esc(vi ? p.desc_vi : p.desc_en)}</span>
            </button>`).join("");
        }

        loadToolPayload(toolId) {
            const tool = this.core.getTool(toolId);
            const editor = document.getElementById("payload-editor");
            const desc = document.getElementById("tech-tool-desc");
            if (editor && tool) editor.value = tool.default_payload;
            if (desc && tool) desc.textContent = this.lang === "vi" ? tool.desc_vi : tool.desc_en;
        }

        runPreset(presetId) {
            const preset = this.core.getPresets().find((p) => p.id === presetId);
            if (!preset) return;
            this.core.setTool(preset.tool);
            this.renderToolsNav();
            const editor = document.getElementById("payload-editor");
            if (editor) editor.value = MOCK_TOOLS[preset.tool].default_payload;
            this.runToolInvocation(preset.tool);
        }

        runToolInvocation(toolId = this.core.activeTool) {
            const editor = document.getElementById("payload-editor");
            const result = this.core.executeTool(toolId, editor ? editor.value : "{}");
            this.appendLogEntry(toolId, result);
            this.updateStats();
        }

        appendLogEntry(toolId, result) {
            const stream = document.getElementById("log-stream-content");
            if (!stream) return;
            const ok = result.status !== "BLOCKED" && result.status !== "ERROR" && result.status !== "BLOCKED_CONFIRMATION_REQUIRED";
            const d = DATA.UI_I18N[this.lang];
            const note = this.lang === "vi" ? (result.hr_summary_vi || "") : (result.hr_summary_en || "");
            const card = document.createElement("div");
            card.className = "ag-log-card";
            card.innerHTML = `<div class="ag-log-head">
                <span class="ag-log-tool">${esc(toolId)}()</span>
                <span class="ag-log-badge ${ok ? "ag-badge-ok" : "ag-badge-warn"}">${esc(result.status || "OK")}</span>
            </div>
            <div class="ag-hr-note"><strong>${esc(d.plain_note_prefix)}</strong>${esc(note)}</div>
            <pre class="ag-json-pre"><code>${esc(JSON.stringify(result, null, 2))}</code></pre>`;
            stream.prepend(card);
        }

        updateStats() {
            const stats = this.core.getStats();
            const savedEl = document.getElementById("metric-tokens-saved");
            const rateEl = document.getElementById("metric-savings-rate");
            if (savedEl) savedEl.textContent = stats.totalSaved.toLocaleString() + " tok";
            if (rateEl) rateEl.textContent = stats.savingsPct + "%";
        }

        bindEvents() {
            document.getElementById("theme-toggle-btn")?.addEventListener("click", () => {
                this.theme = this.theme === "dark" ? "light" : "dark";
                localStorage.setItem("theme", this.theme);
                this.applyTheme();
            });
            document.getElementById("lang-toggle-btn")?.addEventListener("click", () => {
                this.lang = this.lang === "vi" ? "en" : "vi";
                localStorage.setItem("lang", this.lang);
                this.applyLang();
                this.renderHrSection();
                this.renderToolsNav();
                this.renderPresets();
            });
            document.querySelectorAll(".ag-view-btn").forEach((btn) => {
                btn.addEventListener("click", () => this.applyViewMode(btn.getAttribute("data-view-mode")));
            });
            document.getElementById("switch-to-tech-btn")?.addEventListener("click", () => {
                this.applyViewMode("tech");
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
            document.getElementById("hr-scenario-tabs")?.addEventListener("click", (e) => {
                const btn = e.target.closest("[data-scen-id]");
                if (!btn) return;
                this.activeScenario = btn.getAttribute("data-scen-id");
                this.updateScenarioTabStates();
                this.renderActiveScenario();
            });
            document.getElementById("tools-nav-list")?.addEventListener("click", (e) => {
                const btn = e.target.closest("[data-tool-id]");
                if (!btn) return;
                const id = btn.getAttribute("data-tool-id");
                this.core.setTool(id);
                this.renderToolsNav();
                this.loadToolPayload(id);
            });
            document.getElementById("presets-list")?.addEventListener("click", (e) => {
                const btn = e.target.closest("[data-preset-id]");
                if (btn) this.runPreset(btn.getAttribute("data-preset-id"));
            });
            document.getElementById("run-tool-btn")?.addEventListener("click", () => this.runToolInvocation());
            document.getElementById("clear-log-btn")?.addEventListener("click", () => {
                this.core.clearHistory();
                const stream = document.getElementById("log-stream-content");
                if (stream) stream.innerHTML = "";
            });
        }
    }

    window.McpSimulatorUI = McpSimulatorUI;
    window.addEventListener("DOMContentLoaded", () => {
        window.agentSimulator = new McpSimulatorUI();
    });
})();
