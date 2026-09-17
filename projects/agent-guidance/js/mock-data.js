/**
 * Agent-Guidance v2.0.5 MCP Workbench - Technical Mock Registry (6 Tools)
 * 100% Offline-friendly: attaches to window.McpMockData
 */
(function () {
    const MOCK_TOOLS = {
        task_pipeline: {
            id: "task_pipeline", name: "task_pipeline", category: "PLANNING & INIT",
            desc_vi: "Gọi đầu tiên ở mỗi phiên: nhận diện kiến trúc, phát hiện tệp quá cỡ, đề xuất kỹ năng trong kho 629 quy chuẩn.",
            desc_en: "Mandatory Turn 1 bootstrap: detects architecture, surfaces oversized modules, and triggers 629-skill discovery.",
            default_payload: JSON.stringify({ task: "Refactor billing webhook & add audit logs", project_path: "/repo/enterprise-app", phase: "plan" }, null, 2),
            response: {
                status: "ACTIVATED", active_phase: "plan", detected_pattern: "Layered_Architecture",
                monolithic_alerts: ["src/billing/webhook.ts (418 LOC > 300 soft limit) - Check responsibility split"],
                skills_proposed: ["agent-guidance (1.00)", "api-design (0.93)", "zero-trust-auth-security (0.89)"],
                compaction_note: "[Rule:task_pipeline] cached once per session (v2.0.4+ deduplication)"
            },
            hr_summary_vi: "Hệ thống tự kiểm tra bản đồ dự án, cảnh báo tệp dài 418 dòng cần rà soát và gợi ý 3 quy chuẩn phù hợp để người dùng chọn.",
            hr_summary_en: "Scanned project structure, flagged a 418-line file for cohesion review, and proposed 3 standards for human approval."
        },
        select_skills: {
            id: "select_skills", name: "select_skills", category: "HUMAN GATE",
            desc_vi: "Khóa an toàn bắt buộc người dùng xác nhận trước khi nạp hướng dẫn từ kho 629 kỹ năng (tự cắt lát ~800 token nếu quá dài).",
            desc_en: "Enforces user_confirmed=true before injecting instructions from the 629-skill catalog, slicing oversized skills to ~800 tokens.",
            default_payload: JSON.stringify({ skills: ["agent-guidance", "api-design"], task: "Refactor billing webhook", user_confirmed: true }, null, 2),
            response: {
                status: "LOADED", loaded_count: 2, human_confirmed: true,
                skill_slicing: "api-design sliced to ~780 tokens by task relevance (68% saved)",
                active_guardrails: ["Soft 300-LOC cohesion", "Target functions 15-40 LOC", "Cyclomatic <= 10"]
            },
            hr_summary_vi: "Chỉ nạp 2 quy chuẩn đã được con người đồng ý và tự tóm tắt phần liên quan (~780 token) để không làm AI bị rối.",
            hr_summary_en: "Loaded only the 2 human-confirmed standards and trimmed instructions to 780 relevant tokens."
        },
        guidance: {
            id: "guidance", name: "guidance", category: "629 SKILLS & VERIFY",
            desc_vi: "Tìm kiếm 2 giai đoạn (Vector + Cross-Encoder) trên 629 kỹ năng hoặc đăng ký hợp đồng kiểm thử an toàn (`verify`).",
            desc_en: "Two-stage neural search across 629 skills plus empirical verification contracts and TEST_SAFETY_VIOLATION guardrails.",
            default_payload: JSON.stringify({ operation: "search", query: "rust mcp graphrag security" }, null, 2),
            hr_summary_vi: "Lọc tức thì từ 629 quy chuẩn kỹ thuật bằng mô hình xếp hạng 2 tầng và kiểm tra điều kiện an toàn trước khi chạy thử.",
            hr_summary_en: "Ranked best matches across 629 standards using 2-stage neural search while checking test safety rules."
        },
        project_context: {
            id: "project_context", name: "project_context", category: "GRAPHRAG & AST",
            desc_vi: "Đọc mã giới hạn token (<300 dòng), folding khung xương AST, bản đồ Leiden GraphRAG 3 tầng & 1-hop subgraph_bundle.",
            desc_en: "3-tier Hierarchical Leiden GraphRAG, 1-hop subgraph bundling (<250 LOC), LSP lookup, and AST skeleton folding.",
            default_payload: JSON.stringify({ operation: "subgraph_bundle", target_symbol: "verifySessionToken", loc_budget: 250 }, null, 2),
            benchmark: {
                target: "src/auth/session.rs::verifySessionToken",
                graphrag_mode: "drift (Macro + Micro 1-hop bundle)",
                raw_file_tokens: 15200, compacted_tokens: 680, saved_tokens: 14520, savings_pct: 95.5,
                engine: "v2.0.5 Tree-sitter AST + Leiden SQLite Graph"
            },
            hr_summary_vi: "Thay vì gửi toàn bộ 15,200 token của cả tệp lớn, AI chỉ đọc đúng 680 token hàm mục tiêu & các hàm gọi trực tiếp (tiết kiệm 95.5%).",
            hr_summary_en: "Instead of sending 15,200 tokens of raw files, AI read only the 680-token target call neighborhood (95.5% saved)."
        },
        workflow_gate: {
            id: "workflow_gate", name: "workflow_gate", category: "SAFETY & BREAKER",
            desc_vi: "Cổng duyệt kế hoạch (`approve_plan`), cấp quyền sửa lô, tạo snapshot hoàn tác và kích hoạt ngắt mạch sau 3 lần sửa lỗi.",
            desc_en: "Plan approval integrity, batch edit authorization, pre-edit rollback snapshots, and 3-attempt Fix Circuit Breaker.",
            default_payload: JSON.stringify({ action: "authorize_edit", relative_paths: ["src/billing/webhook.ts"], risk_level: "LOW", fix_attempts: 3 }, null, 2),
            scenarios: {
                authorized: {
                    status: "PASSED", active_stage: "Build", plan_approved: true,
                    rollback_snapshot: ".agent-context/snapshots/snap_20261205_01",
                    ast_metrics: "fn len <= 34 LOC, cyclomatic <= 7, nesting <= 3", circuit_breaker: "0/3 fix attempts"
                },
                circuit_breaker: {
                    status: "BLOCKED", error_code: "FIX_CIRCUIT_BREAKER_TRIPPED",
                    fix_attempts: 3, max_attempts: 3,
                    rollback_available: ".agent-context/snapshots/snap_20261205_01",
                    action_required: "3 consecutive fix failures reached. Edits locked—hand over to human review or trigger rollback."
                }
            },
            hr_summary_vi: "Kiểm soát toàn bộ thay đổi: sao lưu bản gốc trước khi sửa, cảnh báo khi vượt độ phức tạp và tự ngắt khóa quyền nếu sửa sai 3 lần liên tiếp.",
            hr_summary_en: "Saved a rollback snapshot before edits and tripped the 3-attempt safety lock to prevent endless broken retries."
        },
        session_continuity: {
            id: "session_continuity", name: "session_continuity", category: "MEMORY & HANDOFF",
            desc_vi: "Lưu trạng thái, đối soát diff từ snapshot thật và xuất hồ sơ bàn giao ngắn gọn sang agent hoặc ca làm việc tiếp theo.",
            desc_en: "Persists session state, computes real snapshot diffs, records pinned learnings, and emits cross-agent handoff briefs.",
            default_payload: JSON.stringify({ operation: "handoff", note: "Billing split complete; unit tests passing" }, null, 2),
            response: {
                status: "SAVED", session_id: "sess_v205_8842",
                snapshot_diff: "2 files modified (+64 / -142 LOC), 0 orphaned utils",
                pinned_learning: "Keep webhook signature verifier isolated from retry queue",
                handoff_ready: true
            },
            hr_summary_vi: "Tự động đóng gói lịch sử sửa đổi thực tế và ghi chú kinh nghiệm để người hoặc AI ca sau tiếp quản ngay không mất thông tin.",
            hr_summary_en: "Saved verified change diffs and team learnings so the next engineer or AI session continues with full context."
        }
    };

    const SKILL_CATALOG = [
        { id: "agent-guidance", name: "agent-guidance", category: "Governance", vector_s1: 0.94, rerank_s2: 0.99, desc: "Architectural discipline, 300-LOC cohesion & MCP token compaction." },
        { id: "rust-mcp-protocol", name: "rust-mcp-protocol", category: "Systems", vector_s1: 0.91, rerank_s2: 0.96, desc: "High-speed Rust MCP stdio daemon/proxy & Remote ML Worker." },
        { id: "leiden-graphrag-index", name: "leiden-graphrag-index", category: "GraphRAG", vector_s1: 0.89, rerank_s2: 0.94, desc: "3-tier Hierarchical Leiden community clustering & subgraph_bundle." },
        { id: "tree-sitter-ast-audit", name: "tree-sitter-ast-audit", category: "Quality", vector_s1: 0.87, rerank_s2: 0.92, desc: "Polyglot cyclomatic, cognitive & nesting complexity gates." },
        { id: "token-compaction-engine", name: "token-compaction-engine", category: "Cost", vector_s1: 0.86, rerank_s2: 0.91, desc: "Session rule deduplication, Markdown strip & ~800-token slicing." },
        { id: "zero-trust-auth-security", name: "zero-trust-auth-security", category: "Security", vector_s1: 0.83, rerank_s2: 0.88, desc: "Bearer auth for non-loopback workers, RBAC & origin hardening." },
        { id: "api-design", name: "api-design", category: "Architecture", vector_s1: 0.80, rerank_s2: 0.85, desc: "Clean contracts, idempotent endpoints & versioned schemas." },
        { id: "testing-verification-gate", name: "testing-verification-gate", category: "QA", vector_s1: 0.79, rerank_s2: 0.84, desc: "Empirical verification & TEST_SAFETY_VIOLATION isolation." }
    ];

    const PRESETS = [
        { id: "breaker_snapshot", tool: "workflow_gate", label_vi: "Ngắt mạch 3 lỗi + Snapshot", label_en: "3-Try Breaker + Snapshot", desc_vi: "Mô phỏng khóa quyền sửa sau 3 lần thử thất bại.", desc_en: "Simulates edit lock & rollback offer at 3 fails." },
        { id: "graphrag_bundle", tool: "project_context", label_vi: "GraphRAG + Nén 95% Token", label_en: "GraphRAG + 95% Compaction", desc_vi: "Đọc 1-hop subgraph_bundle thay vì cả file lớn.", desc_en: "Reads targeted 1-hop bundle instead of raw file." },
        { id: "search_629", tool: "guidance", label_vi: "Tra cứu 629 Kỹ năng (2 tầng)", label_en: "Search 629 Skills (2-Stage)", desc_vi: "Vector recall + Cross-Encoder reranking.", desc_en: "Vector recall + Cross-Encoder reranking." },
        { id: "human_skill_gate", tool: "select_skills", label_vi: "Cổng người duyệt Kỹ năng", label_en: "Human Skill Approval Gate", desc_vi: "Yêu cầu user_confirmed & cắt lát ~800 tok.", desc_en: "Requires user_confirmed & ~800-token slice." },
        { id: "session_handoff", tool: "session_continuity", label_vi: "Bàn giao phiên & Diff thật", label_en: "Session Handover & Diff", desc_vi: "Lưu bài học & nhật ký sửa giữa các phiên.", desc_en: "Saves pinned learnings & real snapshot diffs." }
    ];

    window.McpMockData = { MOCK_TOOLS, SKILL_CATALOG, PRESETS };
})();
