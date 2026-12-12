/**
 * Agent-Guidance v2.1.1 MCP Workbench - Simulation Engine
 * 100% Offline-friendly: attaches to window.McpSimulatorCore
 */
(function () {
    const { MOCK_TOOLS, SKILL_CATALOG, PRESETS } = window.McpMockData;

    class McpSimulatorCore {
        constructor() {
            this.activeTool = "task_pipeline";
            this.history = [];
            this.totalTokensSaved = 12600;
            this.rawTokensTotal = 15200;
            this.boundedTokensTotal = 2600;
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
            const autoSelect = payload.auto_select !== false;
            const confirmed = payload.user_confirmed !== false;
            if (!autoSelect && !confirmed) {
                return {
                    ...tool.response,
                    status: "BLOCKED_CONFIRMATION_REQUIRED",
                    mode: "SKILL_PROPOSAL",
                    human_confirmed: false,
                    selected_skills: payload.skills || ["agent-guidance"],
                    hr_summary_vi: "Chế độ duyệt thủ công đang bật — tạm chặn vì chưa có xác nhận của người dùng (`user_confirmed=false`).",
                    hr_summary_en: "Manual confirmation mode active — blocked until explicit user approval (`user_confirmed=true`)."
                };
            }
            return {
                ...tool.response,
                status: "LOADED",
                mode: autoSelect ? "SKILL_AUTO_SELECT" : "SKILL_PROPOSAL",
                human_confirmed: confirmed,
                selected_skills: payload.skills || ["agent-guidance"],
                hr_summary_vi: tool.hr_summary_vi,
                hr_summary_en: tool.hr_summary_en
            };
        }

        handleGuidance(tool, payload) {
            if (payload.operation === "verify") {
                const cmd = payload.verification_command || "cargo test --bin agent-guidance";
                const unsafe = /drop\s+database|node_env\s*=\s*production|rm\s+-rf\s+\/(\s|$)|truncate\s+table/i.test(cmd);
                if (unsafe) {
                    return {
                        status: "BLOCKED",
                        error_code: "TEST_SAFETY_VIOLATION: VERIFY_COMMAND_PROD_TARGET",
                        command: cmd,
                        hr_summary_vi: "Lệnh kiểm thử bị chặn vì có nguy cơ tác động dữ liệu thật hoặc môi trường production.",
                        hr_summary_en: "Verification command blocked: targets production or destructive state."
                    };
                }
                return {
                    status: "VERIFICATION_REGISTERED",
                    command: cmd,
                    test_safety_check: "PASSED (isolated temp/test target)",
                    empirical_contract: "Requires exit_code == 0, expected_output_keyword match, and rejects '0 passed'",
                    hr_summary_vi: "Đã kiểm tra an toàn lệnh kiểm thử (cô lập dữ liệu thật) và đăng ký điều kiện nghiệm thu thực chứng.",
                    hr_summary_en: "Verified test command safety (isolated target) and registered empirical acceptance criteria."
                };
            }
            const matches = this.searchSkills(payload.query || "");
            return {
                status: "PASSED",
                catalog_total: 629,
                retrieval: "Local Int8 ONNX (Snowflake/snowflake-arctic-embed-s + Stage 1.5 GraphRAG gate + ms-marco-MiniLM-L-6-v2 Cross-Encoder)",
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
                status: "OK",
                ...b,
                target_symbol: payload.target_symbol || b.target,
                loc_budget: payload.loc_budget || 250,
                hr_summary_vi: tool.hr_summary_vi,
                hr_summary_en: tool.hr_summary_en
            };
        }

        handleWorkflowGate(tool, payload) {
            const tripped = (payload.fix_attempts && payload.fix_attempts >= 3) || payload.simulate_block;
            if (tripped) {
                return {
                    ...tool.scenarios.circuit_breaker,
                    hr_summary_vi: tool.hr_summary_vi,
                    hr_summary_en: tool.hr_summary_en
                };
            }
            const level = String(payload.risk_level || "MEDIUM").toUpperCase();
            const scoreMap = { LOW: "2.1 (Low <3)", MEDIUM: "5.2 (Medium 3-8)", HIGH: "9.4 (High >8 Critical Hub — HIGH_RISK_JUSTIFICATION_REQUIRED)" };
            return {
                ...tool.scenarios.authorized,
                risk_level: level,
                risk_score: scoreMap[level] || scoreMap.MEDIUM,
                hr_summary_vi: "Đã qua chốt phản biện, chấm điểm rủi ro, khóa tệp đang chỉnh và tạo bản sao lưu hoàn tác 1 lệnh.",
                hr_summary_en: "Passed critique gate, scored edit risk, leased active files, and saved a 1-command rollback snapshot."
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
