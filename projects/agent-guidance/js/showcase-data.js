/**
 * Agent-Guidance v2.0.5 Executive & HR Showcase Registry
 * 100% Offline-friendly: attaches to window.AgShowcaseData
 */
(function () {
    const UI_I18N = {
        vi: {
            back_home: "← Portfolio",
            mode_hr: "Góc nhìn HR & Quản lý",
            mode_tech: "Góc nhìn Kỹ thuật (6 MCP Tools)",
            view_repo: "GitHub ↗",
            hero_kicker: "TRÌNH DIỄN GIÁ TRỊ · KIỂM SOÁT CHẤT LƯỢNG AI v2.0.5",
            hero_title: "Biến trợ lý AI lập trình thành cộng sự kỷ luật, an toàn và tiết kiệm",
            hero_sub: "Phần mềm mã nguồn mở viết bằng Rust giúp doanh nghiệp kiểm soát chất lượng mã AI tạo ra, chống sửa nhầm hệ thống và cắt giảm mạnh chi phí gọi API AI.",
            kpi_skills: "Quy chuẩn kỹ thuật nhúng sẵn",
            kpi_ides: "Trợ lý AI hỗ trợ tự động",
            kpi_tools: "Chốt kiểm soát quy trình",
            kpi_ram: "Chế độ mỏng siêu nhẹ",
            ba_kicker: "MÔ PHỎNG GIÁ TRỊ · DỄ HIỂU CHO NGƯỜI KHÔNG CHUYÊN IT",
            ba_title: "So sánh Trước và Sau khi có Agent-Guidance v2.0.5",
            ba_lead: "Chọn từng tình huống thực tế bên dưới để thấy rõ cách hệ thống bảo vệ sản phẩm và ngân sách cho doanh nghiệp.",
            gates_kicker: "6 CHỐT KIỂM SOÁT TỰ ĐỘNG",
            gates_title: "AI được dẫn dắt theo quy trình chuẩn như kỹ sư thực thụ",
            gates_lead: "Mỗi bước làm việc của AI đều đi qua cổng kiểm tra rõ ràng, giúp con người kiểm soát hoàn toàn thay vì AI tự làm tự chịu.",
            deck_kicker: "BẢNG ĐIỀU KHIỂN TRỰC QUAN (CHẠY THỰC TẾ)",
            deck_title: "Web Command Deck — Theo dõi chi phí & sức khỏe dự án",
            deck_caption: "Ảnh chụp thật từ Web Command Deck (v2.0.5): biểu đồ tiết kiệm token 24H/7D/30D/ALL và bản đồ liên kết toàn dự án.",
            eco_kicker: "TRIỂN KHAI ĐỒNG BỘ CHO ĐỘI NGŨ",
            eco_title: "Dùng chung 1 bộ quy chuẩn cho 8 công cụ AI phổ biến nhất",
            eco_lead: "Tự động cài đặt trên Windows, macOS, Linux; có thể tách bộ máy xử lý AI lên máy chủ dùng chung để máy nhân viên luôn nhẹ.",
            cta_tech: "Xem & Chạy thử 6 Công cụ Kỹ thuật (MCP) →",
            cta_note: "Dành cho Tech Lead / Hiring Manager muốn kiểm chứng payload & phản hồi thực tế",
            stats_saved: "TOKEN ĐÃ TIẾT KIỆM",
            stats_rate: "TỶ LỆ NÉN TIẾT KIỆM",
            stats_ram: "RAM CHẾ ĐỘ MỎNG",
            stats_skills: "KHO QUY CHUẨN",
            presets_label: "KỊCH BẢN KỸ THUẬT v2.0.5 (1-CLICK)",
            tools_label: "6 CÔNG CỤ MCP v2.0.5",
            payload_label: "DỮ LIỆU ĐẦU VÀO (JSON PAYLOAD)",
            run_btn: "Chạy Mô Phỏng Tool",
            clear_btn: "Xóa Nhật Ký",
            stream_label: "KẾT QUẢ (TÓM TẮT DỄ HIỂU + PHẢN HỒI MCP)",
            before_label: "KHÔNG CÓ AGENT-GUIDANCE",
            after_label: "CÓ AGENT-GUIDANCE v2.0.5",
            takeaway_label: "Ý nghĩa với Quản lý / HR:",
            plain_note_prefix: "Giải thích dễ hiểu: "
        },
        en: {
            back_home: "← Portfolio",
            mode_hr: "HR & Management View",
            mode_tech: "Technical / MCP (6 Tools)",
            view_repo: "GitHub ↗",
            hero_kicker: "EXECUTIVE SHOWCASE · AI ENGINEERING GOVERNANCE v2.0.5",
            hero_title: "Make AI Coding Assistants Predictable, Safe, and Cost-Effective",
            hero_sub: "An open-source Rust supervisor that turns autonomous AI coding tools into disciplined team contributors—preventing messy code, protecting production data, and cutting AI token waste.",
            kpi_skills: "Embedded Standards",
            kpi_ides: "Supported AI IDEs",
            kpi_tools: "Automated Control Gates",
            kpi_ram: "Thin Client Footprint",
            ba_kicker: "VALUE SIMULATOR · PLAIN-LANGUAGE GUIDE",
            ba_title: "Before vs. After Agent-Guidance v2.0.5",
            ba_lead: "Select an everyday team scenario below to see how automated AI supervision protects quality and budget.",
            gates_kicker: "6 AUTOMATED CHECKPOINTS",
            gates_title: "How Every AI Task Stays Structured from Plan to Handover",
            gates_lead: "Every AI action passes clear checkpoints so humans approve decisions instead of cleaning up hidden mistakes later.",
            deck_kicker: "BUILT-IN VISUAL OVERSIGHT",
            deck_title: "Web Command Deck (Actual Product Screen)",
            deck_caption: "Actual Web Command Deck screenshot (v2.0.5): live 24H/7D/30D/ALL savings charts and interactive dependency maps.",
            eco_kicker: "UNIFIED TEAM GOVERNANCE",
            eco_title: "One Quality Standard Across 8 Major AI Coding Assistants",
            eco_lead: "One-command setup on Windows, macOS, and Linux, plus optional shared Remote ML Worker so developer laptops stay fast.",
            cta_tech: "Inspect 6 Live MCP Tools →",
            cta_note: "For Tech Leads & Hiring Managers: test real v2.0.5 payloads & outputs",
            stats_saved: "COMPACTED TOKENS SAVED",
            stats_rate: "COMPACTION SAVINGS",
            stats_ram: "THIN CLIENT RAM",
            stats_skills: "SKILL CATALOG",
            presets_label: "1-CLICK v2.0.5 TECHNICAL PRESETS",
            tools_label: "6 MCP TOOLS (v2.0.5 SURFACE)",
            payload_label: "TOOL INPUT (JSON PAYLOAD)",
            run_btn: "Run Tool Simulation",
            clear_btn: "Clear Stream",
            stream_label: "EXECUTION OUTPUT (HR SUMMARY + MCP JSON)",
            before_label: "WITHOUT AGENT-GUIDANCE",
            after_label: "WITH AGENT-GUIDANCE v2.0.5",
            takeaway_label: "Business / HR Impact:",
            plain_note_prefix: "Plain-language summary: "
        }
    };

    const HR_SCENARIOS = [
        {
            id: "quality_safety",
            tag: "01 · QUALITY & SAFETY",
            name_vi: "Chống code rối & Tự ngắt lỗi",
            name_en: "Prevent Messy Code & Fail Loops",
            before_title_vi: "AI viết dồn 1,200 dòng & sửa lặp vô tận",
            before_title_en: "AI writes 1,200-line monoliths & loops blindly",
            before_points_vi: [
                "Trộn lẫn giao diện, nghiệp vụ và dữ liệu vào 1 tệp lớn — nhân sự mới tiếp quản rất khó bảo trì.",
                "Sửa sai dễ làm hỏng tính năng cũ hoặc chạy lệnh test chạm vào cấu hình / dữ liệu thật.",
                "Gặp lỗi là AI tự sửa lặp lại hàng chục lần tốn thời gian và tiền API."
            ],
            before_points_en: [
                "Mixes UI, business logic, and database code into sprawling files that new hires struggle to maintain.",
                "Blind test runs risk touching live configs or corrupting user data without a backup point.",
                "Stuck in repetitive edit-fail loops that burn hours and API budget."
            ],
            before_metric_label_vi: "Rủi ro nợ kỹ thuật & lỗi lặp",
            before_metric_label_en: "Rework & loop failure risk",
            before_pct: 88,
            after_title_vi: "Cảnh báo cấu trúc + Sao lưu + Ngắt mạch 3 lần",
            after_title_en: "Structure checks + Snapshot + 3-Try Circuit Breaker",
            after_points_vi: [
                "Cảnh báo mềm vượt ngưỡng 300 dòng, kiểm tra độ phức tạp hàm và nhắc tách module gọn gàng.",
                "Tự tạo bản sao lưu trước khi sửa, chặn lệnh test thiếu an toàn (TEST_SAFETY_VIOLATION).",
                "Tự động khóa sửa sau 3 lần thử lỗi liên tiếp để bàn giao con người xử lý."
            ],
            after_points_en: [
                "Soft 300-LOC cohesion & AST complexity alerts keep functions concise (15–40 lines) and modular.",
                "Pre-edit rollback snapshots and safety gates block destructive test commands before execution.",
                "3-attempt Fix Circuit Breaker stops blind loops automatically and hands control to a human engineer."
            ],
            after_metric_label_vi: "Mức độ kiểm soát & an toàn mã nguồn",
            after_metric_label_en: "Code maintainability & safety",
            after_pct: 96,
            takeaway_vi: "Giảm mạnh chi phí bảo trì về sau — không phụ thuộc vào 1 cá nhân.",
            takeaway_en: "Cuts long-term maintenance cost—code stays clean even across team handovers.",
            pill_vi: "Bảo vệ chất lượng & An toàn dữ liệu",
            pill_en: "Protected Code & Data Safety"
        },
        {
            id: "cost_tokens",
            tag: "02 · COST EFFICIENCY",
            name_vi: "Cắt giảm lãng phí chi phí AI",
            name_en: "Cut Wasted AI API Costs",
            before_title_vi: "Đọc tràn lan cả dự án & lặp quy tắc mỗi lượt",
            before_title_en: "Dumps entire files & repeats static rules every turn",
            before_points_vi: [
                "AI đọc toàn bộ hàng nghìn dòng mã chỉ để tìm 1 hàm nhỏ — nhanh đầy bộ nhớ hội thoại.",
                "Mỗi lượt trao đổi lại gửi lại nguyên bộ hướng dẫn dài dòng gây đội chi phí token.",
                "Mất ngữ cảnh giữa chừng khiến AI quên quy ước ban đầu."
            ],
            before_points_en: [
                "Reads entire multi-thousand-line files just to inspect one function, filling context early.",
                "Repeats static rules, verbose templates, and huge skill docs on every turn.",
                "Context bloat makes AI forget earlier architectural decisions."
            ],
            before_metric_label_vi: "Mức tiêu hao ngữ cảnh dư thừa",
            before_metric_label_en: "Redundant context overhead",
            before_pct: 84,
            after_title_vi: "Bản đồ 3 tầng GraphRAG & Bộ nén Token v2.0.4+",
            after_title_en: "3-Tier GraphRAG Map & Token Compaction Engine",
            after_points_vi: [
                "Xây bản đồ dự án 3 tầng bằng Rust + SQLite để AI chỉ đọc đúng cụm code 1-hop (<250 dòng).",
                "Khử lặp banner hướng dẫn theo phiên, thu gọn khung xương tệp lớn (>300 dòng) và cắt lát hướng dẫn.",
                "Theo dõi số token thực tế đã tiết kiệm trực tiếp trên Web Command Deck."
            ],
            after_points_en: [
                "3-tier Hierarchical Leiden GraphRAG lets AI read only exact 1-hop dependencies (<250 LOC).",
                "Session deduplication sends rule banners once, folds large AST skeletons, and slices large skills.",
                "Tracks real original vs. compacted token spend live in the Web Command Deck."
            ],
            after_metric_label_vi: "Hiệu quả tinh gọn ngữ cảnh thực tế",
            after_metric_label_en: "Context compaction efficiency",
            after_pct: 94,
            takeaway_vi: "Tiết kiệm đáng kể ngân sách API AI hàng tháng và tăng tốc độ phản hồi.",
            takeaway_en: "Lowers recurring monthly AI API bills while keeping answers fast and accurate.",
            pill_vi: "Giảm lãng phí Token v2.0.4+",
            pill_en: "Compacted Token Spend"
        },
        {
            id: "skills_precision",
            tag: "03 · TEAM STANDARDS",
            name_vi: "629 quy chuẩn chọn lọc đúng việc",
            name_en: "629 Standards Matched to Task",
            before_title_vi: "Nhồi nhét hướng dẫn rời rạc, AI làm theo cảm tính",
            before_title_en: "Prompt bloat & inconsistent ad-hoc outputs",
            before_points_vi: [
                "Đưa quá nhiều quy chuẩn cùng lúc làm AI nhiễu thông tin và bỏ sót yêu cầu bảo mật.",
                "Mỗi lập trình viên dùng 1 kiểu prompt khác nhau — chất lượng đầu ra không đồng đều.",
                "AI tự áp dụng cách làm không phù hợp văn hóa kỹ thuật công ty."
            ],
            before_points_en: [
                "Stuffing dozens of checklists into the prompt dilutes focus and leads to missed security rules.",
                "Different prompts across team members produce inconsistent code quality.",
                "AI applies random patterns without human team sign-off."
            ],
            before_metric_label_vi: "Độ lệch chuẩn giữa các lần làm việc",
            before_metric_label_en: "Output inconsistency rate",
            before_pct: 79,
            after_title_vi: "Tìm kiếm 2 giai đoạn trên 629 quy chuẩn & Cổng duyệt người",
            after_title_en: "2-Stage Neural Search (629 Skills) + Human Gate",
            after_points_vi: [
                "Lọc nhanh 629 quy chuẩn tích hợp sẵn bằng AI vector cục bộ kết hợp xếp hạng chéo thông minh.",
                "Bắt buộc hỏi người dùng xác nhận chọn kỹ năng trước khi nạp hướng dẫn chi tiết.",
                "Hỗ trợ ghi đè quy chuẩn riêng của nội bộ doanh nghiệp."
            ],
            after_points_en: [
                "2-stage retrieval + cross-encoder reranking picks exact guides from 629 embedded skills.",
                "Requires explicit human confirmation before loading specialized instructions into context.",
                "Supports custom team-local standards that override defaults."
            ],
            after_metric_label_vi: "Độ chuẩn hóa & đồng nhất toàn đội ngũ",
            after_metric_label_en: "Team standard compliance",
            after_pct: 95,
            takeaway_vi: "Nhân sự mới hay cộng tác viên dùng AI vẫn ra sản phẩm đồng chuẩn như Senior.",
            takeaway_en: "Even junior hires or contractors produce consistent, policy-compliant outputs.",
            pill_vi: "629 Quy chuẩn có Con người duyệt",
            pill_en: "629 Human-Approved Skills"
        },
        {
            id: "lightweight_rollout",
            tag: "04 · TEAM ROLLOUT",
            name_vi: "Triển khai nhẹ cho 8 công cụ AI",
            name_en: "Lightweight Rollout Across 8 IDEs",
            before_title_vi: "Mỗi IDE cấu hình 1 kiểu & ngốn hàng GB RAM",
            before_title_en: "Fragmented IDE setup & gigabytes of RAM per window",
            before_points_vi: [
                "Mở nhiều cửa sổ làm việc với mô hình AI cục bộ khiến máy nhân viên chậm giật.",
                "Đội ngũ dùng lẫn Claude Code, Cursor, Copilot, Gemini CLI khó áp chung 1 quy trình.",
                "Mất mạng hoặc thiếu server là quy trình kiểm tra ngưng hoạt động."
            ],
            before_points_en: [
                "Loading local neural models inside every IDE window consumes gigabytes of RAM.",
                "Teams split across Claude, Cursor, Copilot, and Gemini CLI lack unified enforcement.",
                "External dependencies break workflows whenever offline."
            ],
            before_metric_label_vi: "Gánh nặng vận hành & cấu hình",
            before_metric_label_en: "IT setup & resource overhead",
            before_pct: 82,
            after_title_vi: "1 lệnh cài đặt 8 IDE · Client ~15MB + Remote ML Worker",
            after_title_en: "Auto --setup for 8 IDEs · ~15MB Client + Shared Worker",
            after_points_vi: [
                "Chế độ mỏng (~15MB RAM) kết nối tới Remote ML Worker dùng chung qua xác thực Bearer.",
                "Tự nhận diện và cấu hình cho 8 IDE lớn chỉ với `npx` / PowerShell / Bash / Homebrew.",
                "Tự chuyển sang tìm kiếm SQLite FTS5 ngoại tuyến khi mất kết nối Worker."
            ],
            after_points_en: [
                "Thin local client (~15MB RAM) offloads ML scoring to a shared Remote ML Worker (`--server`).",
                "Interactive `--setup` configures all 8 major IDEs across Windows, macOS, and Linux.",
                "Automatically falls back to offline SQLite FTS5 if the worker is unreachable."
            ],
            after_metric_label_vi: "Độ gọn nhẹ & sẵn sàng triển khai thực tế",
            after_metric_label_en: "Deployment readiness & lightness",
            after_pct: 97,
            takeaway_vi: "Đầu tư 1 lần chạy cho toàn bộ phòng IT — không bó buộc vào 1 hãng AI duy nhất.",
            takeaway_en: "Deploy once across your entire engineering org without vendor lock-in.",
            pill_vi: "~15MB Siêu nhẹ · 8 Công cụ AI",
            pill_en: "~15MB Thin · 8 AI Tools"
        }
    ];

    const CONTROL_GATES = [
        { step_vi: "1. Khởi tạo & Nhận diện kiến trúc", step_en: "1. Task Kickoff & Blueprint", tool: "task_pipeline", desc_vi: "Quét cấu trúc dự án ngay lượt đầu, gợi ý quy chuẩn phù hợp và đặt đường ranh giới thiết kế.", desc_en: "Detects project architecture on Turn 1, surfaces relevant standards, and sets clear boundaries." },
        { step_vi: "2. Chọn lọc quy chuẩn có duyệt", step_en: "2. Human-Approved Skills", tool: "select_skills", desc_vi: "Chỉ nạp đúng hướng dẫn được con người xác nhận — tránh nhồi nhét làm AI mất tập trung.", desc_en: "Loads specialized checklists only after explicit human confirmation—zero prompt clutter." },
        { step_vi: "3. Tra cứu chuẩn & Hợp đồng test", step_en: "3. Standards & Test Safety", tool: "guidance", desc_vi: "Tìm kiếm trong 629 quy chuẩn và đăng ký lệnh kiểm thử an toàn trước khi hoàn tất.", desc_en: "Searches 629 embedded skills and registers safe, verified test checks before completion." },
        { step_vi: "4. Đọc ngữ cảnh gọn 3 tầng", step_en: "4. Smart 3-Tier Code Reading", tool: "project_context", desc_vi: "Chỉ đọc đúng cụm hàm liên quan (<250 dòng) theo bản đồ GraphRAG và gấp gọn tệp lớn.", desc_en: "Reads targeted 1-hop code bundles (<250 LOC) via GraphRAG instead of dumping huge files." },
        { step_vi: "5. Cổng duyệt sửa, Sao lưu & Ngắt lỗi", step_en: "5. Edit Gate, Snapshot & Breaker", tool: "workflow_gate", desc_vi: "Phê duyệt theo lô, tự sao lưu để hoàn tác, cảnh báo hàm phức tạp và tự ngắt sau 3 lần lỗi.", desc_en: "Requires plan sign-off, saves rollback snapshots, flags high complexity, and stops 3-try fail loops." },
        { step_vi: "6. Ghi nhớ & Bàn giao liên phiên", step_en: "6. Memory & Cross-Agent Handover", tool: "session_continuity", desc_vi: "Lưu bài học kinh nghiệm, nhật ký thay đổi thật và tóm tắt bàn giao cho ca / trợ lý AI sau.", desc_en: "Preserves project learnings, snapshot diffs, and crisp handover briefs across sessions." }
    ];

    const DASHBOARD_HIGHLIGHTS = [
        { title_vi: "Biểu đồ tiết kiệm Token (24H / 7D / 30D / ALL)", title_en: "Live Cost & Token Savings (24H / 7D / 30D / ALL)", desc_vi: "Đo lường minh bạch lượng token gốc so với lượng sau nén và tốc độ phản hồi từng công cụ.", desc_en: "Transparently compares raw vs. compacted token usage and per-tool response latency." },
        { title_vi: "Bản đồ mã nguồn 2D / 3D trực quan", title_en: "Interactive 2D / 3D Project Dependency Map", desc_vi: "Hiển thị cụm tính năng và mối liên hệ hàm (Radial Edge Bundling) để quản lý dễ nhìn tổng thể.", desc_en: "Visualizes feature clusters and symbol dependencies so leads see architecture health at a glance." },
        { title_vi: "Tùy chỉnh quy tắc không cần sửa mã", title_en: "No-Code Micro-Rules Editor (/#rules)", desc_vi: "Thay đổi nhắc nhở cho dự án hoặc toàn công ty trực tiếp trên giao diện trình duyệt.", desc_en: "Customize global or project reminders straight from the browser—zero Rust recompiles." },
        { title_vi: "Quản trị kho 629 kỹ năng (/#skills)", title_en: "In-Browser 629-Skill Manager (/#skills)", desc_vi: "Duyệt, thử nghiệm độ khớp, thêm quy chuẩn nội bộ hoặc ẩn kỹ năng không dùng.", desc_en: "Browse, test search relevance, stage custom org skills, or hide irrelevant entries." }
    ];

    const SUPPORTED_IDES = [
        "Antigravity IDE", "Claude Code & Desktop", "Cursor", "GitHub Copilot (VS Code)",
        "Google Gemini CLI", "Windsurf", "OpenCode", "Codex", "Windows · macOS · Linux", "Daemon / Remote Worker"
    ];

    window.AgShowcaseData = { UI_I18N, HR_SCENARIOS, CONTROL_GATES, DASHBOARD_HIGHLIGHTS, SUPPORTED_IDES };
})();
