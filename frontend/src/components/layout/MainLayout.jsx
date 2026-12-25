import React from "react";
import { motion } from "framer-motion";
import { useLocation } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./Sidebar";
import MaintenanceBanner from "./MaintenanceBanner";
import { useUser } from "../../features/UserContext";
import "./MainLayout.css";

function resolveRoleKey(role) {
  const normalized = String(role || "").toLowerCase();
  if (normalized.includes("admin")) return "admin";
  if (normalized.includes("hr") || normalized.includes("recruiter")) return "hr";
  return "user";
}

const pageMotion = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
};

const MainLayout = ({ children }) => {
  const { user } = useUser();
  const location = useLocation();
  const roleKey = resolveRoleKey(user?.role);
  const routeKey = `${location.pathname}${location.search}`;

  return (
    <div className={`main-layout role-shell-${roleKey} layout-sidebar`} data-role={roleKey}>
      <Sidebar />
      <div className="main-content-wrapper">
        <Header layoutMode="sidebar" />
        <MaintenanceBanner />
        <motion.main
          key={routeKey}
          className="page-content"
          initial={pageMotion.initial}
          animate={pageMotion.animate}
          transition={pageMotion.transition}
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
};

export default MainLayout;
