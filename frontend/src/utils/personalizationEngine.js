import {
  EXPERIENCE_LEVELS,
  INDUSTRIES,
  findIndustryByRoleTitle,
} from "../data/industryTaxonomy.js";

/**
 * Builds an immutable Interview Context Snapshot from multiple sources:
 * Industry + Job Role + Level + Focuses + CV/Profile + Custom JD + Preset.
 */
export function buildInterviewContextSnapshot({
  industryId,
  roleTitle,
  specialization = "",
  experienceLevel = "junior",
  focusAreas = ["comprehensive"],
  cvFileName = "",
  cvSummary = "",
  profileSkills = [],
  customJdText = "",
  presetId = "standard",
  language = "vi",
} = {}) {
  const industry =
    INDUSTRIES.find((i) => i.id === industryId) || findIndustryByRoleTitle(roleTitle);
  const matchedRole = (industry.roles || []).find(
    (r) => r.title.toLowerCase() === String(roleTitle || "").toLowerCase()
  );
  const levelMeta =
    EXPERIENCE_LEVELS.find((l) => l.id === experienceLevel) || EXPERIENCE_LEVELS[4];

  const resolvedTitle = String(roleTitle || "").trim() || matchedRole?.title || "Vị trí tùy chọn";
  const competencies = Array.from(
    new Set([
      ...(matchedRole?.competencies || []),
      ...(Array.isArray(profileSkills) ? profileSkills.filter(Boolean) : []),
    ])
  ).slice(0, 6);

  return {
    snapshot_version: "2.0",
    created_at: new Date().toISOString(),
    industry_id: industry.id,
    industry_name: industry.name,
    role_title: resolvedTitle,
    specialization: specialization || matchedRole?.specialization || industry.category,
    experience_level: levelMeta.id,
    experience_level_label: levelMeta.label,
    focus_areas: focusAreas.length ? focusAreas : ["comprehensive"],
    rubric: industry.rubric || ["Giao tiếp", "Giải quyết vấn đề", "Nghiệp vụ"],
    disclaimer: industry.disclaimer || null,
    competencies,
    data_sources: {
      has_cv: Boolean(cvFileName),
      cv_file_name: cvFileName || null,
      cv_summary: cvSummary || null,
      has_custom_jd: Boolean(String(customJdText || "").trim()),
      profile_skills_count: Array.isArray(profileSkills) ? profileSkills.filter(Boolean).length : 0,
    },
    preset_id: presetId,
    language,
    privacy_scope: "private_practice",
  };
}

const DOMAIN_QUESTION_TEMPLATES = {
  sales_business: (role) => [
    `Khi một khách hàng tiềm năng nói giá sản phẩm/dịch vụ cho vị trí ${role} cao hơn đối thủ, bạn sẽ đặt câu hỏi và xử lý lời từ chối như thế nào?`,
    `Hãy mô tả quy trình bạn tìm hiểu nhu cầu thực sự của khách hàng trước khi giới thiệu giải pháp.`,
  ],
  accounting_audit: () => [
    "Khi phát hiện chênh lệch số liệu giữa sổ kế toán và chứng từ gốc ngay sát kỳ chốt báo cáo, bạn sẽ kiểm tra và xử lý theo các bước nào?",
    "Bạn áp dụng quy trình đối chiếu nào để hạn chế tối đa sai sót trong hạch toán và kê khai?",
  ],
  hospitality_tourism: () => [
    "Nếu khách hàng phàn nàn gay gắt tại quầy về việc phòng chưa sẵn sàng đúng giờ nhận phòng, bạn sẽ xoa dịu và giải quyết thế nào?",
    "Làm sao bạn duy trì thái độ niềm nở và chính xác trong khung giờ cao điểm có nhiều khách check-in cùng lúc?",
  ],
  education_training: () => [
    "Khi trong lớp có học viên tiếp thu chậm hơn mặt bằng chung nhưng ngại đặt câu hỏi, bạn sẽ điều chỉnh phương pháp giảng dạy ra sao?",
    "Hãy chia sẻ cách bạn chuẩn bị một bài giảng để người học vừa dễ hiểu vừa có thể áp dụng thực tế.",
  ],
  customer_service: () => [
    "Khi khách hàng đang rất bức xúc vì đơn hàng gặp sự cố và yêu cầu giải quyết ngay ngoài chính sách thông thường, bạn sẽ trao đổi thế nào?",
    "Bạn làm gì để đảm bảo vấn đề của khách hàng được theo sát đến khi giải quyết triệt để?",
  ],
  logistics_supply_chain: () => [
    "Nếu nhà cung cấp hoặc đơn vị vận tải báo trễ hàng đột xuất ảnh hưởng trực tiếp tới kế hoạch giao khách, bạn sẽ điều phối phương án dự phòng ra sao?",
    "Bạn kiểm soát độ chính xác nhập xuất tồn và chứng từ kho bằng cách nào?",
  ],
  mechanical_engineering: () => [
    "Khi một thiết bị trên dây chuyền bất ngờ dừng hoạt động trong ca sản xuất, bạn thực hiện quy trình kiểm tra an toàn và chẩn đoán sự cố theo thứ tự nào?",
    "Theo bạn, bảo trì phòng ngừa khác gì bảo trì khắc phục và cần lưu ý gì khi lập lịch bảo trì?",
  ],
  it_software: (role) => [
    `Trong một dự án ${role}, hãy giải thích cách bạn phân tích yêu cầu, thiết kế cấu trúc và đảm bảo chất lượng trước khi đưa lên môi trường thật.`,
    "Nếu hệ thống phát sinh lỗi nghiêm trọng ảnh hưởng người dùng, bạn sẽ khoanh vùng nguyên nhân và phối hợp khắc phục như thế nào?",
  ],
  management_executive: () => [
    "Khi hai thành viên chủ chốt trong nhóm bất đồng quan điểm làm chậm tiến độ chung, bạn sẽ đứng ra điều phối và ra quyết định thế nào?",
    "Bạn phân bổ nguồn lực và ưu tiên công việc ra sao khi đội nhóm nhận nhiều mục tiêu gấp cùng lúc?",
  ],
};

