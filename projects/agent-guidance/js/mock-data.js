/**
 * Agent-Guidance v2.1.1 MCP Workbench - Technical Mock Registry (6 Tools)
 * 100% Offline-friendly: attaches to window.McpMockData
 */
(function () {
    const MOCK_TOOLS = {
        task_pipeline: {
            id: "task_pipeline", name: "task_pipeline", category: "PLANNING & INIT",
            desc_vi: "Gọi đầu tiên ở mỗi phiên: nhận diện kiến trúc, hiệu chỉnh ngưỡng thích ứng P80/P85 từ code_graph.db, hỗ trợ lối đi nhanh (is_minor=true) và xếp hạng 629 quy chuẩn bằng ML cục bộ.",
            desc_en: "Turn 1 bootstrap: detects architecture, calibrates P80/P85 cohesion baselines from code_graph.db, supports Minor Task Fast-Path (is_minor=true), and ranks 629 skills via local Int8 ONNX ML.",
            default_payload: JSON.stringify({ task: "Refactor billing webhook & add audit logs", project_path: "/repo/enterprise-app", phase: "plan" }, null, 2),
            response: {
                status: "ACTIVATED", active_phase: "plan", detected_pattern: "Layered_Architecture",
                adaptive_cohesion_baseline: "P80/P85 calibrated (soft_file_loc: 420, max_fn_loc: 60)",
                minor_fast_path_available: true,
                skill_mode: "SKILL_AUTO_SELECT (toggleable in Dashboard #rules)",
                skills_ranked: ["agent-guidance (1.00)", "api-design (0.93)", "zero-trust-auth-security (0.89)"],
                compaction_note: "[Rule:task_pipeline] cached once per session"
            },
            hr_summary_vi: "Hệ thống nhận diện cấu trúc dự án, tính ngưỡng kiểm tra phù hợp thực tế mã nguồn và dùng ML cục bộ xếp hạng 3 quy chuẩn liên quan nhất.",
            hr_summary_en: "Detected architecture, calibrated project-adaptive cohesion baselines, and ranked 3 matching standards with local ML."
        },
        select_skills: {
            id: "select_skills", name: "select_skills", category: "AUTO / MANUAL GATE",
            desc_vi: "Hỗ trợ 2 chế độ: AI tự chọn (SKILL_AUTO_SELECT, mặc định) hoặc buộc người dùng xác nhận thủ công (SKILL_PROPOSAL) trong Dashboard #rules; cắt gọn quy chuẩn dài ~800 token.",
            desc_en: "Supports AI auto-selection (SKILL_AUTO_SELECT, default) or manual confirmation mode (SKILL_PROPOSAL via Dashboard #rules), slicing oversized guides to ~800 tokens.",
            default_payload: JSON.stringify({ skills: ["agent-guidance", "api-design"], task: "Refactor billing webhook", auto_select: true, user_confirmed: true }, null, 2),
            response: {
                status: "LOADED", mode: "SKILL_AUTO_SELECT", loaded_count: 2, human_confirmed: true,
                skill_slicing: "api-design sliced to ~780 tokens by task relevance",
                manual_controls: ["Dashboard #rules toggle (SKILL_PROPOSAL)", "Prompt /<skill> pin (score=1.0)", "Direct #skills override"]
            },
            hr_summary_vi: "Nạp đúng 2 quy chuẩn phù hợp (đã cắt gọn ~780 token). Người dùng có thể tắt chế độ tự động hoặc ghim trực tiếp quy chuẩn bất kỳ lúc nào.",
            hr_summary_en: "Loaded 2 relevant standards (~780-token task slice). Users can switch to manual confirmation or pin skills directly anytime."
        },
        guidance: {
            id: "guidance", name: "guidance", category: "629 SKILLS & TEST SAFETY",
            desc_vi: "Tìm kiếm Int8 ONNX cục bộ + Stage 1.5 GraphRAG + Cross-Encoder trên 629 quy chuẩn, hoặc đăng ký hợp đồng kiểm thử an toàn chặn lệnh nguy hiểm (TEST_SAFETY_VIOLATION).",
            desc_en: "Local Int8 ONNX + Stage 1.5 GraphRAG + Cross-Encoder search over 629 skills, plus verification contracts blocking unsafe commands (TEST_SAFETY_VIOLATION).",
            default_payload: JSON.stringify({ operation: "search", query: "rust mcp graphrag test safety" }, null, 2),
            hr_summary_vi: "Xếp hạng nhanh 629 quy chuẩn bằng mô hình ML chạy hoàn toàn trên máy, đồng thời kiểm tra an toàn lệnh kiểm thử trước khi thực thi.",
            hr_summary_en: "Ranked 629 standards with local Int8 ONNX ML and enforced test-safety rules before verification runs."
        },
        project_context: {
            id: "project_context", name: "project_context", category: "CODE GRAPH & ML SHIELD",
            desc_vi: "Code Graph + Vector DB theo từng dự án: tìm kiếm lai 6 bước, duyệt liên kết (call/data-flow/co-change) và cắt lát AST giảm 57.7%–85.9% dung lượng đọc mã (skip_compression bảo toàn code).",
            desc_en: "Per-project Code Graph + Vector DB: 6-stage hybrid ML search, linked graph traversal (call/data-flow/co-change), and AST sliced reads cutting code-read payloads 57.7%–85.9% (skip_compression preserves code).",
            default_payload: JSON.stringify({ operation: "subgraph_bundle", target_symbol: "verifySessionToken", loc_budget: 250 }, null, 2),
            benchmark: {
                target: "src/auth/session.rs::verifySessionToken",
                linked_traversal: "call_edges + data_flow_edges + co_change_edges",
                scope: "code_read_payload_only (prompts/reasoning/output untouched)",
                skip_compression: true,
                raw_file_tokens: 15200, compacted_tokens: 2600, saved_tokens: 12600, savings_pct: 82.9,
                engine: "v2.1.1 Code Graph + Local Int8 ONNX ML + Tree-sitter AST"
            },
            hr_summary_vi: "Thay vì đổ 15,200 token của tệp lớn, AI duyệt liên kết đồ thị rồi chỉ đọc 2,600 token mã liên quan (giảm 82.9% dung lượng đọc mã; code giữ nguyên vẹn).",
            hr_summary_en: "Instead of dumping 15,200 raw file tokens, ML + graph traversal returned 2,600 tokens of linked code (82.9% smaller code-read payload; source unaltered)."
        },
        workflow_gate: {
            id: "workflow_gate", name: "workflow_gate", category: "CRITIQUE, RISK & BREAKER",
            desc_vi: "Chốt phản biện & hoàn thành kế hoạch (PLAN_CRITIQUE_REQUIRED / PLAN_INCOMPLETE), chấm điểm rủi ro trước khi sửa, khóa tệp, sao lưu hoàn tác 1 lệnh và ngắt mạch 3 lỗi.",
            desc_en: "Enforces critique & plan-completion gates (PLAN_CRITIQUE_REQUIRED / PLAN_INCOMPLETE), pre-edit risk scoring, file leases, 1-command rollback snapshots, and 3-attempt circuit breaker.",
            default_payload: JSON.stringify({ action: "authorize_edit", relative_paths: ["src/billing/webhook.ts"], risk_level: "MEDIUM", fix_attempts: 3 }, null, 2),
            scenarios: {
                authorized: {
                    status: "PASSED", active_stage: "Build", plan_approved: true,
                    critique_gate: "PASSED (PLAN_CRITIQUE_REQUIRED & PLAN_INCOMPLETE tracked)",
                    risk_level: "MEDIUM", risk_score: "5.2 (Low <3, Medium 3-8, High >8 Critical Hub)",
                    impacted_related_files: ["src/billing/retry_queue.ts (co_change: 72%)", "tests/billing_webhook_test.ts"],
                    file_lease: "ACQUIRED",
                    rollback_snapshot: ".agent-context/snapshots/snap_v211_01",
                    circuit_breaker: "0/3 fix attempts"
                },
                circuit_breaker: {
                    status: "BLOCKED", error_code: "FIX_CIRCUIT_BREAKER_TRIPPED",
                    fix_attempts: 3, max_attempts: 3,
                    rollback_available: "workflow_gate rollback (.agent-context/snapshots/snap_v211_01)",
                    action_required: "3 consecutive fix failures reached. Edits locked—review or run 1-command rollback."
                }
            },
            hr_summary_vi: "Đảm bảo đã phản biện rủi ro, khóa tệp tránh xung đột, sao lưu bản gốc và tự ngắt khóa quyền nếu sửa lỗi thất bại 3 lần liên tiếp.",
            hr_summary_en: "Enforced critique and risk checks, leased active files, saved a rollback snapshot, and tripped the 3-try lock on repeated failures."
        },
        session_continuity: {
            id: "session_continuity", name: "session_continuity", category: "MEMORY & CROSS-IDE HANDOFF",
            desc_vi: "Lưu bài học dự án, đối soát diff từ snapshot thật, đồng bộ qua bộ theo dõi tệp sống và bàn giao ngữ cảnh xuyên suốt 8 công cụ AI.",
            desc_en: "Persists pinned learnings, computes real snapshot diffs, reflects live OS file watcher sync, and emits cross-IDE handoff briefs.",
            default_payload: JSON.stringify({ operation: "handoff", note: "Billing split complete; unit tests passing" }, null, 2),
            response: {
                status: "SAVED", session_id: "sess_v211_9104",
                cross_ide_handoff: "Antigravity -> Claude Code / Cursor",
                live_watcher_sync: "active",
                snapshot_diff: "2 files modified (+64 / -142 LOC), 0 orphaned utils",
                pinned_learning: "Keep webhook signature verifier isolated from retry queue",
                handoff_ready: true
            },
            hr_summary_vi: "Đóng gói lịch sử sửa đổi thực tế và ghi chú kinh nghiệm để người hoặc IDE khác tiếp quản ngay mà không mất bối cảnh.",
            hr_summary_en: "Saved verified diffs and learnings so the next engineer or IDE continues seamlessly without context loss."
        }
    };

    const SKILL_CATALOG = [
        { id: "agent-guidance", name: "agent-guidance", category: "Governance", vector_s1: 0.94, rerank_s2: 0.99, desc: "Critique gates, plan completion, adaptive cohesion & Code Graph discipline." },
        { id: "rust-mcp-protocol", name: "rust-mcp-protocol", category: "Systems", vector_s1: 0.91, rerank_s2: 0.96, desc: "Rust 2024 singleton daemon, ~15MB thin client & optional LAN ML worker." },
        { id: "code-graph-rag-index", name: "code-graph-rag-index", category: "GraphRAG", vector_s1: 0.89, rerank_s2: 0.94, desc: "Per-project Code Graph + Vector DB, linked traversal & AST sliced reads." },
        { id: "tree-sitter-ast-audit", name: "tree-sitter-ast-audit", category: "Quality", vector_s1: 0.87, rerank_s2: 0.92, desc: "10 Tier-1 Tree-sitter AST parsers with P80/P85 adaptive cohesion checks." },
        { id: "onnx-local-ml-routing", name: "onnx-local-ml-routing", category: "ML", vector_s1: 0.86, rerank_s2: 0.91, desc: "Local Int8 ONNX embeddings + Cross-Encoder reranking & semantic clone detection." },
        { id: "zero-trust-auth-security", name: "zero-trust-auth-security", category: "Security", vector_s1: 0.83, rerank_s2: 0.88, desc: "100% local-first storage, Bearer auth for LAN workers & origin hardening." },
        { id: "api-design", name: "api-design", category: "Architecture", vector_s1: 0.80, rerank_s2: 0.85, desc: "Clean contracts, idempotent endpoints & versioned schemas." },
        { id: "testing-verification-gate", name: "testing-verification-gate", category: "QA", vector_s1: 0.79, rerank_s2: 0.84, desc: "TEST_SAFETY_VIOLATION guardrails, empirical proof & standalone CI --check." }
    ];

    const PRESETS = [
        { id: "breaker_snapshot", tool: "workflow_gate", label_vi: "Rủi ro, Phản biện & Ngắt 3 lỗi", label_en: "Risk, Critique & 3-Try Breaker", desc_vi: "Kiểm tra chốt phản biện, rủi ro và khóa sửa ở lần lỗi 3.", desc_en: "Checks critique gate, risk score & 3-try lock." },
        { id: "graphrag_bundle", tool: "project_context", label_vi: "ML + Đồ thị (Giảm 82.9% đọc mã)", label_en: "ML + Code Graph Read Shield", desc_vi: "Duyệt liên kết + cắt lát AST, giữ nguyên mã nguồn.", desc_en: "Linked traversal + AST slicing (source intact)." },
        { id: "search_629", tool: "guidance", label_vi: "ML Int8 ONNX (629 quy chuẩn)", label_en: "Local Int8 ONNX (629 Skills)", desc_vi: "Tìm kiếm cục bộ + GraphRAG + Cross-Encoder.", desc_en: "On-device recall + GraphRAG + Cross-Encoder." },
        { id: "human_skill_gate", tool: "select_skills", label_vi: "Tự động vs. Duyệt tay quy chuẩn", label_en: "Auto-Select vs. Manual Skill Gate", desc_vi: "Đổi linh hoạt giữa AI tự nạp và người xác nhận.", desc_en: "Toggle between AI auto-load & manual approval." },
        { id: "session_handoff", tool: "session_continuity", label_vi: "Bàn giao chéo IDE & Diff thật", label_en: "Cross-IDE Handoff & Diff", desc_vi: "Chuyển tiếp bối cảnh sống giữa 8 công cụ AI.", desc_en: "Carries live context across 8 AI IDEs." }
    ];

    window.McpMockData = { MOCK_TOOLS, SKILL_CATALOG, PRESETS };
})();
