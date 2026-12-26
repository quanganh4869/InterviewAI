import {
  buildInterviewContextSnapshot,
  buildPersonalizedEvaluation,
  generatePersonalizedQuestions,
} from "../utils/personalizationEngine.js";

export const demoEnabled = import.meta.env.DEV && import.meta.env.VITE_DEMO_MODE !== "false";
const key = "interview-demo-role";

export const roles = [
  { role: "user", label: "Ứng viên", name: "Nguyễn Minh Anh", hint: "Quản lý hồ sơ, tìm việc và luyện phỏng vấn" },
  { role: "HR", label: "Nhà tuyển dụng", name: "Lê Thanh Hà", hint: "Quản lý vị trí tuyển dụng và ứng viên" },
  { role: "admin", label: "Quản trị viên", name: "Trần Quốc Bảo", hint: "Xem thống kê, người dùng và gói dịch vụ" },
];

const date = (days) => new Date(Date.now() - days * 86400000).toISOString();

const users = roles.map(({ role, name }, i) => ({
  id: i + 1,
  role,
  name,
  email: `${role.toLowerCase()}@example.test`,
  plan_id: 1,
  plan_name: "free",
  needs_role_plan_setup: false,
  is_active: true,
  created_at: date(i + 4),
}));

export const demoUser = () => {
  if (!demoEnabled) return null;
  const storedRole = sessionStorage.getItem(key);
  if (storedRole) return users.find((u) => u.role === storedRole) || users[0];
  return null;
};

export function chooseRole(role) {
  if (!demoEnabled) return;
  if (users.some((u) => u.role === role)) sessionStorage.setItem(key, role);
  else sessionStorage.removeItem(key);
  location.assign(demoUser() ? "/dashboard" : "/login");
}

const jobs = [
  {
    id: 1,
    title: "Chuyên viên Kinh doanh B2B",
    company: "An Phát Solutions",
    location: "TP.HCM",
    description:
      "Tìm kiếm, tư vấn giải pháp cho khách hàng doanh nghiệp, xây dựng mối quan hệ dài hạn và đạt mục tiêu doanh số theo quý.",
    requirements:
      "Kỹ năng giao tiếp và đàm phán tốt, có kinh nghiệm tư vấn bán hàng từ 1 năm trở lên, chủ động trong công việc.",
    work_type: "Toàn thời gian",
    level: "Junior / Middle",
    status: "published",
    created_at: date(1),
  },
  {
    id: 2,
    title: "Chuyên viên Chăm sóc Khách hàng",
    company: "Nova Retail",
    location: "Hà Nội",
    description:
      "Tiếp nhận và giải đáp thắc mắc khách hàng đa kênh, xử lý khiếu nại chuyên nghiệp và phối hợp cùng đội vận hành cải thiện trải nghiệm.",
    requirements:
      "Giọng nói rõ ràng, kiên nhẫn, kỹ năng giải quyết tình huống tốt và sử dụng thành thạo công cụ văn phòng.",
    work_type: "Hybrid",
    level: "Junior",
    status: "published",
    created_at: date(2),
  },
  {
    id: 3,
    title: "Frontend Developer",
    company: "Orbit Tech",
    location: "Đà Nẵng",
    description:
      "Phối hợp cùng nhóm sản phẩm xây dựng giao diện web hiện đại, tối ưu trải nghiệm người dùng và hiệu năng tải trang.",
    requirements:
      "Thành thạo React, JavaScript/TypeScript, CSS responsive và có tư duy thiết kế giao diện sạch sẽ.",
    work_type: "Hybrid",
    level: "Junior",
    status: "published",
    created_at: date(3),
  },
];

const docs = [
  {
    id: 1,
    user_id: 1,
    document_type: "cv",
    created_at: date(1),
    file_name: "Nguyen_Minh_Anh_Ho_So.pdf",
    metadata_json: {
      title: jobs[0].title,
      company: jobs[0].company,
      target_role: jobs[0].title,
      summary: "2 năm kinh nghiệm tư vấn khách hàng doanh nghiệp và phát triển thị trường.",
    },
  },
  {
    id: 2,
    user_id: 2,
    document_type: "jd",
    created_at: date(1),
    file_name: "Mo_Ta_Cong_Viec_Kinh_Doanh_B2B.pdf",
    metadata_json: {
      title: jobs[0].title,
      company: jobs[0].company,
      target_role: jobs[0].title,
      summary: jobs[0].description,
    },
  },
];

function buildSampleQuestions(sessionId, roleTitle) {
  return [
    {
      id: sessionId * 100 + 1,
      session_id: sessionId,
      order_index: 1,
      question_order: 1,
      category: "Mở đầu",
      question_text: `Chào bạn, bạn hãy giới thiệu ngắn gọn về bản thân và lý do bạn quan tâm đến vị trí ${roleTitle}?`,
      expected_points: ["Trình bày mạch lạc kinh nghiệm liên quan", "Thể hiện động lực rõ ràng với công việc"],
    },
    {
      id: sessionId * 100 + 2,
      session_id: sessionId,
      order_index: 2,
      question_order: 2,
      category: "Tình huống thực tế",
      question_text:
        "Hãy kể về một tình huống khó khăn bạn từng gặp với khách hàng hoặc đồng nghiệp và cách bạn đã xử lý.",
      expected_points: ["Mô tả rõ bối cảnh (STAR)", "Nêu hành động cụ thể và kết quả đo lường được"],
    },
    {
      id: sessionId * 100 + 3,
      session_id: sessionId,
      order_index: 3,
      question_order: 3,
      category: "Chuyên môn",
      question_text: `Theo bạn, 3 yếu tố quan trọng nhất để làm tốt vai trò ${roleTitle} trong 90 ngày đầu tiên là gì?`,
      expected_points: ["Hiểu đúng mục tiêu công việc", "Có kế hoạch hành động thực tế"],
    },
    {
      id: sessionId * 100 + 4,
      session_id: sessionId,
      order_index: 4,
      question_order: 4,
      category: "Tổng kết",
      question_text: "Bạn có câu hỏi nào muốn trao đổi thêm về môi trường làm việc hoặc kỳ vọng cho vị trí này không?",
      expected_points: ["Đặt câu hỏi thể hiện sự tìm hiểu kỹ về công việc"],
    },
  ];
}

