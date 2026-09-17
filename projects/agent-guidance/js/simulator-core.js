/**
 * Agent-Guidance v2.0.5 MCP Workbench - Simulation Engine
 * 100% Offline-friendly: attaches to window.McpSimulatorCore
 */
(function () {
    const { MOCK_TOOLS, SKILL_CATALOG, PRESETS } = window.McpMockData;

    class McpSimulatorCore {
        constructor() {
            this.activeTool = "task_pipeline";
            this.history = [];
            this.totalTokensSaved = 14520;
            this.rawTokensTotal = 15200;
            this.boundedTokensTotal = 680;
        }

        setTool(toolId) {
            if (MOCK_TOOLS[toolId]) this.activeTool = toolId;
        }

        getTool(toolId = this.activeTool) {
            return MOCK_TOOLS[toolId];
        }

        getAllTools() {
            return Object.values(MOCK_TOOLS);
        }

        getPresets() {
            return PRESETS;
        }

        parsePayload(rawPayload) {
            try {
                return { ok: true, data: typeof rawPayload === "string" ? JSON.parse(rawPayload) : (rawPayload || {}) };
            } catch (e) {
                return { ok: false, error: e.message };
            }
        }

        executeTool(toolId, rawPayload) {
            const tool = MOCK_TOOLS[toolId];
            if (!tool) throw new Error("Unknown MCP Tool: " + toolId);
            const parsed = this.parsePayload(rawPayload);
            if (!parsed.ok) {
                return this.finishCall(toolId, {}, {
                    status: "ERROR", error: "INVALID_JSON_PAYLOAD", message: parsed.error,
                    hr_summary_vi: "JSON đầu vào không đúng cú pháp — hệ thống chặn trước khi thực thi.",
                    hr_summary_en: "Malformed JSON input — rejected safely before running."
                });
            }
            const handlers = {
                task_pipeline: () => this.handleTaskPipeline(tool, parsed.data),
                select_skills: () => this.handleSelectSkills(tool, parsed.data),
                guidance: () => this.handleGuidance(tool, parsed.data),
                project_context: () => this.handleProjectContext(tool, parsed.data),
                workflow_gate: () => this.handleWorkflowGate(tool, parsed.data),
                session_continuity: () => this.handleSessionContinuity(tool, parsed.data)
            };
            const result = handlers[toolId]();
            return this.finishCall(toolId, parsed.data, result);
        }

        handleTaskPipeline(tool, payload) {
            return {
                ...tool.response,
                echo_task: payload.task || "Default architecture check",
                hr_summary_vi: tool.hr_summary_vi,
                hr_summary_en: tool.hr_summary_en
            };
        }

        handleSelectSkills(tool, payload) {
            const confirmed = payload.user_confirmed !== false;
            return {
                ...tool.response,
                status: confirmed ? "LOADED" : "BLOCKED_CONFIRMATION_REQUIRED",
                human_confirmed: confirmed,
                selected_skills: payload.skills || ["agent-guidance"],
                hr_summary_vi: confirmed ? tool.hr_summary_vi : "Bị chặn vì chưa có xác nhận của người dùng (`user_confirmed=false`).",
                hr_summary_en: confirmed ? tool.hr_summary_en : "Blocked until explicit user confirmation (`user_confirmed=true`)."
            };
        }

        handleGuidance(tool, payload) {
            if (payload.operation === "verify") {
                return {
                    status: "VERIFICATION_REGISTERED",
                    command: payload.verification_command || "cargo test --bin agent-guidance",
                    test_safety_check: "PASSED (isolated temp/test target)",
                    hr_summary_vi: "Đã kiểm tra an toàn lệnh test (không chạm dữ liệu thật) và ghi nhận tiêu chuẩn nghiệm thu.",
                    hr_summary_en: "Verified test command safety (isolated target) and registered acceptance criteria."
                };
            }
            const matches = this.searchSkills(payload.query || "");
            return {
                status: "PASSED",
                catalog_total: 629,
                retrieval: "2-stage (intfloat/multilingual-e5-small + CrossEncoder)",
                matches_count: matches.length,
                top_matches: matches.slice(0, 5),
                hr_summary_vi: tool.hr_summary_vi,
                hr_summary_en: tool.hr_summary_en
            };
        }

        handleProjectContext(tool, payload) {
            const b = tool.benchmark;
            this.rawTokensTotal += b.raw_file_tokens;
            this.boundedTokensTotal += b.compacted_tokens;
            this.totalTokensSaved += b.saved_tokens;
            return {
                ...b,
                target_symbol: payload.target_symbol || b.target,
                loc_budget: payload.loc_budget || 250,
                hr_summary_vi: tool.hr_summary_vi,
                hr_summary_en: tool.hr_summary_en
            };
        }

        handleWorkflowGate(tool, payload) {
            const tripped = (payload.fix_attempts && payload.fix_attempts >= 3) || payload.simulate_block;
            const out = tripped ? tool.scenarios.circuit_breaker : tool.scenarios.authorized;
            return {
                ...out,
                hr_summary_vi: tripped ? tool.hr_summary_vi : "Kế hoạch đã duyệt, snapshot hoàn tác đã tạo và tệp đạt chuẩn AST.",
                hr_summary_en: tripped ? tool.hr_summary_en : "Plan approved, rollback snapshot saved, and AST complexity checks passed."
            };
        }

        handleSessionContinuity(tool, payload) {
            return {
                ...tool.response,
                note: payload.note || tool.response.pinned_learning,
                hr_summary_vi: tool.hr_summary_vi,
                hr_summary_en: tool.hr_summary_en
            };
        }

        searchSkills(query) {
            const q = (query || "").toLowerCase().trim();
            if (!q) return SKILL_CATALOG;
            const terms = q.split(/\s+/).filter(Boolean);
            return SKILL_CATALOG.filter((s) => {
                const hay = (s.name + " " + s.category + " " + s.desc).toLowerCase();
                return terms.some((t) => hay.includes(t));
            }).sort((a, b) => b.rerank_s2 - a.rerank_s2);
        }

        finishCall(toolId, payload, result) {
            const entry = {
                id: "call_" + Date.now().toString(36),
                timestamp: new Date().toLocaleTimeString(),
                toolId,
                payload,
                result
            };
            this.history.unshift(entry);
            if (this.history.length > 30) this.history.pop();
            return result;
        }

        clearHistory() {
            this.history = [];
        }

        getStats() {
            const pct = this.rawTokensTotal > 0 ? ((this.totalTokensSaved / this.rawTokensTotal) * 100).toFixed(1) : "0.0";
            return { totalSaved: this.totalTokensSaved, savingsPct: pct };
        }
    }

    window.McpSimulatorCore = McpSimulatorCore;
})();
