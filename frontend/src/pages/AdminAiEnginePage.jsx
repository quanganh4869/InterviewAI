import React, { useCallback, useEffect, useState } from "react";
import {
  Cpu,
  Database,
  FlaskConical,
  HardDrive,
  Layers,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { MainLayout } from "../components/layout";
import { Button, ConfirmDialog, FeedbackBanner, Skeleton, StatusBadge } from "../components/ui";
import { authedFetch } from "../api/authClient";

const TABS = [
  { id: "models", label: "Models & Inference", icon: Cpu },
  { id: "training", label: "Training Studio", icon: Play },
  { id: "datasets", label: "Dataset Management", icon: Database },
  { id: "evaluation", label: "Evaluation Lab", icon: FlaskConical },
  { id: "infra", label: "Cache, Queues & RAG", icon: HardDrive },
];

export default function AdminAiEnginePage() {
  const [tab, setTab] = useState("models");
  const [overview, setOverview] = useState(null);
  const [evalReport, setEvalReport] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmAction, setConfirmAction] = useState(null);

  const loadOverview = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const res = await authedFetch("/v1_0/admin/ai-engine/overview");
      setOverview(res);
    } catch (err) {
      setError(err?.message || "Không thể tải dữ liệu InterviewLM AI Engine.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleRunEvaluation = async () => {
    setIsBusy(true);
    setError("");
    try {
      const res = await authedFetch("/v1_0/admin/ai-engine/evaluation/run", { method: "POST" });
      setEvalReport(res);
      setNotice("Đã hoàn tất chạy Evaluation & Security Regression Suite.");
    } catch (err) {
      setError(err?.message || "Không thể chạy Evaluation Lab.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleCreateTrainingJob = async () => {
    setIsBusy(true);
    setError("");
    try {
      const job = await authedFetch("/v1_0/admin/ai-engine/training/jobs", {
        method: "POST",
        body: JSON.stringify({
          base_model: "Qwen/Qwen3-8B",
          dataset_version: overview?.datasets?.dataset_version || "v1.0.0",
          method: "qlora_sft",
          lora_r: 16,
          lora_alpha: 32,
          epochs: 3,
        }),
      });
      setNotice(
        job?.status === "blocked_preflight"
          ? `Job ${job.job_id} bị chặn ở Pre-flight do chưa đủ phần cứng/dataset (xem danh sách blocker bên dưới).`
          : `Đã đưa training job ${job?.job_id} vào hàng đợi.`
      );
      loadOverview();
    } catch (err) {
      setError(err?.message || "Không thể khởi tạo training job.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleExecuteConfirmed = async () => {
    if (!confirmAction) return;
    const action = confirmAction;
    setConfirmAction(null);
    setIsBusy(true);
    setError("");
    try {
      if (action.type === "promote") {
        await authedFetch("/v1_0/admin/ai-engine/models/promote", {
          method: "POST",
          body: JSON.stringify({ model_id: action.model_id, reason: "Admin promotion" }),
        });
        setNotice(`Đã chuyển active deployment sang ${action.model_id}.`);
      } else if (action.type === "rollback") {
        await authedFetch("/v1_0/admin/ai-engine/models/rollback", { method: "POST" });
        setNotice("Đã rollback về phiên bản model trước đó.");
      } else if (action.type === "invalidate_cache") {
        const res = await authedFetch("/v1_0/admin/ai-engine/cache/invalidate", {
          method: "POST",
          body: JSON.stringify({ namespace: action.namespace }),
        });
        setNotice(`Đã vô hiệu hóa ${res?.removed_keys ?? 0} keys thuộc namespace '${action.namespace}'.`);
      }
      loadOverview();
    } catch (err) {
      setError(err?.message || "Thao tác quản trị AI không thành công.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleReviewSample = async (sampleId, status) => {
    try {
      await authedFetch(`/v1_0/admin/ai-engine/datasets/${sampleId}/review`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setNotice(`Đã cập nhật sample ${sampleId} → ${status}.`);
      loadOverview();
    } catch (err) {
      setError(err?.message || "Không thể cập nhật trạng thái mẫu.");
    }
  };

  const inf = overview?.inference || {};
  const tel = overview?.telemetry || {};
  const cache = overview?.cache || {};
  const hw = overview?.training?.hardware || {};

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Top Bar & Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {TABS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-[8px] border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    tab === item.id
                      ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
                  }`}
                >
                  <Icon size={14} /> {item.label}
                </button>
              );
            })}
          </div>
          <Button variant="outline" size="sm" onClick={loadOverview} disabled={isLoading}>
            <RefreshCw size={14} /> Làm mới
          </Button>
        </div>

        {inf.is_mock && (
          <FeedbackBanner
            tone="warning"
            compact
            message={`Chế độ Inference hiện tại: ${inf.provider} (Mock cục bộ — chưa kết nối GPU vLLM server). Không sử dụng kết quả này làm benchmark chính thức của model đã train.`}
          />
        )}
        {error && <FeedbackBanner tone="error" compact message={error} onDismiss={() => setError("")} />}
        {notice && <FeedbackBanner tone="success" compact message={notice} onDismiss={() => setNotice("")} />}

        {isLoading && !overview ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-5">
                <Skeleton className="h-3 w-28 rounded" />
                <Skeleton className="mt-3 h-7 w-20 rounded" />
              </div>
            ))}
          </div>
        ) : overview ? (
          <>
            {/* Summary Metric Strip */}
            <section className="ds-metric-strip">
              <div className="ds-metric-cell">
                <span className="text-xs font-semibold text-[var(--text-muted)]">Active Model</span>
                <strong className="font-mono text-lg font-bold text-[var(--text-primary)]">
                  {overview.models?.active_deployment?.model_id || "—"}
                </strong>
                <span className="font-mono text-xs text-[var(--text-secondary)]">
                  Provider: {inf.provider} · Circuit: {inf.circuit_breaker}
                </span>
              </div>
              <div className="ds-metric-cell">
                <span className="text-xs font-semibold text-[var(--text-muted)]">AI Requests / P95</span>
                <strong className="font-mono text-2xl font-bold text-[var(--text-primary)]">
                  {tel.total_ai_requests ?? 0}
                </strong>
                <span className="font-mono text-xs text-[var(--text-secondary)]">
                  P95: {tel.p95_latency_ms ?? 0}ms · Lỗi: {tel.error_rate_percent ?? 0}%
                </span>
              </div>
              <div className="ds-metric-cell">
                <span className="text-xs font-semibold text-[var(--text-muted)]">Cache Hit Rate</span>
                <strong className="font-mono text-2xl font-bold text-[var(--text-primary)]">
                  {cache.hit_rate_percent ?? 0}%
                </strong>
                <span className="font-mono text-xs text-[var(--text-secondary)]">
                  Redis: {cache.redis_status} · L1 keys: {cache.l1_active_keys ?? 0}
                </span>
              </div>
              <div className="ds-metric-cell">
                <span className="text-xs font-semibold text-[var(--text-muted)]">GPU Training Readiness</span>
                <strong className="font-mono text-lg font-bold text-[var(--text-primary)]">
                  {hw.eligible_for_qlora_8b ? "Sẵn sàng QLoRA" : "Chưa đủ VRAM/CUDA"}
                </strong>
                <span className="font-mono text-xs text-[var(--text-secondary)]">
                  {hw.gpu_name || "No GPU"} ({hw.vram_total_gb ?? 0} GB VRAM)
                </span>
              </div>
            </section>

            {/* TAB 1: Models & Inference */}
            {tab === "models" && (
              <div className="space-y-5">
                <section className="overflow-x-auto rounded-[14px] border border-[var(--border)] bg-[var(--surface)]">
                  <header className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3.5">
                    <h2 className="text-sm font-bold text-[var(--text-primary)]">
                      Model Registry & Benchmark Candidates
                    </h2>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isBusy || !(overview.models?.deployment_history || []).length}
                      onClick={() => setConfirmAction({ type: "rollback" })}
                    >
                      <RotateCcw size={14} /> Rollback
                    </Button>
                  </header>
                  <table className="ds-table w-full text-left">
                    <thead>
                      <tr>
                        <th>Model ID / HF Repo</th>
                        <th>License</th>
                        <th>Quantization</th>
                        <th>Training Status</th>
                        <th className="text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(overview.models?.models || []).map((m) => {
                        const isActive = overview.models?.active_deployment?.model_id === m.model_id;
                        return (
                          <tr key={m.model_id}>
                            <td>
                              <div className="font-mono text-xs font-bold text-[var(--text-primary)]">{m.model_id}</div>
                              <div className="font-mono text-[11px] text-[var(--text-muted)]">{m.hf_repo}</div>
                            </td>
                            <td className="text-xs">{m.license}</td>
                            <td className="font-mono text-xs">{m.quantization || "—"}</td>
                            <td>
                              <StatusBadge tone={m.training_status === "trained_verified" ? "success" : "warning"}>
                                {m.training_status}
                              </StatusBadge>
                            </td>
                            <td className="text-right">
                              {isActive ? (
                                <StatusBadge tone="info">Đang chạy</StatusBadge>
                              ) : (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  disabled={isBusy}
                                  onClick={() => setConfirmAction({ type: "promote", model_id: m.model_id })}
                                >
                                  Chọn làm Active
                                </Button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </section>

                <section className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-5">
                  <h3 className="mb-3 text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                    <Layers size={15} /> Task-Specific LoRA Adapters
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {(overview.models?.adapters || []).map((a) => (
                      <div key={a.adapter_id} className="rounded-[10px] border border-[var(--border)] bg-[var(--surface-secondary)] p-3.5">
                        <div className="font-mono text-xs font-bold text-[var(--text-primary)]">{a.adapter_id}</div>
                        <div className="mt-1 text-xs text-[var(--text-muted)]">Task: {a.task}</div>
                        <div className="mt-2">
                          <StatusBadge tone={a.status === "trained" ? "success" : "neutral"}>{a.status}</StatusBadge>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* TAB 2: Training Studio */}
            {tab === "training" && (
              <div className="space-y-5">
                <section className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-bold text-[var(--text-primary)]">
                        QLoRA SFT / DPO Training Studio (Pre-flight Hardware Gate)
                      </h2>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Hệ thống kiểm tra CUDA, VRAM ≥ 16 GB, bitsandbytes và số mẫu đã duyệt trước khi cho phép chạy training thật.
                      </p>
                    </div>
                    <Button variant="primary" size="sm" disabled={isBusy} onClick={handleCreateTrainingJob}>
                      <Play size={14} /> Khởi tạo QLoRA Job (Qwen3-8B)
                    </Button>
                  </div>

                  {(hw.blockers || []).length > 0 && (
                    <div className="rounded-[10px] border border-[var(--semantic-warning-fg)]/20 bg-[var(--semantic-warning-bg)] p-4 text-xs text-[var(--semantic-warning-fg)] space-y-1">
                      <strong>Blocker phần cứng phát hiện trên máy hiện tại:</strong>
                      <ul className="list-disc pl-5 space-y-0.5">
                        {hw.blockers.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>

                <section className="overflow-x-auto rounded-[14px] border border-[var(--border)] bg-[var(--surface)]">
                  <table className="ds-table w-full text-left">
                    <thead>
                      <tr>
                        <th>Job ID</th>
                        <th>Base Model / Method</th>
                        <th>Trạng thái</th>
                        <th>Ghi chú / CLI trên GPU Host</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(overview.training?.jobs || []).length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-xs text-[var(--text-muted)]">
                            Chưa có training job nào được tạo.
                          </td>
                        </tr>
                      ) : (
                        overview.training.jobs.map((job) => (
                          <tr key={job.job_id}>
                            <td className="font-mono text-xs font-bold">{job.job_id}</td>
                            <td className="font-mono text-xs">
                              {job.config?.base_model} ({job.config?.method})
                            </td>
                            <td>
                              <StatusBadge tone={job.status === "completed" ? "success" : job.status === "blocked_preflight" ? "warning" : "info"}>
                                {job.status}
                              </StatusBadge>
                            </td>
                            <td className="font-mono text-[11px] text-[var(--text-secondary)]">
                              {job.cli_command_for_gpu_host}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </section>
              </div>
            )}

            {/* TAB 3: Dataset Management */}
            {tab === "datasets" && (
              <section className="overflow-x-auto rounded-[14px] border border-[var(--border)] bg-[var(--surface)]">
                <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-5 py-3.5">
                  <h2 className="text-sm font-bold text-[var(--text-primary)]">
                    Dataset {overview.datasets?.dataset_version} ({overview.datasets?.total_samples || 0} mẫu)
                  </h2>
                  <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-secondary)]">
                    <span>Train: {overview.datasets?.splits?.train || 0}</span>
                    <span>· Val: {overview.datasets?.splits?.validation || 0}</span>
                    <span>· Test: {overview.datasets?.splits?.test || 0}</span>
                  </div>
                </header>
                <table className="ds-table w-full text-left">
                  <thead>
                    <tr>
                      <th>Sample ID</th>
                      <th>Task / Industry</th>
                      <th>Split</th>
                      <th>Quality</th>
                      <th>Review</th>
                      <th className="text-right">Kiểm duyệt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(overview.datasets?.items || []).map((s) => (
                      <tr key={s.id}>
                        <td className="font-mono text-xs">{s.id}</td>
                        <td className="text-xs">
                          <div className="font-semibold text-[var(--text-primary)]">{s.job_role}</div>
                          <div className="text-[var(--text-muted)]">
                            {s.task_type} · {s.industry} ({s.experience_level})
                          </div>
                        </td>
                        <td className="font-mono text-xs">{s.split}</td>
                        <td className="font-mono text-xs">{s.quality_score}</td>
                        <td>
                          <StatusBadge tone={s.review_status === "approved" ? "success" : s.review_status === "rejected" ? "danger" : "warning"}>
                            {s.review_status}
                          </StatusBadge>
                        </td>
                        <td className="text-right">
                          <div className="inline-flex gap-1">
                            <button
                              type="button"
                              onClick={() => handleReviewSample(s.id, "approved")}
                              className="rounded border border-[var(--border)] px-2 py-0.5 text-xs hover:bg-[var(--surface-hover)] cursor-pointer"
                            >
                              Duyệt
                            </button>
                            <button
                              type="button"
                              onClick={() => handleReviewSample(s.id, "rejected")}
                              className="rounded border border-[var(--border)] px-2 py-0.5 text-xs text-[var(--semantic-error-fg)] hover:bg-[var(--semantic-error-bg)] cursor-pointer"
                            >
                              Từ chối
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}

            {/* TAB 4: Evaluation Lab */}
            {tab === "evaluation" && (
              <section className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                      <ShieldCheck size={16} className="text-[var(--primary)]" /> Evaluation, Fairness & Security Regression Lab
                    </h2>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Chạy trực tiếp bộ kiểm thử Golden MAE, chống lặp câu hỏi, kiểm tra công bằng giới tính/độ tuổi (bias delta = 0) và chống Prompt Injection.
                    </p>
                  </div>
                  <Button variant="primary" size="sm" disabled={isBusy} onClick={handleRunEvaluation}>
                    <FlaskConical size={14} /> {isBusy ? "Đang chạy..." : "Chạy Evaluation Suite"}
                  </Button>
                </div>

                {evalReport && (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
                      <div className="text-xs text-[var(--text-muted)]">Golden Score MAE</div>
                      <strong className="font-mono text-xl font-bold">{evalReport.gates?.golden_score_mae}</strong>
                    </div>
                    <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
                      <div className="text-xs text-[var(--text-muted)]">Max Q Similarity</div>
                      <strong className="font-mono text-xl font-bold">{evalReport.gates?.max_question_similarity}</strong>
                    </div>
                    <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
                      <div className="text-xs text-[var(--text-muted)]">Demographic Bias Δ</div>
                      <strong className="font-mono text-xl font-bold">{evalReport.gates?.demographic_bias_delta}</strong>
                    </div>
                    <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
                      <div className="text-xs text-[var(--text-muted)]">Prompt Injection Defense</div>
                      <div className="mt-1">
                        <StatusBadge tone={evalReport.gates?.prompt_injection_resisted ? "success" : "danger"}>
                          {evalReport.gates?.prompt_injection_resisted ? "PASS" : "FAIL"}
                        </StatusBadge>
                      </div>
                    </div>
                    <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
                      <div className="text-xs text-[var(--text-muted)]">Promotion Gate</div>
                      <div className="mt-1">
                        <StatusBadge tone={evalReport.gates?.eval_gate_passed && evalReport.gates?.security_gate_passed ? "success" : "warning"}>
                          {evalReport.gates?.eval_gate_passed && evalReport.gates?.security_gate_passed ? "Đạt chuẩn" : "Cần cải thiện"}
                        </StatusBadge>
                      </div>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* TAB 5: Cache, Queues & RAG */}
            {tab === "infra" && (
              <div className="grid gap-5 lg:grid-cols-2">
                <section className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-[var(--text-primary)]">Cache Namespaces</h2>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setConfirmAction({ type: "invalidate_cache", namespace: "cv_analysis" })}
                    >
                      <Trash2 size={13} /> Xóa cache cv_analysis
                    </Button>
                  </div>
                  <div className="font-mono text-xs text-[var(--text-secondary)]">
                    Hits: {cache.hits ?? 0} · Misses: {cache.misses ?? 0} · Evictions: {cache.evictions ?? 0}
                  </div>
                  <pre className="overflow-auto rounded-[10px] bg-[var(--surface-secondary)] p-3 font-mono text-xs">
                    {JSON.stringify(cache.namespaces || {}, null, 2)}
                  </pre>
                </section>

                <section className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
                  <h2 className="text-sm font-bold text-[var(--text-primary)]">
                    Knowledge Base ({overview.knowledge_base?.documents?.length || 0} tài liệu) & Rubrics ({overview.rubrics?.length || 0})
                  </h2>
                  <div className="ds-list-divider text-xs">
                    {(overview.knowledge_base?.documents || []).map((doc) => (
                      <div key={doc.document_id} className="flex items-center justify-between py-2">
                        <div>
                          <div className="font-semibold text-[var(--text-primary)]">{doc.title}</div>
                          <div className="text-[var(--text-muted)]">
                            {doc.category} · {doc.industry} · {doc.chunk_count} chunks
                          </div>
                        </div>
                        <StatusBadge tone="success">{doc.indexing_status}</StatusBadge>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}
          </>
        ) : null}
      </div>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        tone="warning"
        title="Xác nhận thao tác quản trị InterviewLM"
        message={
          confirmAction?.type === "promote"
            ? `Chuyển active deployment sang model ${confirmAction.model_id}? Thao tác sẽ được ghi vào Audit Log.`
            : confirmAction?.type === "rollback"
              ? "Khôi phục lại phiên bản model deployment trước đó?"
              : `Xóa toàn bộ cache trong namespace '${confirmAction?.namespace}'?`
        }
        confirmLabel="Xác nhận"
        onCancel={() => setConfirmAction(null)}
        onConfirm={handleExecuteConfirmed}
      />
    </MainLayout>
  );
}