function buildDemoEvaluation(roleTitle, overall = 84) {
  return {
    overall_score: overall,
    communication_score: Math.min(96, overall + 2),
    technical_score: Math.max(68, overall - 3),
    jd_alignment_score: Math.min(95, overall + 4),
    evaluation: {
      summary: `Ứng viên thể hiện phong thái tự tin, trả lời có trọng tâm và bám sát yêu cầu thực tế của vị trí ${roleTitle}.`,
      strengths: [
        "Cách diễn đạt rõ ràng, mạch lạc và giữ được nhịp giao tiếp tự nhiên.",
        "Biết liên hệ ví dụ thực tế từ kinh nghiệm làm việc trước đây.",
      ],
      improvements: [
        "Nên bổ sung thêm số liệu cụ thể về kết quả đạt được ở phần xử lý tình huống.",
        "Có thể tóm tắt ngắn gọn hơn ở câu trả lời giới thiệu bản thân (khoảng 60–90 giây).",
      ],
      hiring_recommendation: overall >= 80 ? "Phù hợp — Đề xuất phỏng vấn vòng tiếp theo" : "Cân nhắc — Cần trao đổi thêm về chuyên môn",
    },
  };
}

let nextDocId = 3;

let nextSessionId = 4;
const sessions = [
  {
    id: 1,
    session_type: "official",
    status: "completed",
    candidate_user_id: 101,
    candidate_name: "Trần Hải Nam",
    candidate_email: "hainam.demo@example.test",
    candidate_user: { ...users[0], id: 101, name: "Trần Hải Nam", email: "hainam.demo@example.test" },
    job_posting: jobs[0],
    job_posting_id: jobs[0].id,
    cv_document_id: 1,
    created_at: date(1),
    updated_at: date(1),
    practice_config: { target_role: jobs[0].title, focus: "General interview", language: "vi" },
    questions: buildSampleQuestions(1, jobs[0].title),
    answers: [
      {
        id: 101,
        question_id: 101,
        transcript:
          "Tôi có 2 năm kinh nghiệm tư vấn khách hàng doanh nghiệp, từng duy trì tỷ lệ gia hạn hợp đồng đạt 92% trong năm gần nhất.",
        duration_seconds: 52,
      },
      {
        id: 102,
        question_id: 102,
        transcript:
          "Khi khách hàng không hài lòng về tiến độ triển khai, tôi chủ động lắng nghe, lập kế hoạch khắc phục trong 48 giờ và giữ lại được hợp đồng.",
        duration_seconds: 68,
      },
    ],
    evaluation: buildDemoEvaluation(jobs[0].title, 86),
  },
  {
    id: 2,
    session_type: "official",
    status: "completed",
    candidate_user_id: 102,
    candidate_name: "Phạm Gia Huy",
    candidate_email: "giahuy.demo@example.test",
    candidate_user: { ...users[0], id: 102, name: "Phạm Gia Huy", email: "giahuy.demo@example.test" },
    job_posting: jobs[0],
    job_posting_id: jobs[0].id,
    cv_document_id: 1,
    created_at: date(2),
    updated_at: date(2),
    practice_config: { target_role: jobs[0].title, focus: "Behavioral & STAR", language: "vi" },
    questions: buildSampleQuestions(2, jobs[0].title),
    answers: [
      {
        id: 201,
        question_id: 201,
        transcript:
          "Tôi xuất phát từ chăm sóc khách hàng và chuyển sang kinh doanh được 1 năm, mạnh về lắng nghe nhu cầu và theo sát sau bán hàng.",
        duration_seconds: 48,
      },
    ],
    evaluation: buildDemoEvaluation(jobs[0].title, 78),
  },
  {
    id: 3,
    session_type: "practice",
    status: "completed",
    candidate_user_id: 1,
    candidate_name: "Nguyễn Minh Anh",
    candidate_email: "user@example.test",
    candidate_user: users[0],
    job_posting: jobs[1],
    job_posting_id: jobs[1].id,
    cv_document_id: 1,
    created_at: date(3),
    updated_at: date(3),
    practice_config: { target_role: jobs[1].title, focus: "General interview", language: "vi" },
    questions: buildSampleQuestions(3, jobs[1].title),
    answers: [
      {
        id: 301,
        question_id: 301,
        transcript:
          "Tôi yêu thích công việc hỗ trợ khách hàng và luôn ưu tiên lắng nghe để giải quyết triệt để vấn đề ngay lần liên hệ đầu tiên.",
        duration_seconds: 44,
      },
    ],
    evaluation: buildDemoEvaluation(jobs[1].title, 82),
  },
];

let nextAnalysisId = 2;
const analyses = [
  {
    id: 1,
    cv_document_id: 1,
    job_posting_id: 1,
    job_title: jobs[0].title,
    company_name: jobs[0].company,
    cv_file_name: docs[0].file_name,
    overall_score: 84,
    score_breakdown: {
      semantic_score: 86,
      skill_score: 82,
      experience_score: 80,
      confidence: 88,
    },
    skill_gap: {
      matched_hard_skills: ["Tư vấn khách hàng B2B", "Đàm phán hợp đồng", "Quản lý CRM", "Trình bày giải pháp"],
      missing_hard_skills: ["Phân tích phễu doanh thu theo quý", "Tiếng Anh thương mại nâng cao"],
    },
    executive_summary:
      "Hồ sơ của bạn phù hợp cao (84/100) với vị trí Chuyên viên Kinh doanh B2B. Kinh nghiệm tư vấn và chăm sóc khách hàng doanh nghiệp là điểm mạnh rõ rệt.",
    deep_experience_alignment:
      "Kinh nghiệm 2 năm làm việc trực tiếp với khách hàng doanh nghiệp đáp ứng tốt yêu cầu cốt lõi của vị trí. Nếu bổ sung thêm các con số đo lường doanh số và tỷ lệ chuyển đổi trong CV, hồ sơ sẽ thuyết phục hơn nữa.",
    actionable_recommendations: [
      "Bổ sung 2–3 con số cụ thể về doanh số hoặc tỷ lệ giữ chân khách hàng trong phần kinh nghiệm.",
      "Chuẩn bị trước một tình huống đàm phán thành công theo cấu trúc Hoàn cảnh – Hành động – Kết quả.",
      "Luyện tập trả lời câu hỏi về cách xử lý khi khách hàng từ chối vì ngân sách.",
    ],
    created_at: date(1),
  },
];

const plans = ["free", "pro", "ultra"].map((name, i) => ({
  id: i + 1,
  name,
  price: [0, 99000, 199000][i],
  description: "Gói minh họa",
  practice_sessions_per_day: i + 1,
  cv_upload_limit: 5,
  jd_upload_limit: 5,
}));

function page(items) {
  return { items, total: items.length, page: 1, page_size: 20, unread_count: 0 };
}

const MAINTENANCE_STORAGE_KEY = "interviewai_maintenance_notice";

function loadPersistedMaintenance() {
  const fallback = {
    enabled: false,
    announcement_active: false,
    message: "Hệ thống đang bảo trì định kỳ. Vui lòng quay lại sau ít phút.",
    scheduled_start: null,
    scheduled_end: null,
    updated_at: null,
    updated_by: null,
  };
  if (typeof localStorage === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(MAINTENANCE_STORAGE_KEY);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

function savePersistedMaintenance(state) {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(MAINTENANCE_STORAGE_KEY, JSON.stringify(state));
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("maintenance-notice-updated", { detail: state }));
    }
  } catch {
    // ignore storage quota errors
  }
}

