import test from "node:test";
import assert from "node:assert/strict";
import {
  deriveHrReviewStatus,
  extractSessionJobTitle,
  extractSessionScore,
  formatScoreOutOf100,
  formatScorePercent,
  getHrReviewStatusMeta,
  getSessionStatusMeta,
  isInterviewRoomPath,
  matchesWorkFilter,
  normalizeScore,
} from "../src/utils/interviewStatus.js";

test("normalizeScore handles null, undefined, NaN, 0, and clamping", () => {
  assert.equal(normalizeScore(null), null);
  assert.equal(normalizeScore(undefined), null);
  assert.equal(normalizeScore(""), null);
  assert.equal(normalizeScore(Number.NaN), null);
  assert.equal(normalizeScore("abc"), null);
  assert.equal(normalizeScore(0), 0);
  assert.equal(normalizeScore(85.6), 86);
  assert.equal(normalizeScore(140), 100);
  assert.equal(normalizeScore(-10), 0);
});

test("formatScorePercent and formatScoreOutOf100 never emit NaN or undefined", () => {
  assert.equal(formatScorePercent(undefined), "Chưa có");
  assert.equal(formatScorePercent(null), "Chưa có");
  assert.equal(formatScorePercent(Number.NaN), "Chưa có");
  assert.equal(formatScorePercent(0), "0%");
  assert.equal(formatScorePercent(84), "84%");
  assert.equal(formatScoreOutOf100(undefined), "Chưa có");
  assert.equal(formatScoreOutOf100(78), "78/100");
});

test("extractSessionScore reads nested and top-level scores consistently", () => {
  assert.equal(extractSessionScore({ overall_score: 88 }), 88);
  assert.equal(extractSessionScore({ evaluation: { overall_score: 76 } }), 76);
  assert.equal(extractSessionScore({ status: "completed" }), null);
  assert.equal(extractSessionScore(null), null);
});

test("extractSessionJobTitle does not mislabel missing official titles as Luyện tập tự do", () => {
  assert.equal(extractSessionJobTitle({ job_posting_title: "Kế toán tổng hợp" }), "Kế toán tổng hợp");
  assert.equal(
    extractSessionJobTitle({ job_posting: { title: "Chuyên viên Kinh doanh B2B" } }),
    "Chuyên viên Kinh doanh B2B"
  );
  assert.equal(extractSessionJobTitle({ session_type: "official" }), "Chưa gắn vị trí");
  assert.equal(extractSessionJobTitle({ session_type: "practice" }), "Luyện phỏng vấn");
});

test("deriveHrReviewStatus never maps technical failed status to Từ chối", () => {
  const status = deriveHrReviewStatus({ status: "failed" });
  assert.equal(status, "eval_error");
  const meta = getHrReviewStatusMeta(status);
  assert.equal(meta.label, "Lỗi chấm điểm AI");
  assert.notEqual(meta.label, "Từ chối");
  assert.equal(getSessionStatusMeta("failed").label, "Lỗi chấm điểm AI");
});

test("isInterviewRoomPath matches only live interview rooms, not compare or result pages", () => {
  assert.equal(isInterviewRoomPath("/phong-van/12/phong"), true);
  assert.equal(isInterviewRoomPath("/luyen-tap/7/phong"), true);
  assert.equal(isInterviewRoomPath("/phong-van/so-sanh"), false);
  assert.equal(isInterviewRoomPath("/phong-van/12/ket-qua"), false);
  assert.equal(isInterviewRoomPath("/phong-van/12/chi-tiet"), false);
  assert.equal(isInterviewRoomPath("/dashboard"), false);
});

test("matchesWorkFilter matches Vietnamese and English job work types accurately", () => {
  assert.equal(matchesWorkFilter({ work_type: "Toàn thời gian" }, "full-time"), true);
  assert.equal(matchesWorkFilter({ work_type: "Full-time" }, "full-time"), true);
  assert.equal(matchesWorkFilter({ work_type: "Hybrid" }, "hybrid"), true);
  assert.equal(matchesWorkFilter({ work_type: "Từ xa" }, "remote"), true);
  assert.equal(matchesWorkFilter({ work_type: "Hybrid" }, "full-time"), false);
  assert.equal(matchesWorkFilter({ work_type: "" }, "all"), true);
});
