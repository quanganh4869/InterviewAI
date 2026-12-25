import "@fontsource-variable/inter";
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { AppErrorBoundary } from "./components/ui/AppErrorBoundary.jsx";
import "./index.css";

// Automatically recover once if Vite fails to preload a stale lazy chunk
if (typeof window !== "undefined") {
  window.addEventListener("vite:preloadError", (event) => {
    event.preventDefault();
    try {
      if (!window.sessionStorage.getItem("aiia-preload-recovered")) {
        window.sessionStorage.setItem("aiia-preload-recovered", "1");
        window.location.reload();
      }
    } catch {
      window.location.reload();
    }
  });
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </React.StrictMode>,
);
