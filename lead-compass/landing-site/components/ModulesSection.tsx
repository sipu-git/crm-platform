import { ArrowUpRight, Sparkles } from "lucide-react";
import { productModules } from "../data/product";

export function ModulesSection() {
  return (
    <section
      className="modules-section section-pad"
      id="modules"
    >
      <div
        className="modules-heading"
        data-reveal
      >
        <div>
          <span className="eyebrow eyebrow-soft">A COMPLETE CUSTOMER WORKSPACE</span>
          <h2>
            Everything your team needs.
            <br />
            <span className="gradient-text">Nothing out of context.</span>
          </h2>
        </div>
        <p>
          Purpose-built modules share the same customer records, giving every team a connected way
          to work.
        </p>
      </div>
      <div className="module-grid">
        {productModules.map((module, index) => {
          const Icon = module.icon;
          return (
            <article
              className="module-card"
              data-reveal
              key={module.name}
              style={{ transitionDelay: `${(index % 4) * 65}ms` }}
            >
              <span className={`module-icon tone-${module.tone}`}>
                <Icon size={19} />
              </span>
              <h3>{module.name}</h3>
              <p>{module.description}</p>
              <ArrowUpRight
                size={15}
                className="module-arrow"
              />
            </article>
          );
        })}
      </div>
      <div
        className="module-note"
        data-reveal
      >
        <span className="note-spark">
          <Sparkles size={15} />
        </span>
        <span>
          <b>Helpful intelligence, built into the flow.</b> Summarize customer conversations and
          draft thoughtful replies with the AI assistant.
        </span>
        <span className="module-note-tag">AI ASSIST</span>
      </div>
    </section>
  );
}