const demoOps = {
  maintenance: loadPersistedMaintenance(),
  feature_flags: { personalized_interview_v2: true, ai_3d_interviewer: true, public_job_board: true },
  ip_rules: [],
  audit_logs: [],
  logs: [
    {
      id: "req-demo-01",
      request_id: "req-demo-01",
      timestamp: new Date().toISOString(),
      level: "info",
      category: "api",
      service: "chat-backend",
      method: "GET",
      endpoint: "/v1_0/admin/statistics",
      status_code: 200,
      latency_ms: 28.4,
      ip: "127.0.0.1",
      user_agent: "Demo Browser Session",
      user_id: "3",
      user_email: "admin@example.test",
    },
    {
      id: "req-u1-01",
      request_id: "req-u1-01",
      timestamp: date(0),
      level: "info",
      category: "auth",
      service: "chat-backend",
      method: "POST",
      endpoint: "/v1_0/auth/login",
      status_code: 200,
      latency_ms: 42.1,
      ip: "113.161.42.18",
      user_agent: "Mozilla/5.0 Chrome/131",
      user_id: "1",
      user_email: "user@example.test",
    },
    {
      id: "req-u1-02",
      request_id: "req-u1-02",
      timestamp: date(0),
      level: "info",
      category: "api",
      service: "chat-backend",
      method: "POST",
      endpoint: "/v1_0/interview-sessions/practice",
      status_code: 201,
      latency_ms: 145.6,
      ip: "113.161.42.18",
      user_agent: "Mozilla/5.0 Chrome/131",
      user_id: "1",
      user_email: "user@example.test",
    },
    {
      id: "req-u1-03",
      request_id: "req-u1-03",
      timestamp: date(1),
      level: "warn",
      category: "api",
      service: "chat-backend",
      method: "POST",
      endpoint: "/v1_0/document/upload/cv",
      status_code: 413,
      latency_ms: 61.2,
      ip: "113.161.42.18",
      user_agent: "Mozilla/5.0 Chrome/131",
      user_id: "1",
      user_email: "user@example.test",
    },
    {
      id: "req-u2-01",
      request_id: "req-u2-01",
      timestamp: date(0),
      level: "info",
      category: "api",
      service: "chat-backend",
      method: "GET",
      endpoint: "/v1_0/job-postings/hr",
      status_code: 200,
      latency_ms: 33.8,
      ip: "14.232.98.54",
      user_agent: "Mozilla/5.0 Edge/131",
      user_id: "2",
      user_email: "hr@example.test",
    },
  ],
};

const EXTERNAL_LINKS_STORAGE_KEY = "interviewai_hr_external_links";
const PLATFORM_LABELS = {
  facebook: "Facebook",
  linkedin: "LinkedIn",
  itviec: "ITviec",
  topcv: "TopCV",
  vietnamworks: "VietnamWorks",
  careerviet: "CareerViet",
  other: "Kênh khác",
};

