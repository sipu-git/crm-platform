import { useEffect, useRef, useState, type ReactNode } from "react";

interface DeferredProfileSectionProps {
  children: ReactNode;
  fallback: ReactNode;
}

/** Keeps below-the-fold profile sections out of the initial render and bundle request. */
export function DeferredProfileSection({ children, fallback }: DeferredProfileSectionProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isNearViewport, setIsNearViewport] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || isNearViewport) return;

    if (!("IntersectionObserver" in window)) {
      setIsNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "240px 0px" },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [isNearViewport]);

  return <div ref={sectionRef}>{isNearViewport ? children : fallback}</div>;
}