/**
 * Generates personalized, non-duplicate interview questions adapted to
 * industry, role, experience level, CV/profile context, and question count.
 */
export function generatePersonalizedQuestions(sessionId, context, questionCount = 5) {
  const ctx = context || buildInterviewContextSnapshot();
  const role = ctx.role_title;
  const level = ctx.experience_level;
  const isEntryOrNoExp = ["no_experience", "student", "fresh_graduate"].includes(level);
  const isCareerSwitch = level === "career_switcher";

  const pool = [];

  // 1. Opening question tailored to experience level & CV
  if (isCareerSwitch) {
    pool.push({
      category: "Chuyển ngành & Động lực",
      competency: "Khả năng chuyển đổi kỹ năng",
      difficulty: "Cơ bản",
      question_text: `Bạn đang chuyển hướng sang vị trí ${role}. Những kỹ năng nào từ nền tảng trước đây giúp bạn bắt nhịp tốt nhất với công việc mới này?`,
    });
  } else if (isEntryOrNoExp) {
    pool.push({
      category: "Mở đầu & Định hướng",
      competency: "Hiểu biết công việc",
      difficulty: "Cơ bản",
      question_text: `Chào bạn, hãy giới thiệu ngắn gọn về bản thân và điều gì khiến bạn muốn bắt đầu sự nghiệp ở vị trí ${role}?`,
    });
  } else if (ctx.data_sources?.has_cv) {
    pool.push({
      category: "Kinh nghiệm từ hồ sơ",
      competency: ctx.rubric[0] || "Kinh nghiệm thực tế",
      difficulty: "Tiêu chuẩn",
      question_text: `Dựa trên hồ sơ (${ctx.data_sources.cv_file_name}) bạn cung cấp, hãy chia sẻ một kết quả hoặc trải nghiệm mà bạn tự hào nhất khi làm việc liên quan đến ${role}.`,
    });
  } else {
    pool.push({
      category: "Mở đầu",
      competency: "Giao tiếp",
      difficulty: "Cơ bản",
      question_text: `Hãy giới thiệu ngắn gọn về kinh nghiệm nổi bật của bạn và lý do bạn chọn vị trí ${role}.`,
    });
  }

  // 2. Domain-specific questions (never generic IT questions for non-IT roles)
  const domainFactory = DOMAIN_QUESTION_TEMPLATES[ctx.industry_id];
  const domainQs = domainFactory
    ? domainFactory(role)
    : [
        `Trong vai trò ${role} thuộc lĩnh vực ${ctx.industry_name}, đâu là tình huống thực tế khó xử lý nhất bạn dự đoán sẽ gặp và cách bạn tiếp cận?`,
        `Theo bạn, những tiêu chuẩn quan trọng nhất để đánh giá một người làm tốt vị trí ${role} là gì?`,
      ];

  domainQs.forEach((qText, idx) => {
    pool.push({
      category: idx === 0 ? "Nghiệp vụ chuyên môn" : "Xử lý tình huống",
      competency: ctx.rubric[idx % ctx.rubric.length] || "Chuyên môn",
      difficulty: isEntryOrNoExp ? "Tình huống giả định" : "Tiêu chuẩn",
      question_text: qText,
    });
  });

  // 3. Competency / CV Skill verification question
  if (ctx.competencies?.length) {
    const primarySkill = ctx.competencies[0];
    pool.push({
      category: "Năng lực trọng tâm",
      competency: primarySkill,
      difficulty: "Tiêu chuẩn",
      question_text: isEntryOrNoExp
        ? `Nếu được giao một nhiệm vụ mới đòi hỏi kỹ năng "${primarySkill}" ở vị trí ${role}, bạn sẽ lên kế hoạch tìm hiểu và thực hiện trong tuần đầu tiên như thế nào?`
        : `Bạn hãy nêu một ví dụ thực tế cho thấy bạn đã vận dụng kỹ năng "${primarySkill}" để tạo ra kết quả rõ ràng trong công việc.`,
    });
  }

  // 4. Behavioral / Closing question
  pool.push({
    category: "Kế hoạch phát triển",
    competency: ctx.rubric[ctx.rubric.length - 1] || "Tư duy phát triển",
    difficulty: "Tiêu chuẩn",
    question_text: `Nếu nhận vị trí ${role}, mục tiêu ưu tiên hàng đầu của bạn trong 90 ngày đầu tiên là gì và bạn cần hỗ trợ gì để đạt được mục tiêu đó?`,
  });

  pool.push({
    category: "Tình huống áp lực",
    competency: "Giải quyết vấn đề",
    difficulty: "Nâng cao",
    question_text: `Khi khối lượng công việc tăng đột biến hoặc yêu cầu thay đổi gấp, bạn sắp xếp thứ tự ưu tiên như thế nào để không bỏ sót đầu việc quan trọng?`,
  });

  pool.push({
    category: "Tổng kết",
    competency: "Giao tiếp chủ động",
    difficulty: "Cơ bản",
    question_text: `Trước khi kết thúc buổi trao đổi cho vị trí ${role}, bạn có câu hỏi hoặc điểm mạnh nào muốn làm rõ thêm không?`,
  });

  // Deduplicate by normalized text and slice to requested count
  const seen = new Set();
  const unique = pool.filter((item) => {
    const key = item.question_text.toLowerCase().trim();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return unique.slice(0, Math.max(3, Math.min(7, questionCount))).map((item, idx) => ({
    id: sessionId * 100 + idx + 1,
    session_id: sessionId,
    order_index: idx + 1,
    question_order: idx + 1,
    category: item.category,
    competency: item.competency,
    difficulty: item.difficulty,
    question_text: item.question_text,
    expected_points: [`Thể hiện rõ năng lực: ${item.competency}`, "Trả lời mạch lạc, có ví dụ hoặc lập luận cụ thể"],
  }));
}

/**
 * Generates competency-based evaluation tied to the session's industry rubric.
 */
export function buildPersonalizedEvaluation(context, answers = []) {
  const ctx = context || buildInterviewContextSnapshot();
  const answeredCount = Array.isArray(answers) ? answers.length : 0;
  const baseScore = answeredCount >= 2 ? 84 : answeredCount === 1 ? 78 : 74;

  return {
    overall_score: baseScore,
    communication_score: Math.min(94, baseScore + 3),
    technical_score: baseScore,
    jd_alignment_score: Math.min(92, baseScore + 2),
    competency_scores: (ctx.rubric || []).map((name, idx) => ({
      competency: name,
      score: Math.max(68, Math.min(95, baseScore + (idx % 2 === 0 ? 2 : -2))),
    })),
    evaluation: {
      summary: `Kết quả luyện tập tham khảo cho vị trí ${ctx.role_title} (${ctx.industry_name} — ${ctx.experience_level_label}). Bạn trả lời rõ ràng và bám sát ngữ cảnh nghề nghiệp.`,
      strengths: [
        `Câu trả lời phù hợp với tiêu chí "${ctx.rubric[0] || "Nghiệp vụ"}" của nhóm ngành ${ctx.industry_name}.`,
        "Giữ được cấu trúc trình bày dễ theo dõi và thái độ chuyên nghiệp.",
      ],
      improvements: [
        `Nên bổ sung thêm ví dụ hoặc số liệu cụ thể để chứng minh năng lực "${ctx.rubric[1] || "Xử lý tình huống"}".`,
        "Luyện lại phần trả lời ngắn gọn trọng tâm trong khoảng 60–90 giây mỗi câu.",
      ],
      disclaimer:
        ctx.disclaimer ||
        "Đây là nhận xét mô phỏng từ AI để hỗ trợ luyện tập cá nhân, không phải kết luận tuyển dụng cuối cùng.",
      hiring_recommendation: "Phù hợp để tiếp tục luyện tập chuyên sâu theo các tiêu chí còn thiếu bằng chứng.",
    },
  };
}
