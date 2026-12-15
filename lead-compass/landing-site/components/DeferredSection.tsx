import { useEffect, useRef, useState, type ComponentType } from "react";

type DeferredSectionProps = {
  load: () => Promise<{ default: ComponentType<any> }>;
  componentProps?: Record<string, unknown>;
  placeholderHeight: number;
};

export function DeferredSection({ load, componentProps, placeholderHeight }: DeferredSectionProps) {
  const container = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [Section, setSection] = useState<ComponentType<any> | null>(null);

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    if (!("IntersectionObserver" in window)) {
      setNearViewport(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!nearViewport) return;
    let active = true;
    void load().then((module) => {
      if (active) setSection(() => module.default);
    });
    return () => {
      active = false;
    };
  }, [load, nearViewport]);

  return (
    <div
      ref={container}
      style={{ minHeight: Section ? undefined : placeholderHeight }}
    >
      {Section ? <Section {...componentProps} /> : null}
    </div>
  );
}
