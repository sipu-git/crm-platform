import { ArrowRight, Check, Sparkles } from "lucide-react";
import { lifecycle } from "../data/product";

export function LifecycleSection() {
  return (
    <section
      className="lifecycle-section section-pad"
      id="workflow"
    >
      <div
        className="section-intro"
        data-reveal
      >
        <span className="eyebrow eyebrow-soft">A JOURNEY THAT STAYS CONNECTED</span>
        <h2>
          From first hello
          <br />
          to <span className="gradient-text">long-term growth.</span>
        </h2>
        <p>
          Every handoff has context. Every next step has an owner. Your customer’s story stays
          connected from the first enquiry to the next opportunity.
        </p>
      </div>
      <div
        className="lifecycle-grid"
        data-reveal
      >
        {lifecycle.map((step, index) => {
          const Icon = step.icon;
          return (
            <article
              className={`lifecycle-card tone-${step.tone}`}
              key={step.number}
            >
              <div className="life-top">
                <span className="life-icon">
                  <Icon size={19} />
                </span>
                <span className="life-number">{step.number}</span>
              </div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
              {index < lifecycle.length - 1 && (
                <span className="life-connector">
                  <ArrowRight size={15} />
                </span>
              )}
            </article>
          );
        })}
      </div>
      <div
        className="lifecycle-foot"
        data-reveal
      >
        <span className="foot-spark">
          <Sparkles size={15} />
        </span>
        <p>Less time finding context. More time building the relationship.</p>
        <a href="#modules">
          <Check size={14} /> See what’s connected <ArrowRight size={14} />
        </a>
      </div>
    </section>
  );
}