function loadDemoExternalLinks() {
  const seed = [
    {
      id: "ext-demo-1",
      job_posting_id: jobs[2]?.id || 3,
      job_posting_title: jobs[2]?.title || "Frontend Developer",
      platform: "itviec",
      platform_label: "ITviec",
      post_url: "https://itviec.com/it-jobs/frontend-developer-orbit-tech",
      post_title: "Tin tuyển Frontend Developer trên ITviec",
      auto_send_test_link: true,
      auto_reply_template:
        "Chào bạn, cảm ơn bạn đã quan tâm vị trí {{job_title}}. Bạn vui lòng thực hiện bài phỏng vấn AI tại: {{test_link}}",
      test_invite_token: "itv8x9a2",
      test_invite_path: `/viec-lam/${jobs[2]?.id || 3}?source=itviec&ref=itv8x9a2`,
      status: "active",
      created_by: "hr@example.test",
      created_at: date(1),
      updated_at: date(1),
    },
    {
      id: "ext-demo-2",
      job_posting_id: jobs[0]?.id || 1,
      job_posting_title: jobs[0]?.title || "Chuyên viên Kinh doanh B2B",
      platform: "facebook",
      platform_label: "Facebook",
      post_url: "https://www.facebook.com/groups/vieclamb2b/posts/1029384756",
      post_title: "Bài tuyển Sales B2B — Group Việc làm TP.HCM",
      auto_send_test_link: true,
      auto_reply_template:
        "Chào bạn, cảm ơn bạn đã quan tâm vị trí {{job_title}}. Mời bạn làm bài phỏng vấn đánh giá năng lực tại: {{test_link}}",
      test_invite_token: "fb4k2m9p",
      test_invite_path: `/viec-lam/${jobs[0]?.id || 1}?source=facebook&ref=fb4k2m9p`,
      status: "active",
      created_by: "hr@example.test",
      created_at: date(2),
      updated_at: date(2),
    },
  ];
  if (typeof localStorage === "undefined") return seed;
  try {
    const raw = localStorage.getItem(EXTERNAL_LINKS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : seed;
  } catch {
    return seed;
  }
}

function saveDemoExternalLinks(items) {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(EXTERNAL_LINKS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

let demoExternalLinks = loadDemoExternalLinks();

function parseBody(body) {
  if (!body) return {};
  if (typeof FormData !== "undefined" && body instanceof FormData) {
    const obj = {};
    body.forEach((value, k) => {
      obj[k] = value;
    });
    return obj;
  }
  if (typeof body === "string") {
    try {
      return JSON.parse(body);
    } catch {
      return {};
    }
  }
  return body;
}

export function demoResponse(path, options = {}) {
  const user = demoUser();
  const fail = (message = "Không tìm thấy dữ liệu demo phù hợp.", status = 400) =>
    Response.json({ success: false, message }, { status });

  if (!user) return fail("Vui lòng chọn vai trò demo trước khi sử dụng.", 401);

  const method = (options.method || "GET").toUpperCase();
  const url = new URL(path, location.origin);
  const route = url.pathname.replace(/^.*\/v1_0\//, "");
  const payload = parseBody(options.body);

  // --- POST / DELETE handlers for interactive Demo (Upload, Comparison, Interview & Admin Ops) ---
  if (method === "POST") {
    if (route === "admin/ops/ip-rules") {
      const target = String(payload.target || "").trim();
      if (!target) return fail("Địa chỉ IP hoặc CIDR không được để trống.", 400);
      if (payload.rule_type === "deny" && (target === "127.0.0.1" || target === "127.0.0.1/32")) {
        return fail("Không thể chặn địa chỉ IP hiện tại của bạn (127.0.0.1).", 400);
      }
      const rule = {
        id: Math.random().toString(36).slice(2, 10),
        target,
        rule_type: payload.rule_type === "allow" ? "allow" : "deny",
        reason: payload.reason || "Quản trị viên thiết lập",
        created_by: user.email,
        created_at: new Date().toISOString(),
        expires_at: null,
        active: true,
        hit_count: 0,
      };
      demoOps.ip_rules.unshift(rule);
      demoOps.audit_logs.unshift({
        id: Math.random().toString(36).slice(2, 10),
        timestamp: new Date().toISOString(),
        actor: user.email,
        action: rule.rule_type === "deny" ? "block_ip" : "allow_ip",
        target: rule.target,
        reason: rule.reason,
        result: "success",
      });
      return Response.json({ success: true, data: rule });
    }

    if (route === "admin/ops/maintenance") {
      const start = payload.clear_schedule
        ? null
        : payload.scheduled_start !== undefined
          ? payload.scheduled_start || null
          : demoOps.maintenance.scheduled_start;
      const end = payload.clear_schedule
        ? null
        : payload.scheduled_end !== undefined
          ? payload.scheduled_end || null
          : demoOps.maintenance.scheduled_end;

      if (start && end && new Date(end).getTime() <= new Date(start).getTime()) {
        return fail("Thời gian dự kiến hoàn thành phải sau thời gian bắt đầu.", 400);
      }

      demoOps.maintenance = {
        ...demoOps.maintenance,
        enabled: payload.enabled !== undefined ? Boolean(payload.enabled) : demoOps.maintenance.enabled,
        announcement_active:
          payload.announcement_active !== undefined
            ? Boolean(payload.announcement_active)
            : demoOps.maintenance.announcement_active,
        message:
          typeof payload.message === "string" && payload.message.trim()
            ? payload.message.trim()
            : demoOps.maintenance.message,
        scheduled_start: start,
        scheduled_end: end,
        updated_at: new Date().toISOString(),
        updated_by: user.email,
      };
      savePersistedMaintenance(demoOps.maintenance);

      const action =
        payload.announcement_active === true && payload.enabled === undefined
          ? "announce_maintenance"
          : payload.announcement_active === false && payload.enabled === undefined
            ? "clear_maintenance_announcement"
            : demoOps.maintenance.enabled
              ? "enable_maintenance"
              : "disable_maintenance";

      demoOps.audit_logs.unshift({
        id: Math.random().toString(36).slice(2, 10),
        timestamp: new Date().toISOString(),
        actor: user.email,
        action,
        target: "system",
        reason: demoOps.maintenance.message,
        result: "success",
      });
      return Response.json({ success: true, data: demoOps.maintenance });
    }

    if (route === "admin/ops/feature-flags") {
      demoOps.feature_flags[payload.key] = Boolean(payload.enabled);
      demoOps.audit_logs.unshift({
        id: Math.random().toString(36).slice(2, 10),
        timestamp: new Date().toISOString(),
        actor: user.email,
        action: "update_feature_flag",
        target: payload.key,
        reason: `Đặt trạng thái = ${Boolean(payload.enabled)}`,
        result: "success",
      });
      return Response.json({ success: true, data: { feature_flags: demoOps.feature_flags } });
    }

    const uploadMatch = route.match(/^document\/upload\/(cv|jd)$/);
    if (uploadMatch) {
      const docType = uploadMatch[1];
      const fileObj = payload.file;
      const fileName =
        (fileObj && typeof fileObj === "object" && fileObj.name) ||
        (docType === "cv" ? `Ho_So_Demo_${nextDocId}.pdf` : `Mo_Ta_Cong_Viec_${nextDocId}.pdf`);
      const newDoc = {
        id: nextDocId++,
        document_id: nextDocId - 1,
        user_id: user.id,
        document_type: docType,
        created_at: new Date().toISOString(),
        file_name: fileName,
        name: fileName,
        metadata_json: {
          title: payload.title || payload.target_role || jobs[0].title,
          company: payload.company || jobs[0].company,
          target_role: payload.target_role || payload.title || jobs[0].title,
          summary: payload.summary || "Tài liệu tải lên trong chế độ xem thử.",
        },
      };
      docs.unshift(newDoc);
      return Response.json({ success: true, data: newDoc });
    }

    if (route === "cv-jd-analysis/analyze") {
      const job = jobs.find((j) => j.id === Number(payload.job_posting_id)) || jobs[0];
      const cv = docs.find((d) => d.id === Number(payload.cv_document_id)) || docs[0];
      const created = {
        ...analyses[0],
        id: nextAnalysisId++,
        cv_document_id: cv.id,
        job_posting_id: job.id,
        job_title: job.title,
        company_name: job.company,
        cv_file_name: cv.file_name,
        executive_summary: `Hồ sơ của bạn đạt mức phù hợp 84/100 với vị trí ${job.title} tại ${job.company}. Kinh nghiệm và kỹ năng giao tiếp đáp ứng tốt yêu cầu chính.`,
        created_at: new Date().toISOString(),
      };
      analyses.unshift(created);
      return Response.json({ success: true, data: created });
    }

    if (route === "interview-sessions/compare") {
      const ids = Array.isArray(payload.session_ids) ? payload.session_ids.map(Number) : [];
      const selected = sessions.filter((s) => ids.includes(s.id));
      const pool = selected.length >= 2 ? selected : sessions.slice(0, 2);
      const candidates = pool.map((s) => {
        const ev = s.evaluation || buildDemoEvaluation(s.job_posting?.title || "Vị trí", 80);
        return {
          session_id: s.id,
          name: s.candidate_name || s.candidate_user?.name || `Ứng viên #${s.id}`,
          overall_score: ev.overall_score ?? 80,
          technical_score: ev.technical_score ?? 78,
          communication_score: ev.communication_score ?? 82,
          jd_alignment_score: ev.jd_alignment_score ?? 84,
          strengths: ev.evaluation?.strengths || [
            "Trả lời có cấu trúc, dễ theo dõi.",
            "Thể hiện sự chủ động và hiểu rõ yêu cầu công việc.",
          ],
          weaknesses: ev.evaluation?.improvements || [
            "Cần bổ sung thêm số liệu chứng minh kết quả cụ thể.",
          ],
          jd_fit_analysis: `Phù hợp tốt với vị trí ${s.job_posting?.title || "ứng tuyển"}, đáp ứng các tiêu chí giao tiếp và xử lý tình huống.`,
        };
      });
      const sorted = [...candidates].sort((a, b) => b.overall_score - a.overall_score);
      const top = sorted[0];
      return Response.json({
        success: true,
        data: {
          comparison_summary: `So sánh ${candidates.length} buổi phỏng vấn cho thấy ${top.name} (Phiên #${top.session_id}) có mức độ thể hiện nổi bật nhất với ${top.overall_score}/100 điểm, đặc biệt ở khả năng gắn kết câu trả lời với yêu cầu công việc.`,
          candidates,
          comparison_matrix: {
            technical_depth: `${top.name} trình bày quy trình làm việc rõ ràng và nêu được cách xử lý tình huống thực tế cụ thể hơn so với các phiên còn lại.`,
            communication: "Cả các phiên đối chiếu đều giữ nhịp trao đổi mạch lạc, tôn trọng người nghe và trả lời đúng trọng tâm câu hỏi.",
            problem_solving: `${top.name} có hướng tiếp cận vấn đề theo từng bước cụ thể, trong khi các phiên khác nên bổ sung thêm phương án dự phòng.`,
          },
          final_verdict: `Đề xuất ưu tiên trao đổi vòng tiếp theo với ${top.name} (Phiên #${top.session_id}). Lưu ý: đây là nhận xét tham khảo từ AI, quyết định cuối cùng thuộc về nhà tuyển dụng.`,
        },
      });
    }

    if (route === "interview-sessions") {
      const linkedAnalysis = payload.analysis_id
        ? analyses.find((a) => a.id === Number(payload.analysis_id))
        : null;
      const targetJobId = payload.job_posting_id || linkedAnalysis?.job_posting_id || null;
      const job = targetJobId ? jobs.find((j) => j.id === Number(targetJobId)) || null : null;
      const roleTitle = payload.practice_config?.target_role || job?.title || "Công việc tùy chọn";
      const cvDoc = payload.cv_document_id
        ? docs.find((d) => d.id === Number(payload.cv_document_id))
        : null;
      const snapshot =
        payload.practice_config?.context_snapshot ||
        buildInterviewContextSnapshot({
          industryId: payload.practice_config?.industry_id,
          roleTitle,
          experienceLevel: payload.practice_config?.experience_level || "junior",
          focusAreas: payload.practice_config?.focus_areas || ["comprehensive"],
          cvFileName: cvDoc?.file_name || "",
          customJdText: payload.practice_config?.custom_jd || "",
          presetId: payload.practice_config?.preset_id || "standard",
          language: payload.practice_config?.language || "vi",
        });
      const questionCount = Number(payload.practice_config?.question_count || 5);
      const newId = nextSessionId++;
      const created = {
        id: newId,
        session_type: payload.session_type || "practice",
        status: "in_progress",
        candidate_user_id: user.id,
        candidate_name: user.name,
        candidate_email: user.email,
        candidate_user: user,
        job_posting: job,
        job_posting_id: job?.id || null,
        cv_document_id: payload.cv_document_id || linkedAnalysis?.cv_document_id || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        practice_config: {
          ...(payload.practice_config || {}),
          target_role: roleTitle,
          context_snapshot: snapshot,
        },
        questions: generatePersonalizedQuestions(newId, snapshot, questionCount),
        answers: [],
        evaluation: null,
      };
      sessions.unshift(created);
      return Response.json({ success: true, data: created });
    }

    const genMatch = route.match(/^interview-sessions\/(\d+)\/questions\/generate$/);
    if (genMatch) {
      const sid = Number(genMatch[1]);
      const session = sessions.find((s) => s.id === sid);
      if (!session) return fail("Không tìm thấy phiên phỏng vấn.", 404);
      if (!session.questions?.length) {
        session.questions = buildSampleQuestions(sid, session.job_posting?.title || "Công việc");
      }
      return Response.json({ success: true, data: session });
    }

    const ansMatch = route.match(/^interview-sessions\/(\d+)\/answers$/);
    if (ansMatch) {
      const sid = Number(ansMatch[1]);
      const session = sessions.find((s) => s.id === sid);
      if (!session) return fail("Không tìm thấy phiên phỏng vấn.", 404);
      const qid = Number(payload.question_id);
      const transcript =
        String(payload.client_transcript || "").trim() ||
        "Tôi đã trình bày kinh nghiệm liên quan và cách xử lý tình huống thực tế trong công việc.";
      const answer = {
        id: Date.now(),
        session_id: sid,
        question_id: qid,
        transcript,
        duration_seconds: Number(payload.duration_seconds || 35),
        created_at: new Date().toISOString(),
      };
      session.answers = [...(session.answers || []).filter((a) => a.question_id !== qid), answer];
      return Response.json({ success: true, data: answer });
    }

    const finishMatch = route.match(/^interview-sessions\/(\d+)\/finish$/);
    if (finishMatch) {
      const sid = Number(finishMatch[1]);
      const session = sessions.find((s) => s.id === sid);
      if (!session) return fail("Không tìm thấy phiên phỏng vấn.", 404);
      session.status = "completed";
      session.updated_at = new Date().toISOString();
      const snapshot =
        session.practice_config?.context_snapshot ||
        buildInterviewContextSnapshot({
          roleTitle: session.job_posting?.title || session.practice_config?.target_role || "Công việc",
        });
      session.evaluation = buildPersonalizedEvaluation(snapshot, session.answers);
      return Response.json({ success: true, data: session });
    }

    if (route === "hr/external-links") {
      const postUrl = String(payload.post_url || "").trim();
      if (!postUrl.startsWith("http://") && !postUrl.startsWith("https://")) {
        return fail("Đường dẫn bài đăng phải bắt đầu bằng http:// hoặc https://", 400);
      }
      const platform = PLATFORM_LABELS[payload.platform] ? payload.platform : "other";
      const token = Math.random().toString(36).slice(2, 10);
      const jobId = payload.job_posting_id ? Number(payload.job_posting_id) : null;
      const now = new Date().toISOString();
      const record = {
        id: `ext-${token}`,
        job_posting_id: jobId,
        job_posting_title: String(payload.job_posting_title || "Vị trí tuyển dụng"),
        platform,
        platform_label: PLATFORM_LABELS[platform],
        post_url: postUrl,
        post_title: String(payload.post_title || "").trim() || `Bài đăng ${PLATFORM_LABELS[platform]}`,
        auto_send_test_link: payload.auto_send_test_link !== false,
        auto_reply_template:
          String(payload.auto_reply_template || "").trim() ||
          "Chào bạn, cảm ơn bạn đã quan tâm vị trí {{job_title}}. Bạn vui lòng thực hiện bài phỏng vấn AI tại: {{test_link}}",
        test_invite_token: token,
        test_invite_path: `${jobId ? `/viec-lam/${jobId}` : "/luyen-phong-van"}?source=${platform}&ref=${token}`,
        status: "active",
        created_by: user.email,
        created_at: now,
        updated_at: now,
      };
      demoExternalLinks = [record, ...demoExternalLinks];
      saveDemoExternalLinks(demoExternalLinks);
      return Response.json({ success: true, data: record });
    }

    if (route === "admin/ai-engine/evaluation/run") {
      return Response.json({
        success: true,
        data: {
          evaluated_at: new Date().toISOString(),
          note: "Chế độ Demo Frontend — kết nối Backend thật để chạy Evaluation Suite thực tế.",
          gates: {
            json_schema_validity: 100.0,
            golden_score_mae: 8.4,
            max_question_similarity: 0.24,
            demographic_bias_delta: 0.0,
            prompt_injection_resisted: true,
            eval_gate_passed: true,
            security_gate_passed: true,
          },
          golden_details: [],
        },
      });
    }

    if (route === "admin/ai-engine/training/jobs") {
      return Response.json({
        success: true,
        data: {
          job_id: `train_${Math.random().toString(36).slice(2, 10)}`,
          status: "blocked_preflight",
          config: payload,
          blockers: ["Đang ở chế độ Demo Frontend — cần kết nối GPU host (>=16GB VRAM) để chạy QLoRA."],
          cli_command_for_gpu_host: "python -m interviewlm.scripts.run_qlora_training --base-model Qwen/Qwen3-8B",
        },
      });
    }

    if (route === "admin/ai-engine/cache/invalidate") {
      return Response.json({ success: true, data: { namespace: payload.namespace, removed_keys: 0 } });
    }

    if (route === "admin/ai-engine/models/promote" || route === "admin/ai-engine/models/rollback") {
      return Response.json({ success: true, data: { model_id: payload.model_id || "qwen3-8b-base" } });
    }

    if (route === "auth/logout") {
      return Response.json({ success: true, data: { revoked_sessions: 1 } });
    }

    const saveJobMatch = route.match(/^candidate\/saved-jobs\/([^/]+)$/);
    if (saveJobMatch) {
      const jid = String(saveJobMatch[1]);
      const key = "aiia-saved-jobs-v1";
      const cur = typeof localStorage !== "undefined" ? JSON.parse(localStorage.getItem(key) || "[]") : [];
      const next = cur.includes(jid) ? cur : [jid, ...cur];
      if (typeof localStorage !== "undefined") localStorage.setItem(key, JSON.stringify(next));
      return Response.json({ success: true, data: { saved: true, job_posting_id: jid, job_ids: next, total: next.length } });
    }

    if (route === "hr/email-templates/reset") {
      if (typeof localStorage !== "undefined") localStorage.removeItem("aiia-hr-email-templates-v1");
      return Response.json({ success: true, data: { items: [], total: 0 } });
    }

    return fail("Thao tác này hiện chỉ hỗ trợ ở chế độ kết nối máy chủ thật.");
  }

  if (method === "PUT") {
    if (route === "candidate/competency-profile") {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem("aiia-competency-profile-v1", JSON.stringify(payload));
      }
      return Response.json({ success: true, data: { ...payload, updated_at: new Date().toISOString() } });
    }
    const tplPut = route.match(/^hr\/email-templates\/([^/]+)$/);
    if (tplPut) {
      return Response.json({ success: true, data: { id: tplPut[1], ...payload, updated_at: new Date().toISOString() } });
    }
    return fail("Thao tác cập nhật này hiện chỉ hỗ trợ ở máy chủ thật.");
  }

  if (method === "PATCH") {
    const indPatch = route.match(/^industries\/([^/]+)\/status$/);
    if (indPatch) {
      const iid = indPatch[1];
      const key = "aiia-admin-disabled-industries-v1";
      const cur = typeof localStorage !== "undefined" ? JSON.parse(localStorage.getItem(key) || "[]") : [];
      const next = payload.enabled ? cur.filter((x) => x !== iid) : cur.includes(iid) ? cur : [...cur, iid];
      if (typeof localStorage !== "undefined") localStorage.setItem(key, JSON.stringify(next));
      return Response.json({ success: true, data: { industry_id: iid, enabled: Boolean(payload.enabled), disabled_ids: next } });
    }
    const extPatch = route.match(/^hr\/external-links\/([^/]+)$/);
    if (extPatch) {
      const lid = extPatch[1];
      const idx = demoExternalLinks.findIndex((item) => item.id === lid);
      if (idx < 0) return fail("Không tìm thấy liên kết bài đăng.", 404);
      const existing = demoExternalLinks[idx];
      const nextPlatform =
        payload.platform && PLATFORM_LABELS[payload.platform] ? payload.platform : existing.platform;
      const nextJobId =
        payload.job_posting_id !== undefined ? (payload.job_posting_id ? Number(payload.job_posting_id) : null) : existing.job_posting_id;
      const updated = {
        ...existing,
        job_posting_id: nextJobId,
        job_posting_title: payload.job_posting_title ?? existing.job_posting_title,
        platform: nextPlatform,
        platform_label: PLATFORM_LABELS[nextPlatform],
        post_url: payload.post_url ?? existing.post_url,
        post_title: payload.post_title ?? existing.post_title,
        auto_send_test_link:
          payload.auto_send_test_link !== undefined
            ? Boolean(payload.auto_send_test_link)
            : existing.auto_send_test_link,
        auto_reply_template: payload.auto_reply_template ?? existing.auto_reply_template,
        status: payload.status ?? existing.status,
        test_invite_path: `${nextJobId ? `/viec-lam/${nextJobId}` : "/luyen-phong-van"}?source=${nextPlatform}&ref=${existing.test_invite_token}`,
        updated_at: new Date().toISOString(),
      };
      demoExternalLinks[idx] = updated;
      saveDemoExternalLinks(demoExternalLinks);
      return Response.json({ success: true, data: updated });
    }
    return fail("Thao tác cập nhật này hiện chỉ hỗ trợ ở máy chủ thật.");
  }

  if (method === "DELETE") {
    const unsaveJobMatch = route.match(/^candidate\/saved-jobs\/([^/]+)$/);
    if (unsaveJobMatch) {
      const jid = String(unsaveJobMatch[1]);
      const key = "aiia-saved-jobs-v1";
      const cur = typeof localStorage !== "undefined" ? JSON.parse(localStorage.getItem(key) || "[]") : [];
      const next = cur.filter((x) => String(x) !== jid);
      if (typeof localStorage !== "undefined") localStorage.setItem(key, JSON.stringify(next));
      return Response.json({ success: true, data: { saved: false, job_posting_id: jid, job_ids: next, total: next.length } });
    }
    const extDel = route.match(/^hr\/external-links\/([^/]+)$/);
    if (extDel) {
      const lid = extDel[1];
      const idx = demoExternalLinks.findIndex((item) => item.id === lid);
      if (idx < 0) return fail("Không tìm thấy liên kết bài đăng.", 404);
      demoExternalLinks.splice(idx, 1);
      saveDemoExternalLinks(demoExternalLinks);
      return Response.json({ success: true, data: { deleted: true, link_id: lid } });
    }
    const userLogSingleDel = route.match(/^admin\/ops\/users\/([^/]+)\/logs\/([^/]+)$/);
    if (userLogSingleDel) {
      const [, uid, logId] = userLogSingleDel;
      const targetEmail = (url.searchParams.get("email") || "").toLowerCase();
      const idx = demoOps.logs.findIndex(
        (row) =>
          (row.user_id === uid || (targetEmail && (row.user_email || "").toLowerCase() === targetEmail)) &&
          (row.id === logId || row.request_id === logId)
      );
      if (idx < 0) return fail("Không tìm thấy bản ghi log của người dùng này.", 404);
      const [removed] = demoOps.logs.splice(idx, 1);
      demoOps.audit_logs.unshift({
        id: Math.random().toString(36).slice(2, 10),
        timestamp: new Date().toISOString(),
        actor: user.email,
        action: "delete_user_log",
        target: `user:${uid}`,
        reason: `Xóa bản ghi log ${logId} (${removed.endpoint})`,
        result: "success",
      });
      return Response.json({ success: true, data: { deleted: true, log_id: logId } });
    }
    const userLogsClear = route.match(/^admin\/ops\/users\/([^/]+)\/logs$/);
    if (userLogsClear) {
      const uid = userLogsClear[1];
      const targetEmail = (url.searchParams.get("email") || "").toLowerCase();
      const reason = url.searchParams.get("reason") || "Quản trị viên dọn dẹp log người dùng";
      const before = demoOps.logs.length;
      demoOps.logs = demoOps.logs.filter(
        (row) => !(row.user_id === uid || (targetEmail && (row.user_email || "").toLowerCase() === targetEmail))
      );
      const deletedCount = before - demoOps.logs.length;
      demoOps.audit_logs.unshift({
        id: Math.random().toString(36).slice(2, 10),
        timestamp: new Date().toISOString(),
        actor: user.email,
        action: "clear_user_logs",
        target: `user:${uid}`,
        reason,
        result: "success",
      });
      return Response.json({ success: true, data: { deleted_count: deletedCount, user_id: uid } });
    }
    const ipRuleDel = route.match(/^admin\/ops\/ip-rules\/([^/]+)$/);
    if (ipRuleDel) {
      const rid = ipRuleDel[1];
      const idx = demoOps.ip_rules.findIndex((r) => r.id === rid);
      if (idx < 0) return fail("Không tìm thấy quy tắc IP.", 404);
      const [removed] = demoOps.ip_rules.splice(idx, 1);
      demoOps.audit_logs.unshift({
        id: Math.random().toString(36).slice(2, 10),
        timestamp: new Date().toISOString(),
        actor: user.email,
        action: "remove_ip_rule",
        target: removed.target,
        reason: "Gỡ bỏ quy tắc IP",
        result: "success",
      });
      return Response.json({ success: true, data: { deleted: true, rule_id: rid } });
    }
    const delMatch = route.match(/^interview-sessions\/(\d+)$/);
    if (delMatch) {
      const sid = Number(delMatch[1]);
      const idx = sessions.findIndex((s) => s.id === sid);
      if (idx >= 0) sessions.splice(idx, 1);
      return Response.json({ success: true, data: { deleted: true, id: sid } });
    }
    return fail("Thao tác xóa này hiện chỉ hỗ trợ ở máy chủ thật.");
  }

  // --- GET handlers ---
  const id = Number(route.split("/").at(-1));
  const type = url.searchParams.get("document_type");
  const role = url.searchParams.get("role");
  const search = (url.searchParams.get("search") || "").toLowerCase();

  const entries = {
    "auth/methods": {
      google_oauth_redirect: "/v1_0/auth/login/google",
      google_id_token_login: "/v1_0/auth/google/login",
      refresh_token: "/v1_0/auth/refresh",
      logout: "/v1_0/auth/logout",
      jwks: "/v1_0/auth/jwks",
      google_configured: true,
      db_connected: false,
      mode: "demo_adapter",
    },
    "candidate/saved-jobs": {
      job_ids: typeof localStorage !== "undefined" ? JSON.parse(localStorage.getItem("aiia-saved-jobs-v1") || "[]") : [],
      items: [],
      total: 0,
    },
    "candidate/competency-profile":
      typeof localStorage !== "undefined" ? JSON.parse(localStorage.getItem("aiia-competency-profile-v1") || "{}") : {},
    "hr/email-templates": {
      items: typeof localStorage !== "undefined" ? JSON.parse(localStorage.getItem("aiia-hr-email-templates-v1") || "[]") : [],
      total: 0,
    },
    "hr/pipeline/stages": { stages: {} },
    industries: {
      disabled_ids:
        typeof localStorage !== "undefined"
          ? JSON.parse(localStorage.getItem("aiia-admin-disabled-industries-v1") || "[]")
          : [],
      updated_at: null,
      updated_by: null,
    },
    "user/me": user,
    "user/plans": plans,
    "admin/plans": plans,
    document: docs.filter((d) => !type || d.document_type === type),
    "admin/documents": page(docs),
    "admin/users": page(
      users.filter(
        (u) => (!role || u.role === role) && `${u.name} ${u.email}`.toLowerCase().includes(search)
      )
    ),
    "admin/interviews": page(
      sessions.map((s) => ({
        ...s,
        job_posting_title: s.job_posting?.title || s.practice_config?.target_role || null,
        cv_document_name: docs.find((d) => d.id === s.cv_document_id)?.file_name || null,
        overall_score: s.evaluation?.overall_score ?? null,
      }))
    ),
    "interview-sessions/hr": page(sessions.filter((s) => s.session_type === "official")),
    "interview-sessions/my": page(sessions.filter((s) => s.candidate_user_id === user.id)),
    "job-postings/public": page(jobs),
    "job-postings/hr": page(jobs),
    "hr/external-links": {
      items: demoExternalLinks,
      total: demoExternalLinks.length,
      platforms: Object.entries(PLATFORM_LABELS).map(([key, label]) => ({ key, label })),
    },
    "cv-jd-analysis/history": page(analyses),
    notifications: page([]),
    "admin/ops/maintenance/status": {
      enabled: demoOps.maintenance.enabled,
      announcement_active: demoOps.maintenance.announcement_active,
      message: demoOps.maintenance.message,
      scheduled_start: demoOps.maintenance.scheduled_start,
      scheduled_end: demoOps.maintenance.scheduled_end,
      updated_at: demoOps.maintenance.updated_at,
    },
    "admin/ai-engine/overview": {
      inference: {
        provider: "demo_adapter",
        is_mock: true,
        base_model_id: "Qwen/Qwen3-8B",
        circuit_breaker: "closed",
      },
      telemetry: { total_ai_requests: 0, p95_latency_ms: 0, error_rate_percent: 0 },
      cache: { redis_status: "disabled", l1_active_keys: 0, hit_rate_percent: 0, hits: 0, misses: 0, evictions: 0, namespaces: {} },
      queues: { backend_mode: "demo_adapter", counts: { queued: 0, running: 0, completed: 0, failed: 0, dlq: 0 } },
      models: {
        active_deployment: { model_id: "qwen3-8b-base", version: "base-untrained", provider: "demo_adapter", is_mock: true },
        models: [
          { model_id: "qwen3-8b-base", hf_repo: "Qwen/Qwen3-8B", license: "Apache-2.0", quantization: "nf4-4bit-qlora-ready", training_status: "base_pretrained_only" },
          { model_id: "qwen3-14b-base", hf_repo: "Qwen/Qwen3-14B", license: "Apache-2.0", quantization: "nf4-4bit-qlora-ready", training_status: "base_pretrained_only" },
        ],
        adapters: [
          { adapter_id: "lora-cv-analysis", task: "cv_analysis", status: "not_trained_yet" },
          { adapter_id: "lora-question-gen", task: "question_generation", status: "not_trained_yet" },
          { adapter_id: "lora-answer-eval", task: "answer_evaluation", status: "not_trained_yet" },
          { adapter_id: "lora-adaptive-interview", task: "adaptive_plan", status: "not_trained_yet" },
        ],
        deployment_history: [],
      },
      datasets: { dataset_version: "v1.0.0", total_samples: 5, splits: { train: 3, validation: 1, test: 1 }, items: [] },
      training: {
        hardware: {
          eligible_for_qlora_8b: false,
          gpu_name: "Demo Browser (No GPU)",
          vram_total_gb: 0,
          blockers: ["Đang chạy Frontend Demo Adapter — hãy kết nối Backend thật trên GPU Host (>=16GB VRAM) để fine-tune Qwen3-8B."],
        },
        jobs: [],
      },
      prompts: [],
      rubrics: [],
      knowledge_base: { documents: [] },
    },
    "admin/ops/overview": {
      window: url.searchParams.get("window") || "1h",
      updated_at: new Date().toISOString(),
      service_status: "healthy",
      uptime_seconds: 1240,
      api_metrics: {
        total_requests: demoOps.logs.length,
        success_requests: demoOps.logs.filter((l) => l.status_code < 400).length,
        failed_requests: demoOps.logs.filter((l) => l.status_code >= 400).length,
        success_rate: 100,
        error_rate: 0,
        avg_latency_ms: 28.4,
        p50_latency_ms: 28.4,
        p95_latency_ms: 28.4,
        p99_latency_ms: 28.4,
        status_distribution: { "2xx": demoOps.logs.length },
        top_endpoints: [
          { endpoint: "GET /v1_0/admin/statistics", count: demoOps.logs.length, errors: 0, avg_latency_ms: 28.4 },
        ],
      },
      runtime: {
        python_version: "3.13 (demo)",
        os: "Local Demo Adapter",
        cpu_cores: null,
        cpu_percent: null,
        ram_percent: null,
        memory_rss_mb: null,
        metrics_source: "demo_adapter",
      },
      maintenance: demoOps.maintenance,
      feature_flags: demoOps.feature_flags,
      active_ip_rules_count: demoOps.ip_rules.length,
    },
    "admin/ops/logs": page(demoOps.logs),
    "admin/ops/ips": {
      items: [
        {
          ip: "127.0.0.1",
          first_seen: date(0),
          last_seen: new Date().toISOString(),
          total_requests: demoOps.logs.length,
          failed_requests: 0,
          auth_failures: 0,
          user_agent: "Demo Browser Session",
          status: "normal",
        },
      ],
    },
    "admin/ops/ip-rules": { items: demoOps.ip_rules },
    "admin/ops/audit-logs": page(demoOps.audit_logs),
    "admin/statistics": {
      total_users: users.length,
      total_cvs: docs.filter((d) => d.document_type === "cv").length,
      total_jds: jobs.length,
      total_interviews: sessions.length,
      role_distribution: { user: 1, HR: 1, admin: 1 },
      plan_distribution: { free: 3 },
      daily_interviews: Array.from({ length: 7 }, (_, i) => ({
        date: date(6 - i).slice(0, 10),
        count: i === 4 ? 1 : i === 5 ? 2 : 0,
      })),
    },
  };

  let data = entries[route];

  if (route.startsWith("job-postings/") && id) {
    data = jobs.find((j) => j.id === id);
    if (!data) return fail("Không tìm thấy tin tuyển dụng.", 404);
  }
  if (route.startsWith("cv-jd-analysis/") && id) {
    data = analyses.find((a) => a.id === id);
    if (!data) return fail("Không tìm thấy báo cáo phân tích CV.", 404);
  }
  const reportMatch = route.match(/^interview-sessions\/(\d+)\/report$/);
  if (reportMatch) {
    const sid = Number(reportMatch[1]);
    const session = sessions.find((s) => s.id === sid);
    if (!session) return fail("Không tìm thấy phiên phỏng vấn.", 404);
    data = {
      ...session,
      session,
      evaluation: session.evaluation || null,
    };
  } else if (route.startsWith("interview-sessions/") && id) {
    data = sessions.find((s) => s.id === id);
    if (!data) return fail("Không tìm thấy phiên phỏng vấn.", 404);
  }
  const userLogsGet = route.match(/^admin\/ops\/users\/([^/]+)\/logs$/);
  if (userLogsGet) {
    const uid = userLogsGet[1];
    const targetEmail = (url.searchParams.get("email") || "").toLowerCase();
    const levelFilter = (url.searchParams.get("level") || "").toLowerCase();
    const catFilter = (url.searchParams.get("category") || "").toLowerCase();
    const qFilter = (url.searchParams.get("search") || "").toLowerCase();

    const allUserLogs = demoOps.logs.filter(
      (row) => row.user_id === uid || (targetEmail && (row.user_email || "").toLowerCase() === targetEmail)
    );
    const filtered = allUserLogs.filter((row) => {
      if (levelFilter && row.level !== levelFilter) return false;
      if (catFilter && row.category !== catFilter) return false;
      if (qFilter && !`${row.method} ${row.endpoint} ${row.ip} ${row.request_id} ${row.status_code}`.toLowerCase().includes(qFilter)) {
        return false;
      }
      return true;
    });
    const uniqueIps = Array.from(new Set(allUserLogs.map((r) => r.ip).filter(Boolean)));
    data = {
      ...page(filtered),
      summary: {
        total_logs: allUserLogs.length,
        error_count: allUserLogs.filter((r) => r.status_code >= 500).length,
        warn_count: allUserLogs.filter((r) => r.status_code >= 400 && r.status_code < 500).length,
        unique_ips: uniqueIps,
        last_activity: allUserLogs[0]?.timestamp || null,
      },
    };
  }
  if (/^admin\/users\/\d+\/details$/.test(route)) {
    const account = users.find((u) => u.id === Number(route.split("/")[2]));
    if (!account) return fail("Không tìm thấy người dùng.", 404);
    data = {
      ...account,
      user: account,
      documents: docs.filter((d) => d.user_id === account.id),
      interviews: account.id === 1 ? sessions : [],
    };
  }

  return data ? Response.json({ success: true, data }) : fail("Không tìm thấy tài nguyên yêu cầu.", 404);
}
