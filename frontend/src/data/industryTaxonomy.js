/**
 * Centralized Industry & Occupation Taxonomy for InterviewAI 2.0
 * Hierarchy: Industry -> Category -> Role -> Specialization -> Competencies & Rubric
 * Covers 34 industries with Vietnamese/English search aliases and custom role support.
 */

export const EXPERIENCE_LEVELS = [
  { id: "no_experience", label: "Chưa có kinh nghiệm", hint: "Ưu tiên tình huống giả định, tư duy học hỏi và thái độ nghề nghiệp." },
  { id: "student", label: "Sinh viên", hint: "Tập trung vào kiến thức nền tảng, hoạt động nhóm và dự án học tập." },
  { id: "fresh_graduate", label: "Mới tốt nghiệp", hint: "Đánh giá tiềm năng phát triển, hiểu biết công việc và khả năng thích nghi." },
  { id: "career_switcher", label: "Đang chuyển ngành", hint: "Tập trung vào kỹ năng chuyển đổi, động lực và kế hoạch bắt nhịp." },
  { id: "junior", label: "Nhân viên mới (Junior)", hint: "Kiểm tra thực hành nghiệp vụ cơ bản và phối hợp nhóm." },
  { id: "experienced", label: "Có kinh nghiệm (Middle)", hint: "Đánh giá xử lý tình huống độc lập và hiệu quả công việc thực tế." },
  { id: "senior", label: "Chuyên viên cao cấp (Senior)", hint: "Tập trung vào chiều sâu chuyên môn, tối ưu quy trình và dẫn dắt." },
  { id: "manager", label: "Quản lý", hint: "Đánh giá lập kế hoạch, quản lý đội nhóm, xung đột và KPI." },
  { id: "executive", label: "Lãnh đạo", hint: "Tập trung vào chiến lược, phân bổ nguồn lực và ra quyết định dài hạn." },
];

export const INTERVIEW_FOCUS_AREAS = [
  { id: "self_intro", label: "Giới thiệu bản thân", universal: true },
  { id: "work_experience", label: "Kinh nghiệm làm việc", universal: true },
  { id: "domain_knowledge", label: "Kiến thức chuyên môn", universal: true },
  { id: "communication", label: "Kỹ năng giao tiếp", universal: true },
  { id: "behavioral", label: "Câu hỏi hành vi (STAR)", universal: true },
  { id: "situational", label: "Xử lý tình huống", universal: true },
  { id: "problem_solving", label: "Giải quyết vấn đề", universal: true },
  { id: "cv_deep_dive", label: "Câu hỏi dựa trên CV", universal: true },
  { id: "management", label: "Kỹ năng quản lý", levels: ["senior", "manager", "executive"] },
  { id: "foreign_language", label: "Ngoại ngữ giao tiếp", universal: true },
  { id: "career_switch", label: "Phỏng vấn chuyển ngành", levels: ["career_switcher"] },
  { id: "comprehensive", label: "Phỏng vấn tổng hợp", universal: true },
];

export const INTERVIEW_PRESETS = [
  { id: "quick", label: "Luyện tập nhanh", durationMinutes: 10, questionCount: 3, difficulty: "Vừa phải", desc: "3 câu hỏi trọng tâm để làm quen nhanh." },
  { id: "standard", label: "Phỏng vấn tiêu chuẩn", durationMinutes: 20, questionCount: 5, difficulty: "Tiêu chuẩn", desc: "5 câu hỏi bám sát buổi phỏng vấn thực tế." },
  { id: "deep", label: "Phỏng vấn chuyên sâu", durationMinutes: 30, questionCount: 7, difficulty: "Nâng cao", desc: "7 câu hỏi chuyên sâu kèm tình huống khó." },
];

