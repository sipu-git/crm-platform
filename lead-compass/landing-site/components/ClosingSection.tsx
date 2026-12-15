import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

export function ClosingSection({
  authenticated,
  dashboardPath,
}: {
  authenticated: boolean;
  dashboardPath: string;
}) {
  return (
    <section className="closing-section section-pad">
      <div
        className="closing-card"
        data-reveal
      >
        <div className="closing-orb orb-left" />
        <div className="closing-orb orb-right" />
        <div className="closing-content">
          <span className="closing-kicker">
            <Sparkles size={14} /> YOUR NEXT CUSTOMER MOMENT STARTS HERE
          </span>
          <h2>
            Make every relationship
            <br />
            count for <span>more.</span>
          </h2>
          <p>Bring your customer journey into focus with Clearview CRM.</p>
          <div className="closing-actions">
            <Link
              className="button button-white button-large"
              to={authenticated ? dashboardPath : "/create-account/1"}
            >
              {authenticated ? "Open your dashboard" : "Get started today"}
              <ArrowRight size={16} />
            </Link>
            <Link
              className="closing-login"
              to={authenticated ? dashboardPath : "/login"}
            >
              {authenticated ? "Return to your workspace" : "Already have an account? Log in"}
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
        <div className="closing-decoration">
          <div className="closing-ring ring-1" />
          <div className="closing-ring ring-2" />
          <div className="closing-ring ring-3" />
          <span className="closing-star star-a">✳</span>
          <span className="closing-star star-b">✦</span>
        </div>
      </div>
    </section>
  );
}
