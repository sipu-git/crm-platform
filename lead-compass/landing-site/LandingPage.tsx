import { useEffect } from "react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useProfile } from "@/features/profiles/hooks/useProfile";
import { getWorkspaceHomePath } from "@/features/auth/utils/workspaces";
import { HeroSection } from "./components/HeroSection";
import { PlatformStrip } from "./components/PlatformStrip";
import { SiteHeader } from "./components/SiteHeader";
import { DeferredSection } from "./components/DeferredSection";
import "./landing.css";
import "./brand.css";

const loadLifecycle = () =>
  import("./components/LifecycleSection").then(({ LifecycleSection }) => ({
    default: LifecycleSection,
  }));
const loadWorkflow = () =>
  import("./components/WorkflowSection").then(({ WorkflowSection }) => ({
    default: WorkflowSection,
  }));
const loadModules = () =>
  import("./components/ModulesSection").then(({ ModulesSection }) => ({ default: ModulesSection }));
const loadSecurity = () =>
  import("./components/SecuritySection").then(({ SecuritySection }) => ({
    default: SecuritySection,
  }));
const loadClosing = () =>
  import("./components/ClosingSection").then(({ ClosingSection }) => ({ default: ClosingSection }));
const loadFooter = () =>
  import("./components/SiteFooter").then(({ SiteFooter }) => ({ default: SiteFooter }));

function useLandingMotion() {
  useEffect(() => {
    let lenis: import("lenis").default | undefined;
    let frame = 0;
    let disposed = false;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      void import("lenis").then(({ default: Lenis }) => {
        if (disposed) return;
        lenis = new Lenis({ lerp: 0.09, smoothWheel: true, anchors: true });
        const tick = (time: number) => {
          lenis?.raf(time);
          frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      });
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let revealObserver: IntersectionObserver | undefined;
    const reveal = (root: ParentNode) => {
      const elements =
        root instanceof HTMLElement && root.matches("[data-reveal]")
          ? [root, ...root.querySelectorAll<HTMLElement>("[data-reveal]")]
          : root.querySelectorAll<HTMLElement>("[data-reveal]");
      elements.forEach((element) => {
        if (reducedMotion || !("IntersectionObserver" in window)) {
          element.classList.add("is-visible");
          return;
        }
        revealObserver?.observe(element);
      });
    };

    if ("IntersectionObserver" in window && !reducedMotion) {
      revealObserver = new IntersectionObserver(
        (entries) =>
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver?.unobserve(entry.target);
            }
          }),
        { threshold: 0.12, rootMargin: "0px 0px -36px 0px" },
      );
    }
    reveal(document);
    const mutationObserver = new MutationObserver((records) =>
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) reveal(node);
        });
      }),
    );
    mutationObserver.observe(document.querySelector(".landing-shell") ?? document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      lenis?.destroy();
      revealObserver?.disconnect();
      mutationObserver.disconnect();
    };
  }, []);
}

export function LandingPage() {
  useLandingMotion();
  const { data: auth } = useAuth();
  const authenticated = Boolean(auth?.user);
  const { data: profile } = useProfile(authenticated);
  const name = profile?.user.full_name || auth?.user?.name || "Your workspace";
  const avatar = profile?.user.profilePicUrl ?? undefined;
  const tenantSlug =
    profile?.tenant?.slug ||
    auth?.tenant?.slug ||
    (typeof window !== "undefined" ? localStorage.getItem("crm.tenant.slug") : null) ||
    "acme";
  const dashboardPath = getWorkspaceHomePath(tenantSlug);

  return (
    <main className="landing-shell">
      <SiteHeader
        authenticated={authenticated}
        name={name}
        avatar={avatar}
        dashboardPath={dashboardPath}
      />
      <HeroSection
        authenticated={authenticated}
        dashboardPath={dashboardPath}
      />
      <PlatformStrip />
      <DeferredSection
        load={loadLifecycle}
        placeholderHeight={700}
      />
      <DeferredSection
        load={loadWorkflow}
        placeholderHeight={700}
      />
      <DeferredSection
        load={loadModules}
        placeholderHeight={960}
      />
      <DeferredSection
        load={loadSecurity}
        placeholderHeight={300}
      />
      <DeferredSection
        load={loadClosing}
        componentProps={{ authenticated, dashboardPath }}
        placeholderHeight={390}
      />
      <DeferredSection
        load={loadFooter}
        placeholderHeight={100}
      />
    </main>
  );
}
