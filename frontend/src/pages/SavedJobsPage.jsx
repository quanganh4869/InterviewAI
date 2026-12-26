import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Bookmark, BriefcaseBusiness, MapPin, Trash2 } from "lucide-react";
import { MainLayout } from "../components/layout";
import { Button, EmptyState, Skeleton } from "../components/ui";
import { fetchPublicJobPostings } from "../api";
import { authedFetch } from "../api/authClient";
import { getSavedJobIds, toggleSavedJobId } from "../utils/savedJobsStorage";

export default function SavedJobsPage() {
  const navigate = useNavigate();
  const [savedIds, setSavedIds] = useState(getSavedJobIds);
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      fetchPublicJobPostings({ page: 1, pageSize: 50 }).catch(() => ({ items: [] })),
      authedFetch("/v1_0/candidate/saved-jobs").catch(() => null),
    ])
      .then(([jobsRes, savedRes]) => {
        if (!mounted) return;
        setJobs(jobsRes?.items || (Array.isArray(jobsRes) ? jobsRes : []));
        if (Array.isArray(savedRes?.job_ids)) {
          setSavedIds(savedRes.job_ids.map(String));
        }
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const savedJobs = jobs.filter((job) => savedIds.includes(String(job.id)));

  const handleRemove = async (jobId) => {
    const res = toggleSavedJobId(jobId);
    setSavedIds(res.ids);
    try {
      const apiRes = await authedFetch(`/v1_0/candidate/saved-jobs/${jobId}`, { method: "DELETE" });
      if (Array.isArray(apiRes?.job_ids)) {
        setSavedIds(apiRes.job_ids.map(String));
      }
    } catch {
      // keep local state if backend is offline
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
          <p className="text-sm text-[var(--text-secondary)]">
            Danh sách các vị trí bạn đã đánh dấu để tiện theo dõi và đối chiếu hồ sơ.
          </p>
          <Button variant="outline" size="sm" onClick={() => navigate("/viec-lam")}>
            Khám phá thêm việc làm <ArrowRight size={14} />
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-5">
                <Skeleton className="h-4 w-48 rounded" />
                <Skeleton className="mt-2 h-3 w-32 rounded" />
              </div>
            ))}
          </div>
        ) : savedJobs.length ? (
          <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] ds-list-divider">
            {savedJobs.map((job) => (
              <div
                key={job.id}
                className="flex flex-col justify-between gap-4 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1">
                  <button
                    type="button"
                    onClick={() => navigate(`/viec-lam/${job.id}`)}
                    className="text-left text-base font-bold text-[var(--text-primary)] hover:text-[var(--primary)] cursor-pointer"
                  >
                    {job.title}
                  </button>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-secondary)]">
                    <span className="font-medium">{job.company || "Doanh nghiệp"}</span>
                    {job.location && (
                      <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                        <MapPin size={12} /> {job.location}
                      </span>
                    )}
                    {job.work_type && (
                      <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                        <BriefcaseBusiness size={12} /> {job.work_type}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button variant="primary" size="sm" onClick={() => navigate(`/viec-lam/${job.id}`)}>
                    Xem chi tiết
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRemove(job.id)}
                    aria-label="Bỏ lưu công việc"
                  >
                    <Trash2 size={14} /> Bỏ lưu
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-10">
            <EmptyState
              icon={Bookmark}
              title="Chưa có việc làm nào được lưu"
              description="Nhấn biểu tượng lưu tại trang Tìm việc làm để giữ lại các vị trí bạn quan tâm."
              actionLabel="Đi tới trang Tìm việc làm"
              onAction={() => navigate("/viec-lam")}
            />
          </div>
        )}
      </div>
    </MainLayout>
  );
}