export const INDUSTRIES = [
  {
    id: "it_software",
    name: "Công nghệ thông tin và phần mềm",
    aliases: ["it", "software", "developer", "lập trình", "công nghệ"],
    category: "Phát triển phần mềm",
    popular: true,
    rubric: ["Tư duy kỹ thuật", "Giải quyết vấn đề", "Chất lượng mã nguồn", "Giao tiếp kỹ thuật"],
    roles: [
      { id: "frontend_dev", title: "Frontend Developer", specialization: "React / UI Engineering", competencies: ["JavaScript/TypeScript", "Responsive UI", "Accessibility", "Tối ưu hiệu năng"] },
      { id: "backend_dev", title: "Backend Developer", specialization: "API & Hệ thống phân tán", competencies: ["Thiết kế API", "Cơ sở dữ liệu", "Bảo mật", "Xử lý đồng thời"] },
      { id: "qa_tester", title: "Kỹ sư Kiểm thử (QA/Tester)", specialization: "Kiểm thử tự động & thủ công", competencies: ["Thiết kế test case", "Phát hiện lỗi", "Tự động hóa", "Phối hợp nhóm"] },
    ],
  },
  {
    id: "data_ai",
    name: "Dữ liệu và trí tuệ nhân tạo",
    aliases: ["data", "ai", "analytics", "phân tích dữ liệu", "machine learning"],
    category: "Khoa học dữ liệu",
    popular: true,
    rubric: ["Tư duy dữ liệu", "Mô hình hóa & SQL", "Diễn giải insight", "Ứng dụng thực tế"],
    roles: [
      { id: "data_analyst", title: "Chuyên viên Phân tích Dữ liệu (DA)", specialization: "BI & SQL", competencies: ["SQL", "Trực quan hóa dữ liệu", "Phân tích kinh doanh", "Thuyết trình số liệu"] },
      { id: "ai_engineer", title: "Kỹ sư Trí tuệ nhân tạo (AI Engineer)", specialization: "LLM & ML Systems", competencies: ["Python", "Đánh giá mô hình", "Triển khai hệ thống", "Kiểm soát chất lượng"] },
    ],
  },
  {
    id: "cybersecurity",
    name: "An ninh mạng",
    aliases: ["security", "soc", "pentest", "bảo mật"],
    category: "Bảo mật thông tin",
    rubric: ["Nhận diện rủi ro", "Phản ứng sự cố", "Tuân thủ tiêu chuẩn", "Tư duy phòng thủ"],
    roles: [
      { id: "soc_analyst", title: "Chuyên viên Vận hành An ninh (SOC)", specialization: "Giám sát & ứng cứu", competencies: ["Phân tích log", "Phản ứng sự cố", "Mạng máy tính", "Báo cáo bảo mật"] },
    ],
  },
  {
    id: "finance_banking",
    name: "Tài chính và ngân hàng",
    aliases: ["banking", "finance", "ngân hàng", "giao dịch viên", "tín dụng"],
    category: "Dịch vụ ngân hàng",
    popular: true,
    rubric: ["Nghiệp vụ tài chính", "Kiểm soát rủi ro & tuân thủ", "Chăm sóc khách hàng", "Độ chính xác"],
    disclaimer: "Đánh giá AI mang tính tham khảo kỹ năng phỏng vấn, không thay thế chứng chỉ hành nghề tài chính.",
    roles: [
      { id: "bank_teller", title: "Giao dịch viên ngân hàng", specialization: "Ngân hàng bán lẻ", competencies: ["Nghiệp vụ giao dịch", "Chăm sóc khách hàng", "Kiểm soát rủi ro", "Độ chính xác"] },
      { id: "credit_officer", title: "Chuyên viên Quan hệ Khách hàng / Tín dụng", specialization: "Tín dụng cá nhân & doanh nghiệp", competencies: ["Thẩm định hồ sơ", "Tư vấn sản phẩm", "Quản lý nợ", "Đàm phán"] },
    ],
  },
  {
    id: "accounting_audit",
    name: "Kế toán và kiểm toán",
    aliases: ["accounting", "audit", "kế toán", "kiểm toán", "thuế"],
    category: "Kế toán doanh nghiệp",
    popular: true,
    rubric: ["Nghiệp vụ kế toán & thuế", "Độ chính xác & kiểm soát sai lệch", "Quy trình đối chiếu", "Đạo đức nghề nghiệp"],
    roles: [
      { id: "general_accountant", title: "Kế toán tổng hợp", specialization: "Báo cáo tài chính & Thuế", competencies: ["Hạch toán chuẩn mực", "Kê khai thuế", "Đối chiếu công nợ", "Kiểm soát sai lệch"] },
      { id: "auditor", title: "Trợ lý Kiểm toán", specialization: "Kiểm toán độc lập", competencies: ["Kiểm tra chứng từ", "Phân tích báo cáo", "Làm việc dưới áp lực", "Giao tiếp khách hàng"] },
    ],
  },
  {
    id: "insurance",
    name: "Bảo hiểm",
    aliases: ["insurance", "bảo hiểm", "tư vấn bảo hiểm", "bồi thường"],
    category: "Tư vấn & Bồi thường",
    rubric: ["Hiểu rõ sản phẩm & điều khoản", "Tư vấn minh bạch", "Xử lý yêu cầu bồi thường", "Lắng nghe"],
    roles: [
      { id: "insurance_advisor", title: "Chuyên viên Tư vấn Bảo hiểm", specialization: "Bảo hiểm nhân thọ & sức khỏe", competencies: ["Phân tích nhu cầu", "Giải thích điều khoản", "Xây dựng niềm tin", "Chăm sóc sau bán"] },
    ],
  },
  {
    id: "sales_business",
    name: "Kinh doanh và bán hàng",
    aliases: ["sales", "kinh doanh", "bán hàng", "b2b", "b2c", "telesales"],
    category: "Phát triển kinh doanh",
    popular: true,
    rubric: ["Khám phá nhu cầu khách hàng", "Xử lý từ chối", "Kỹ năng chốt & đàm phán", "Tư duy mục tiêu"],
    roles: [
      { id: "b2b_sales", title: "Chuyên viên Kinh doanh B2B", specialization: "Khách hàng doanh nghiệp", competencies: ["Tìm kiếm khách hàng", "Tư vấn giải pháp", "Đàm phán hợp đồng", "Xử lý từ chối"] },
      { id: "retail_sales", title: "Nhân viên Bán hàng", specialization: "Bán hàng trực tiếp", competencies: ["Giao tiếp thân thiện", "Tư vấn sản phẩm", "Xử lý phàn nàn", "Đạt chỉ tiêu doanh số"] },
    ],
  },
  {
    id: "marketing_media",
    name: "Marketing và truyền thông",
    aliases: ["marketing", "content", "digital", "truyền thông", "pr", "seo"],
    category: "Tiếp thị số & Thương hiệu",
    popular: true,
    rubric: ["Hiểu khách hàng mục tiêu", "Sáng tạo nội dung", "Đo lường hiệu quả chiến dịch", "Phối hợp đa kênh"],
    roles: [
      { id: "digital_marketing", title: "Chuyên viên Digital Marketing", specialization: "Performance & Social", competencies: ["Lập kế hoạch chiến dịch", "Tối ưu ngân sách", "Đọc chỉ số chuyển đổi", "Sáng tạo thông điệp"] },
      { id: "content_writer", title: "Chuyên viên Nội dung (Content Marketing)", specialization: "Biên tập & Truyền thông", competencies: ["Viết thuyết phục", "Nghiên cứu thị trường", "Kể chuyện thương hiệu", "Quản lý lịch nội dung"] },
    ],
  },
  {
    id: "hr_recruitment",
    name: "Nhân sự và tuyển dụng",
    aliases: ["hr", "recruiter", "nhân sự", "tuyển dụng", "c&b"],
    category: "Quản trị nguồn nhân lực",
    rubric: ["Đánh giá ứng viên công bằng", "Giao tiếp & thuyết phục", "Hiểu luật lao động", "Bảo mật thông tin"],
    roles: [
      { id: "talent_acquisition", title: "Chuyên viên Tuyển dụng (HR)", specialization: "Tìm kiếm & đánh giá nhân tài", competencies: ["Sàng lọc hồ sơ", "Phỏng vấn ứng viên", "Thương lượng đãi ngộ", "Trải nghiệm ứng viên"] },
      { id: "cnb_specialist", title: "Chuyên viên C&B", specialization: "Lương thưởng & Phúc lợi", competencies: ["Tính lương & BHXH", "Luật lao động", "Độ chính xác", "Giải đáp chế độ"] },
    ],
  },
  {
    id: "admin_office",
    name: "Hành chính và văn phòng",
    aliases: ["admin", "hành chính", "văn phòng", "thư ký", "trợ lý"],
    category: "Vận hành văn phòng",
    rubric: ["Tổ chức & sắp xếp công việc", "Quản lý hồ sơ chứng từ", "Giao tiếp nội bộ", "Chủ động hỗ trợ"],
    roles: [
      { id: "office_admin", title: "Nhân viên Hành chính Văn phòng", specialization: "Hành chính tổng hợp", competencies: ["Soạn thảo văn bản", "Quản lý lịch & tài sản", "Điều phối sự kiện nội bộ", "Tin học văn phòng"] },
    ],
  },
  {
    id: "education_training",
    name: "Giáo dục và đào tạo",
    aliases: ["teacher", "giáo viên", "giảng viên", "đào tạo", "gia sư"],
    category: "Giảng dạy & Sư phạm",
    popular: true,
    rubric: ["Phương pháp giảng dạy", "Truyền đạt dễ hiểu", "Quản lý lớp học", "Xử lý tình huống sư phạm"],
    roles: [
      { id: "teacher", title: "Giáo viên", specialization: "Giảng dạy phổ thông / ngoại ngữ", competencies: ["Thiết kế bài giảng", "Quản lý lớp học", "Giao tiếp phụ huynh", "Đánh giá học viên"] },
      { id: "corporate_trainer", title: "Chuyên viên Đào tạo nội bộ", specialization: "Đào tạo kỹ năng doanh nghiệp", competencies: ["Phân tích nhu cầu đào tạo", "Thuyết trình tương tác", "Đo lường hiệu quả", "Huấn luyện"] },
    ],
  },
  {
    id: "healthcare",
    name: "Y tế và chăm sóc sức khỏe",
    aliases: ["medical", "nurse", "điều dưỡng", "bác sĩ", "y tế", "chăm sóc sức khỏe"],
    category: "Chăm sóc bệnh nhân",
    rubric: ["Giao tiếp thấu cảm với bệnh nhân", "Tuân thủ quy trình an toàn", "Phối hợp kíp trực", "Bình tĩnh xử lý tình huống"],
    disclaimer: "AI chỉ đánh giá kỹ năng giao tiếp và tư duy tình huống phỏng vấn, không thay thế thẩm định chuyên môn y khoa.",
    roles: [
      { id: "nurse", title: "Điều dưỡng viên", specialization: "Chăm sóc nội trú / phòng khám", competencies: ["Giao tiếp bệnh nhân", "Tuân thủ quy trình vô khuẩn", "Ghi chép hồ sơ chính xác", "Phản ứng nhanh"] },
    ],
  },
  {
    id: "pharma",
    name: "Dược phẩm",
    aliases: ["pharma", "dược sĩ", "trình dược viên", "dược"],
    category: "Dược lâm sàng & Phân phối",
    rubric: ["Kiến thức sản phẩm & tuân thủ", "Tư vấn rõ ràng", "Đạo đức nghề nghiệp", "Quản lý địa bàn"],
    disclaimer: "AI không thay thế kiểm định chuyên môn dược học.",
    roles: [
      { id: "pharmacist", title: "Dược sĩ bán lẻ / Tư vấn", specialization: "Nhà thuốc", competencies: ["Tư vấn sử dụng an toàn", "Kiểm soát hạn dùng & tồn kho", "Lắng nghe khách hàng", "Tuân thủ quy định"] },
    ],
  },
  {
    id: "hospitality_tourism",
    name: "Du lịch và khách sạn",
    aliases: ["hotel", "lễ tân", "khách sạn", "du lịch", "hospitality", "hướng dẫn viên"],
    category: "Dịch vụ lưu trú",
    popular: true,
    rubric: ["Tác phong & giao tiếp dịch vụ", "Xử lý phàn nàn khéo léo", "Nghiệp vụ lễ tân", "Ngoại ngữ"],
    roles: [
      { id: "hotel_receptionist", title: "Lễ tân khách sạn", specialization: "Lễ tân quốc tế", competencies: ["Đón tiếp & check-in/out", "Xử lý phàn nàn", "Giao tiếp ngoại ngữ", "Phối hợp buồng phòng"] },
      { id: "tour_guide", title: "Hướng dẫn viên du lịch", specialization: "Tour nội địa & quốc tế", competencies: ["Thuyết minh hấp dẫn", "Điều phối lịch trình", "Xử lý sự cố phát sinh", "Chăm sóc đoàn"] },
    ],
  },
  {
    id: "fnb_restaurant",
    name: "Nhà hàng và dịch vụ ăn uống",
    aliases: ["fnb", "nhà hàng", "phục vụ", "pha chế", "bếp", "quản lý cửa hàng"],
    category: "Vận hành F&B",
    rubric: ["Chất lượng phục vụ", "An toàn vệ sinh thực phẩm", "Làm việc nhóm giờ cao điểm", "Xử lý tình huống khách hàng"],
    roles: [
      { id: "store_supervisor", title: "Giám sát / Quản lý Cửa hàng F&B", specialization: "Chuỗi nhà hàng & cà phê", competencies: ["Điều phối ca làm", "Kiểm soát chất lượng dịch vụ", "Quản lý tồn kho", "Xử lý phản hồi khách"] },
    ],
  },
  {
    id: "logistics_supply_chain",
    name: "Logistics và chuỗi cung ứng",
    aliases: ["logistics", "supply chain", "kho vận", "mua hàng", "điều phối"],
    category: "Quản lý chuỗi cung ứng",
    popular: true,
    rubric: ["Tối ưu quy trình & tiến độ", "Độ chính xác chứng từ & tồn kho", "Xử lý sự cố giao nhận", "Phối hợp nhà cung cấp"],
    roles: [
      { id: "warehouse_coordinator", title: "Nhân viên Điều phối Kho vận", specialization: "Quản lý kho & giao nhận", competencies: ["Kiểm soát nhập xuất tồn", "Sắp xếp lộ trình", "Xử lý chậm trễ", "An toàn kho bãi"] },
      { id: "purchasing", title: "Chuyên viên Thu mua (Purchasing)", specialization: "Đàm phán nhà cung cấp", competencies: ["So sánh báo giá", "Đàm phán điều khoản", "Kiểm soát chất lượng đầu vào", "Quản lý tiến độ"] },
    ],
  },
  {
    id: "import_export",
    name: "Xuất nhập khẩu",
    aliases: ["xnk", "xuất nhập khẩu", "hải quan", "chứng từ"],
    category: "Nghiệp vụ ngoại thương",
    rubric: ["Nắm vững Incoterms & chứng từ", "Độ chính xác hồ sơ hải quan", "Xử lý phát sinh cảng/hãng tàu", "Giao tiếp đối tác"],
    roles: [
      { id: "import_export_staff", title: "Nhân viên Chứng từ Xuất nhập khẩu", specialization: "Khai báo & giao nhận quốc tế", competencies: ["Kiểm tra bộ chứng từ", "Incoterms", "Phối hợp hãng tàu", "Xử lý sai sót nhanh"] },
    ],
  },
  {
    id: "transportation",
    name: "Vận tải",
    aliases: ["vận tải", "điều vận", "lái xe", "giao hàng", "transport"],
    category: "Điều hành vận tải",
    rubric: ["An toàn & đúng giờ", "Điều phối tuyến đường", "Xử lý sự cố giao thông", "Giao tiếp khách hàng"],
    roles: [
      { id: "fleet_dispatcher", title: "Nhân viên Điều vận", specialization: "Quản lý đội xe & tuyến giao", competencies: ["Lập kế hoạch tuyến", "Theo dõi tiến độ giao hàng", "Xử lý sự cố phát sinh", "Tối ưu chi phí nhiên liệu"] },
    ],
  },
  {
    id: "customer_service",
    name: "Chăm sóc khách hàng",
    aliases: ["cskh", "customer service", "support", "tổng đài", "chăm sóc khách hàng"],
    category: "Hỗ trợ khách hàng đa kênh",
    popular: true,
    rubric: ["Lắng nghe & thấu cảm", "Giải quyết khiếu nại bình tĩnh", "Truyền đạt rõ ràng", "Theo dõi đến khi hoàn tất"],
    roles: [
      { id: "cs_specialist", title: "Chuyên viên Chăm sóc Khách hàng", specialization: "Hỗ trợ đa kênh", competencies: ["Xử lý khiếu nại", "Lắng nghe tích cực", "Ghi nhận phản hồi", "Giữ chân khách hàng"] },
    ],
  },
  {
    id: "retail_ecommerce",
    name: "Bán lẻ và thương mại điện tử",
    aliases: ["ecommerce", "bán lẻ", "thương mại điện tử", "sàn tmdt", "vận hành gian hàng"],
    category: "Vận hành bán lẻ & Sàn TMĐT",
    rubric: ["Hiểu hành vi người mua", "Tối ưu tỷ lệ chuyển đổi", "Quản lý đơn hàng & tồn kho", "Chăm sóc sau bán"],
    roles: [
      { id: "ecom_operator", title: "Chuyên viên Vận hành Thương mại điện tử", specialization: "Shopee / TikTok Shop / Website", competencies: ["Quản lý gian hàng", "Chương trình khuyến mãi", "Xử lý đơn & hoàn hàng", "Phân tích doanh thu"] },
    ],
  },
  {
    id: "design_creative",
    name: "Thiết kế và sáng tạo",
    aliases: ["design", "thiết kế", "đồ họa", "ui ux", "sáng tạo", "video"],
    category: "Thiết kế trực quan & Trải nghiệm",
    rubric: ["Tư duy thẩm mỹ & bố cục", "Hiểu mục tiêu người dùng", "Tiếp nhận phản hồi thiết kế", "Kể câu chuyện qua sản phẩm"],
    roles: [
      { id: "graphic_designer", title: "Chuyên viên Thiết kế Đồ họa", specialization: "Thương hiệu & Truyền thông", competencies: ["Bố cục & màu sắc", "Nhận diện thương hiệu", "Quản lý deadline", "Trình bày ý tưởng"] },
      { id: "uiux_designer", title: "Product / UI-UX Designer", specialization: "Sản phẩm số", competencies: ["Nghiên cứu người dùng", "Kiến trúc thông tin", "Design System", "Kiểm thử khả năng sử dụng"] },
    ],
  },
  {
    id: "architecture_construction",
    name: "Kiến trúc và xây dựng",
    aliases: ["xây dựng", "kiến trúc", "kỹ sư công trình", "giám sát thi công"],
    category: "Thiết kế & Thi công",
    rubric: ["Nắm vững tiêu chuẩn kỹ thuật", "Quản lý tiến độ & an toàn", "Đọc bản vẽ & bóc tách", "Phối hợp nhà thầu"],
    roles: [
      { id: "site_engineer", title: "Kỹ sư Giám sát Thi công", specialization: "Công trình dân dụng", competencies: ["Đọc bản vẽ kỹ thuật", "Kiểm soát chất lượng & an toàn", "Quản lý tiến độ", "Giải quyết vướng mắc hiện trường"] },
    ],
  },
  {
    id: "real_estate",
    name: "Bất động sản",
    aliases: ["bất động sản", "môi giới", "bds", "quản lý tòa nhà"],
    category: "Kinh doanh & Quản lý BĐS",
    rubric: ["Hiểu pháp lý & thị trường", "Tư vấn nhu cầu tài chính", "Đàm phán & xây dựng uy tín", "Theo sát giao dịch"],
    roles: [
      { id: "real_estate_consultant", title: "Chuyên viên Tư vấn Bất động sản", specialization: "Dự án & thứ cấp", competencies: ["Phân tích nhu cầu khách", "Kiến thức pháp lý cơ bản", "Thuyết phục minh bạch", "Chăm sóc khách hàng"] },
    ],
  },
  {
    id: "manufacturing",
    name: "Sản xuất và công nghiệp",
    aliases: ["sản xuất", "nhà máy", "qc", "vận hành dây chuyền", "công nghiệp"],
    category: "Quản lý sản xuất & Chất lượng",
    rubric: ["Tuân thủ an toàn lao động", "Kiểm soát chất lượng (QC)", "Tối ưu năng suất dây chuyền", "Phối hợp ca kíp"],
    roles: [
      { id: "production_qc", title: "Nhân viên Kiểm soát Chất lượng (QC)", specialization: "Nhà máy sản xuất", competencies: ["Kiểm tra tiêu chuẩn sản phẩm", "Phát hiện lỗi dây chuyền", "Báo cáo chất lượng", "An toàn lao động"] },
    ],
  },
  {
    id: "mechanical_engineering",
    name: "Kỹ thuật và cơ khí",
    aliases: ["cơ khí", "kỹ thuật viên", "bảo trì", "mechanical"],
    category: "Cơ khí & Bảo trì thiết bị",
    rubric: ["Chẩn đoán & khắc phục sự cố", "An toàn kỹ thuật", "Đọc bản vẽ & thông số", "Bảo trì phòng ngừa"],
    roles: [
      { id: "mechanical_tech", title: "Kỹ thuật viên Cơ khí / Bảo trì", specialization: "Máy móc công nghiệp", competencies: ["Kiểm tra & sửa chữa máy", "Đọc bản vẽ cơ khí", "Bảo trì định kỳ", "An toàn thiết bị"] },
    ],
  },
  {
    id: "electrical_electronics",
    name: "Điện và điện tử",
    aliases: ["điện", "điện tử", "tự động hóa", "plc", "kỹ sư điện"],
    category: "Hệ thống điện & Tự động hóa",
    rubric: ["An toàn điện tuyệt đối", "Đọc sơ đồ mạch", "Xử lý sự cố nhanh", "Tuân thủ quy chuẩn"],
    roles: [
      { id: "electrical_engineer", title: "Kỹ sư Điện / Tự động hóa", specialization: "Hệ thống điện nhà máy", competencies: ["Đọc sơ đồ nguyên lý", "Vận hành tủ điện & PLC", "An toàn điện", "Khắc phục sự cố"] },
    ],
  },
  {
    id: "automotive",
    name: "Ô tô",
    aliases: ["ô tô", "automotive", "cố vấn dịch vụ", "kỹ thuật ô tô"],
    category: "Dịch vụ & Kỹ thuật Ô tô",
    rubric: ["Kiến thức kỹ thuật xe", "Tư vấn minh bạch cho khách", "Chẩn đoán lỗi chính xác", "Quy trình xưởng dịch vụ"],
    roles: [
      { id: "service_advisor", title: "Cố vấn Dịch vụ Ô tô", specialization: "Xưởng dịch vụ chính hãng", competencies: ["Tiếp nhận & kiểm tra xe", "Giải thích hạng mục sửa chữa", "Quản lý tiến độ giao xe", "Chăm sóc khách hàng"] },
    ],
  },
  {
    id: "legal_law",
    name: "Luật và pháp lý",
    aliases: ["luật", "pháp chế", "legal", "hợp đồng"],
    category: "Pháp chế doanh nghiệp",
    rubric: ["Tư duy pháp lý chặt chẽ", "Soạn thảo & rà soát hợp đồng", "Đánh giá rủi ro tuân thủ", "Trình bày lập luận rõ ràng"],
    disclaimer: "AI chỉ hỗ trợ luyện phỏng vấn kỹ năng lập luận, không cung cấp tư vấn pháp lý chính thức.",
    roles: [
      { id: "legal_executive", title: "Chuyên viên Pháp chế", specialization: "Hợp đồng & Tuân thủ", competencies: ["Rà soát hợp đồng", "Nghiên cứu văn bản pháp luật", "Cảnh báo rủi ro", "Giao tiếp các phòng ban"] },
    ],
  },
  {
    id: "agriculture_environment",
    name: "Nông nghiệp và môi trường",
    aliases: ["nông nghiệp", "môi trường", "hse", "nông học"],
    category: "Kỹ thuật nông nghiệp & Môi trường",
    rubric: ["Kiến thức quy trình canh tác/môi trường", "Theo dõi chỉ tiêu thực địa", "Giải quyết vấn đề mùa vụ", "Báo cáo chuẩn xác"],
    roles: [
      { id: "hse_env", title: "Chuyên viên Môi trường / HSE", specialization: "An toàn & Môi trường", competencies: ["Giám sát tiêu chuẩn môi trường", "Đào tạo an toàn", "Xử lý sự cố", "Lập hồ sơ tuân thủ"] },
    ],
  },
  {
    id: "energy",
    name: "Năng lượng",
    aliases: ["năng lượng", "điện mặt trời", "dầu khí", "energy"],
    category: "Vận hành & Dự án Năng lượng",
    rubric: ["An toàn vận hành", "Hiểu hệ thống năng lượng", "Quản lý hiệu suất", "Phối hợp kỹ thuật"],
    roles: [
      { id: "energy_engineer", title: "Kỹ sư Vận hành Năng lượng", specialization: "Năng lượng tái tạo", competencies: ["Giám sát sản lượng", "Bảo trì hệ thống", "An toàn lưới điện", "Báo cáo hiệu suất"] },
    ],
  },
  {
    id: "scientific_research",
    name: "Nghiên cứu khoa học",
    aliases: ["nghiên cứu", "r&d", "khoa học", "phòng thí nghiệm", "lab"],
    category: "R&D & Thí nghiệm",
    rubric: ["Phương pháp nghiên cứu chặt chẽ", "Phân tích kết quả khách quan", "Ghi chép thực nghiệm", "Trình bày khoa học"],
    roles: [
      { id: "rd_specialist", title: "Chuyên viên Nghiên cứu & Phát triển (R&D)", specialization: "Phát triển sản phẩm", competencies: ["Thiết kế thử nghiệm", "Phân tích dữ liệu thực nghiệm", "Tài liệu hóa quy trình", "Đổi mới sáng tạo"] },
    ],
  },
  {
    id: "social_services",
    name: "Dịch vụ xã hội",
    aliases: ["xã hội", "cộng đồng", "ngo", "công tác xã hội"],
    category: "Hỗ trợ cộng đồng & Phi lợi nhuận",
    rubric: ["Thấu cảm & tôn trọng con người", "Kết nối nguồn lực hỗ trợ", "Xử lý tình huống nhạy cảm", "Lập kế hoạch chương trình"],
    roles: [
      { id: "social_worker", title: "Nhân viên Công tác Xã hội", specialization: "Hỗ trợ cộng đồng", competencies: ["Lắng nghe & tư vấn", "Điều phối dự án cộng đồng", "Bảo mật thông tin đối tượng", "Hợp tác liên ngành"] },
    ],
  },
  {
    id: "management_executive",
    name: "Quản lý và điều hành",
    aliases: ["quản lý", "manager", "trưởng nhóm", "điều hành", "leader"],
    category: "Lãnh đạo & Vận hành",
    popular: true,
    rubric: ["Lãnh đạo & phát triển đội ngũ", "Ra quyết định & phân bổ nguồn lực", "Quản lý xung đột", "Quản trị mục tiêu KPI"],
    roles: [
      { id: "team_manager", title: "Trưởng nhóm / Quản lý Vận hành", specialization: "Quản lý cấp trung", competencies: ["Phân công & theo dõi KPI", "Giải quyết xung đột nội bộ", "Huấn luyện nhân sự", "Báo cáo lãnh đạo"] },
    ],
  },
  {
    id: "other",
    name: "Ngành nghề khác",
    aliases: ["khác", "tự nhập", "other", "custom"],
    category: "Tùy chỉnh theo mục tiêu cá nhân",
    rubric: ["Hiểu rõ vai trò công việc", "Kỹ năng giao tiếp & phối hợp", "Giải quyết tình huống thực tế", "Khả năng học hỏi"],
    roles: [
      { id: "custom_role", title: "Tự nhập công việc mong muốn", specialization: "Cá nhân hóa hoàn toàn", competencies: ["Giao tiếp", "Giải quyết vấn đề", "Chuyên môn theo mô tả", "Thích nghi"] },
    ],
  },
];

function stripAccents(text) {
  return String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

export function searchIndustriesAndRoles(query) {
  const q = stripAccents(query);
  if (!q) return INDUSTRIES;
  return INDUSTRIES.filter((ind) => {
    const industryHay = stripAccents(`${ind.name} ${ind.category} ${(ind.aliases || []).join(" ")}`);
    if (industryHay.includes(q)) return true;
    return (ind.roles || []).some((role) =>
      stripAccents(`${role.title} ${role.specialization} ${(role.competencies || []).join(" ")}`).includes(q)
    );
  });
}

export function findIndustryByRoleTitle(roleTitle) {
  const q = stripAccents(roleTitle);
  if (!q) return INDUSTRIES[INDUSTRIES.length - 1];
  for (const ind of INDUSTRIES) {
    if (
      (ind.roles || []).some((r) => stripAccents(r.title).includes(q) || q.includes(stripAccents(r.title))) ||
      (ind.aliases || []).some((a) => q.includes(stripAccents(a))) ||
      stripAccents(ind.name).includes(q)
    ) {
      return ind;
    }
  }
  return INDUSTRIES.find((i) => i.id === "other") || INDUSTRIES[0];
}
