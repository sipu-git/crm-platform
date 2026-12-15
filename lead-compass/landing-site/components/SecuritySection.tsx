import { Check, ShieldCheck } from "lucide-react";
import { privacyNote } from "../data/product";

export function SecuritySection() {
  const Icon = privacyNote.icon;
  return (
    <section className="security-section section-pad">
      <div
        className="security-card"
        data-reveal
      >
        <div className="security-icon">
          <Icon size={23} />
        </div>
        <div>
          <span className="eyebrow eyebrow-soft">BUILT FOR SHARED OWNERSHIP</span>
          <h2>{privacyNote.title}</h2>
          <p>{privacyNote.text}</p>
        </div>
        <div className="security-points">
          <span>
            <Check size={13} /> Workspace roles
          </span>
          <span>
            <Check size={13} /> Change history
          </span>
          <span>
            <Check size={13} /> Team notifications
          </span>
        </div>
        <ShieldCheck
          className="security-watermark"
          size={112}
        />
      </div>
    </section>
  );
}
