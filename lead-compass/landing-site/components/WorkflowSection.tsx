import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { workflowRows } from "../data/product";

export function WorkflowSection() {
  return (
    <section
      className="workflow-section section-pad"
      id="teams"
    >
      <div className="workflow-wrap">
        <div
          className="workflow-copy"
          data-reveal
        >
          <span className="eyebrow eyebrow-soft">A SHARED OPERATING RHYTHM</span>
          <h2>
            Your team sees
            <br />
            <span className="gradient-text">what matters next.</span>
          </h2>
          <p>
            Priorities, pipeline movement, and customer activity come together in dashboards shaped
            around each role—so the next action feels obvious.
          </p>
          <ul>
            <li>
              <span>
                <Check size={13} />
              </span>
              Role-based dashboards for each workspace
            </li>
            <li>
              <span>
                <Check size={13} />
              </span>
              Clear owners and follow-up activity
            </li>
            <li>
              <span>
                <Check size={13} />
              </span>
              Connected conversations and customer records
            </li>
            <li>
              <span>
                <Check size={13} />
              </span>
              Shared visibility with access controls
            </li>
          </ul>
          <a
            href="#modules"
            className="text-link"
          >
            Explore the platform <ArrowRight size={15} />
          </a>
        </div>
        <div
          className="workflow-card"
          data-reveal
        >
          <div className="workflow-card-head">
            <div>
              <span className="mini-label">WORKSPACE PULSE</span>
              <h3>Work in motion</h3>
            </div>
            <span className="live-badge">
              <i /> Live overview
            </span>
          </div>
          <div className="workflow-stats">
            <div>
              <span>Active opportunities</span>
              <b>36</b>
            </div>
            <div>
              <span>Tasks due today</span>
              <b>08</b>
            </div>
            <div>
              <span>Revenue this month</span>
              <b>$32.4k</b>
            </div>
          </div>
          <div className="workflow-list">
            {workflowRows.map((row) => {
              const Icon = row.icon;
              return (
                <div
                  className="workflow-row"
                  key={row.title}
                >
                  <span className={`workflow-icon tone-${row.tone}`}>
                    <Icon size={15} />
                  </span>
                  <span className="workflow-detail">
                    <b>{row.title}</b>
                    <small>{row.detail}</small>
                  </span>
                  <span className={`workflow-state state-${row.tone}`}>{row.state}</span>
                </div>
              );
            })}
          </div>
          <div className="workflow-card-foot">
            <span>
              <span className="online-dot" /> Team activity updates as work moves
            </span>
            <ArrowUpRight size={15} />
          </div>
          <div className="workflow-decoration decoration-a" />
          <div className="workflow-decoration decoration-b" />
        </div>
      </div>
    </section>
  );
}
