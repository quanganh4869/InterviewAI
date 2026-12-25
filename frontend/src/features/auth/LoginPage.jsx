import { demoEnabled, roles, chooseRole } from "../../api/demo";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./LoginPage.css";
import { ArrowLeft, Loader2, ShieldCheck, AudioLines } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config/api";
import {
  getRoleHomePath,
  saveAuthSession,
  setOnboardingDone,
  syncUserSessionFromBackend,
  getRefreshToken,
  clearAuthSession,
} from "../../utils/authSession";
import { useUser } from "../UserContext";
import { FeedbackBanner } from "../../components/ui";

function parseAccessTokenFromHash(hash) {
  const params = new URLSearchParams(String(hash || "").replace(/^#/, ""));
  return params.get("access_token") || "";
}

function parseRefreshTokenFromHash(hash) {
  const params = new URLSearchParams(String(hash || "").replace(/^#/, ""));
  return params.get("refresh_token") || "";
}

async function fetchCurrentUser(accessToken) {
  const response = await fetch(`${API_BASE_URL}/v1_0/user/me`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const body = await response.json().catch(() => null);
  if (!response.ok || !body?.success || !body?.data) {
    throw new Error(body?.message || "Không lấy được thông tin người dùng.");
  }

  return body.data;
}

function GoogleIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

export default function LoginPage() {
  if (!demoEnabled) return <GoogleLoginPage />;
  return (
    <main className="login-shell">
      <div className="login-panel">
        <Link className="login-back" to="/">
          <ArrowLeft size={17} /> Trang chủ
        </Link>
        <section>
          <div className="login-brand">
            <AudioLines size={28} /> Interview AI
          </div>
          <h1>Chọn vai trò</h1>
          <div className="demo-roles">
            {roles.map(({ role, label }) => {
              const roleKey = String(role).toLowerCase() === "hr" ? "hr" : role;
              return (
                <button key={role} className={`demo-role-btn demo-role-${roleKey}`} onClick={() => chooseRole(role)}>
                  <span className="demo-role-title">
                    <i className="demo-role-dot" aria-hidden="true" />
                    <strong>{label}</strong>
                  </span>
                  <span className="demo-role-arrow" aria-hidden="true">→</span>
                </button>
              );
            })}
          </div>
        </section>
        <span />
      </div>
      <aside className="login-image">
        <img src="/illustrations/hero-interview-3d.jpg" alt="Phỏng vấn AI 3D" />
      </aside>
    </main>
  );
}

function GoogleLoginPage() {
  const navigate = useNavigate();
  const callbackStarted = useRef(false);
  const { setUser } = useUser();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const redirectLoginUrl = useMemo(
    () => `${API_BASE_URL}/v1_0/auth/login/google`,
    [],
  );

  const completeLogin = useCallback(
    async (accessToken, refreshToken = "") => {
      const me = await fetchCurrentUser(accessToken);
      saveAuthSession({ accessToken, refreshToken });
      const normalizedRole = syncUserSessionFromBackend(me);
      setUser(me);

      if (normalizedRole === "admin") {
        setOnboardingDone(true);
        navigate(getRoleHomePath(normalizedRole), { replace: true });
        return;
      }

      if (me?.needs_role_plan_setup || !me?.plan_id) {
        setOnboardingDone(false);
        navigate("/onboarding", { replace: true });
        return;
      }

      setOnboardingDone(true);
      navigate(getRoleHomePath(normalizedRole), { replace: true });
    },
    [navigate, setUser],
  );

  useEffect(() => {
    if (typeof window === "undefined" || callbackStarted.current) return;

    const tokenFromHash = parseAccessTokenFromHash(window.location.hash);
    const refreshTokenFromHash = parseRefreshTokenFromHash(window.location.hash);
    const query = new URLSearchParams(window.location.search);
    const callbackError = query.get("error") || query.get("error_code");

    if (callbackError) {
      setError(`Đăng nhập Google thất bại (${callbackError}).`);
    }

    if (!tokenFromHash) {
      if (window.location.pathname === "/google-callback") setError("Không nhận được phiên đăng nhập. Vui lòng thử lại.");
      return;
    }
    callbackStarted.current = true;
    window.history.replaceState(window.history.state, "", window.location.pathname);

    setIsLoading(true);
    setError("");

    completeLogin(tokenFromHash, refreshTokenFromHash)
      .catch((e) => {
        setError(e instanceof Error ? e.message : "Đăng nhập thất bại.");
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [completeLogin]);

  const handleGoogleRedirect = async () => {
    if (typeof window === "undefined") return;
    setError("");
    setIsLoading(true);

    const refreshToken = getRefreshToken();
    if (refreshToken) {
      try {
        const response = await fetch(`${API_BASE_URL}/v1_0/auth/refresh`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ refresh_token: refreshToken }),
        });
        const body = await response.json().catch(() => null);
        if (response.ok && body?.success && body?.data?.access_token) {
          await completeLogin(body.data.access_token, body.data.refresh_token || refreshToken);
          return;
        }
      } catch (err) {
        console.error("Silent login using refresh token failed:", err);
      }
      clearAuthSession();
    }

    window.location.href = redirectLoginUrl;
  };

  return (
    <main className="login-shell">
      <div className="login-panel">
        <Link className="login-back" to="/"><ArrowLeft size={17}/> Trang chủ</Link>
        <section aria-labelledby="login-title">
          <div className="login-brand"><AudioLines size={30}/> Interview AI</div>
          <h1 id="login-title">Đăng nhập</h1>
          <p>Chọn email Google của bạn để mở hồ sơ và tiếp tục buổi luyện tập.</p>
          <button type="button" className="google-action" onClick={handleGoogleRedirect} disabled={isLoading} aria-busy={isLoading}>
            {isLoading ? <Loader2 className="animate-spin" size={20}/> : <GoogleIcon className="w-5 h-5"/>}
            {isLoading ? "Đang kết nối…" : "Tiếp tục với Google"}
          </button>
          {error ? (
            <div className="mt-3">
              <FeedbackBanner tone="error" compact title="Đăng nhập chưa thành công" message={error} />
            </div>
          ) : null}
          <div className="login-note"><ShieldCheck size={18}/>Mật khẩu của bạn chỉ được nhập tại Google.</div>
        </section>
        <Link className="login-help" to="/faq">Câu hỏi thường gặp →</Link>
      </div>
      <aside className="login-image">
        <img src="/illustrations/hero-interview-3d.jpg" alt="Phỏng vấn AI 3D" />
        <div><small>CÂU HỎI LUYỆN TẬP</small><p>Bạn đã làm gì khi một dự án có nguy cơ trễ hạn?</p></div>
      </aside>
    </main>
  );
}
