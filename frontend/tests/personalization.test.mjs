import test from "node:test";
import assert from "node:assert/strict";
import {
  INDUSTRIES,
  findIndustryByRoleTitle,
  searchIndustriesAndRoles,
} from "../src/data/industryTaxonomy.js";
import {
  buildInterviewContextSnapshot,
  buildPersonalizedEvaluation,
  generatePersonalizedQuestions,
} from "../src/utils/personalizationEngine.js";

test("Taxonomy includes all 34 required industries and supports Vietnamese/English search", () => {
  assert.equal(INDUSTRIES.length, 34);
  assert.ok(searchIndustriesAndRoles("lễ tân").some((i) => i.id === "hospitality_tourism"));
  assert.ok(searchIndustriesAndRoles("ke toan").some((i) => i.id === "accounting_audit"));
  assert.ok(searchIndustriesAndRoles("React").some((i) => i.id === "it_software"));
  assert.ok(searchIndustriesAndRoles("logistics").some((i) => i.id === "logistics_supply_chain"));
  assert.equal(findIndustryByRoleTitle("Nghệ nhân Chế tác Gốm thủ công").id, "other");
});

test("Generates distinct, non-duplicate, domain-specific questions across 15 diverse user personas", () => {
  const personas = [
    { name: "Sinh viên chưa có kinh nghiệm", industryId: "it_software", roleTitle: "Frontend Developer", experienceLevel: "student" },
    { name: "Người mới tốt nghiệp", industryId: "marketing_media", roleTitle: "Chuyên viên Digital Marketing", experienceLevel: "fresh_graduate" },
    { name: "Người chưa có CV", industryId: "customer_service", roleTitle: "Chuyên viên Chăm sóc Khách hàng", experienceLevel: "no_experience", cvFileName: "" },
    { name: "Nhân viên bán hàng", industryId: "sales_business", roleTitle: "Nhân viên Bán hàng", experienceLevel: "junior" },
    { name: "Kế toán viên", industryId: "accounting_audit", roleTitle: "Kế toán tổng hợp", experienceLevel: "experienced", cvFileName: "CV_KeToan.pdf" },
    { name: "Chăm sóc khách hàng", industryId: "customer_service", roleTitle: "Chuyên viên Chăm sóc Khách hàng", experienceLevel: "junior" },
    { name: "Lễ tân khách sạn", industryId: "hospitality_tourism", roleTitle: "Lễ tân khách sạn", experienceLevel: "junior" },
    { name: "Giáo viên", industryId: "education_training", roleTitle: "Giáo viên", experienceLevel: "experienced" },
    { name: "Lập trình viên", industryId: "it_software", roleTitle: "Backend Developer", experienceLevel: "senior", cvFileName: "CV_Backend.pdf" },
    { name: "Nhân viên logistics", industryId: "logistics_supply_chain", roleTitle: "Nhân viên Điều phối Kho vận", experienceLevel: "junior" },
    { name: "Kỹ thuật viên cơ khí", industryId: "mechanical_engineering", roleTitle: "Kỹ thuật viên Cơ khí / Bảo trì", experienceLevel: "experienced" },
    { name: "Người đang chuyển ngành", industryId: "data_ai", roleTitle: "Chuyên viên Phân tích Dữ liệu (DA)", experienceLevel: "career_switcher" },
    { name: "Chuyên viên nhiều năm kinh nghiệm", industryId: "finance_banking", roleTitle: "Giao dịch viên ngân hàng", experienceLevel: "senior", cvFileName: "CV_Bank.pdf" },
    { name: "Quản lý cấp trung", industryId: "management_executive", roleTitle: "Trưởng nhóm / Quản lý Vận hành", experienceLevel: "manager" },
    { name: "Tự nhập ngành nghề mới", industryId: "other", roleTitle: "Chuyên viên Điều phối Sự kiện Văn hóa", experienceLevel: "junior" },
  ];

  const questionSets = new Map();

  personas.forEach((persona, idx) => {
    const ctx = buildInterviewContextSnapshot(persona);
    assert.equal(ctx.privacy_scope, "private_practice");
    const questions = generatePersonalizedQuestions(idx + 1, ctx, 5);
    assert.equal(questions.length, 5, `Persona ${persona.name} should receive 5 questions`);

    // Verify no duplicate questions inside the same session
    const uniqueTexts = new Set(questions.map((q) => q.question_text));
    assert.equal(uniqueTexts.size, questions.length, `Duplicate questions found for ${persona.name}`);

    // Verify evaluation uses the industry's rubric
    const evaluation = buildPersonalizedEvaluation(ctx, [{ question_id: questions[0].id, transcript: "Sample answer" }]);
    assert.ok(evaluation.competency_scores.length >= 3);
    assert.equal(evaluation.competency_scores[0].competency, ctx.rubric[0]);

    questionSets.set(persona.name, questions.map((q) => q.question_text).join(" | "));
  });

  // Verify Sales vs Accounting vs Hotel Receptionist vs Teacher vs Developer receive distinct questions
  assert.notEqual(questionSets.get("Nhân viên bán hàng"), questionSets.get("Kế toán viên"));
  assert.notEqual(questionSets.get("Lễ tân khách sạn"), questionSets.get("Giáo viên"));
  assert.notEqual(questionSets.get("Lập trình viên"), questionSets.get("Nhân viên bán hàng"));
});

test("Adapts questions for two different CVs targeting the same role and same CV across two roles", () => {
  const cvA = buildInterviewContextSnapshot({
    industryId: "sales_business",
    roleTitle: "Chuyên viên Kinh doanh B2B",
    experienceLevel: "experienced",
    cvFileName: "CV_MinhAnh_SaaS.pdf",
    profileSkills: ["Đàm phán hợp đồng enterprise"],
  });
  const cvB = buildInterviewContextSnapshot({
    industryId: "sales_business",
    roleTitle: "Chuyên viên Kinh doanh B2B",
    experienceLevel: "career_switcher",
    cvFileName: "CV_GiaHuy_CSKH.pdf",
    profileSkills: ["Chăm sóc khách hàng"],
  });

  const qA = generatePersonalizedQuestions(10, cvA, 5);
  const qB = generatePersonalizedQuestions(11, cvB, 5);
  assert.notEqual(qA[0].question_text, qB[0].question_text);

  const sameCvRole1 = buildInterviewContextSnapshot({
    industryId: "hospitality_tourism",
    roleTitle: "Lễ tân khách sạn",
    cvFileName: "CV_Shared.pdf",
  });
  const sameCvRole2 = buildInterviewContextSnapshot({
    industryId: "accounting_audit",
    roleTitle: "Kế toán tổng hợp",
    cvFileName: "CV_Shared.pdf",
  });
  assert.notEqual(
    generatePersonalizedQuestions(12, sameCvRole1, 5)[1].question_text,
    generatePersonalizedQuestions(13, sameCvRole2, 5)[1].question_text
  );
});
