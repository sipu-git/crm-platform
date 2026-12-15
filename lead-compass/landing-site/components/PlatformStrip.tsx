import { Check } from "lucide-react";
import { trustNotes } from "../data/product";

export function PlatformStrip() {
  return (
    <section
      className="platform-strip"
      id="platform"
    >
      <div className="section-kicker">ONE VIEW. EVERY CUSTOMER MOMENT.</div>
      <div className="trust-row">
        {trustNotes.map((note, index) => (
          <div
            className="trust-item"
            key={note}
          >
            <span className={`trust-check trust-${index}`}>
              <Check size={14} />
            </span>
            {note}
          </div>
        ))}
      </div>
    </section>
  );
}
