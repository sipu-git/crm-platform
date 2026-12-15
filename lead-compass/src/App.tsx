import { lazy, Suspense } from "react";
import { useLocation } from "react-router-dom";
import { AppRoutes } from "@/app/AppRoutes";

const LandingPage = lazy(() => import("../landing-site/LandingPage").then(({ LandingPage }) => ({ default: LandingPage })));

/** The public site is the entry point. Every CRM route stays in admin-portal. */
export function App() {
  const { pathname } = useLocation();

  return pathname === "/"
    ? <Suspense fallback={<div aria-label="Loading Clearview CRM" style={{ minHeight: "100vh", background: "#fff" }} />}><LandingPage /></Suspense>
    : <AppRoutes />;
}
