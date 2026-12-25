import React from "react";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

const CHUNK_RELOAD_KEY = "aiia-chunk-recovered";

function isDynamicImportError(error) {
  const msg = String(error?.message || error || "");
  return (
    msg.includes("Failed to fetch dynamically imported module") ||
    msg.includes("Importing a module script failed") ||
    msg.includes("Loading chunk") ||
    msg.includes("ChunkLoadError") ||
    msg.includes("error loading dynamically imported module")
  );
}

export class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      retryCount: 0,
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("[AppErrorBoundary] Caught render error:", error, errorInfo);

    // Auto-recover once from stale dynamic chunk errors after a fresh deploy
    if (typeof window !== "undefined" && isDynamicImportError(error)) {
      try {
        const alreadyRecovered = window.sessionStorage.getItem(CHUNK_RELOAD_KEY);
        if (!alreadyRecovered) {
          window.sessionStorage.setItem(CHUNK_RELOAD_KEY, "1");
          window.location.reload();
        }
      } catch {
        // Ignore storage errors and show graceful fallback UI
      }
    }
  }

  componentDidUpdate(prevProps) {
    // Automatically clear error state when route changes so user never needs to press F5
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: null });
    }
  }

  handleRetry = () => {
    this.setState((prev) => ({
      hasError: false,
      error: null,
      retryCount: prev.retryCount + 1,
    }));
  };

  handleGoHome = () => {
    this.setState({ hasError: false, error: null });
    if (typeof this.props.onGoHome === "function") {
      this.props.onGoHome();
      return;
    }
    if (typeof window !== "undefined") {
      window.location.assign("/dashboard");
    }
  };

  render() {
    if (!this.state.hasError) {
      return (
        <React.Fragment key={this.state.retryCount}>
          {this.props.children}
        </React.Fragment>
      );
    }

    const message =
      this.state.error?.message && !isDynamicImportError(this.state.error)
        ? this.state.error.message
        : "Trang vừa gặp sự cố tạm thời khi hiển thị dữ liệu. Bạn có thể thử tải lại khung này ngay mà không cần tải lại cả trình duyệt.";

    return (
      <main
        role="alert"
        className="grid min-h-[70vh] w-full place-items-center bg-[var(--background,#f7f8fc)] px-4 py-12 text-[var(--text-primary,#252b42)]"
      >
        <section className="w-full max-w-md rounded-[16px] border border-[var(--border,#dcdff0)] bg-[var(--surface,#ffffff)] p-7 shadow-sm">
          <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-[12px] bg-[var(--semantic-warning-bg,#fff4df)] text-[var(--semantic-warning-fg,#8a5a17)]">
            <AlertTriangle size={22} />
          </div>

          <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary,#252b42)]">
            Không thể hiển thị mục này
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary,#475069)]">
            {message}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[var(--primary,#555da8)] px-4 py-2 text-sm font-semibold text-[var(--primary-foreground,#ffffff)] transition hover:opacity-90"
            >
              <RotateCcw size={15} /> Thử lại ngay
            </button>
            <button
              type="button"
              onClick={this.handleGoHome}
              className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[var(--border,#dcdff0)] bg-[var(--surface,#ffffff)] px-4 py-2 text-sm font-semibold text-[var(--text-primary,#252b42)] transition hover:bg-[var(--surface-hover,#f1f3fa)]"
            >
              <Home size={15} /> Về trang chủ
            </button>
          </div>
        </section>
      </main>
    );
  }
}

export default AppErrorBoundary;
