import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  CirclePlay,
  Eye,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";

export function HeroSection({
  authenticated,
  dashboardPath,
}: {
  authenticated: boolean;
  dashboardPath: string;
}) {
  return (
    <section
      className="hero-section"
      id="top"
    >
      <div className="hero-glow hero-glow-one" />
      <div className="hero-glow hero-glow-two" />
      <div
        className="hero-copy"
        data-reveal
      >
        <div className="eyebrow">
          <span className="eyebrow-spark">
            <Sparkles size={13} />
          </span>{" "}
          THE CUSTOMER JOURNEY, IN ONE PLACE
        </div>
        <h1>
          Good relationships
          <br />
          make <span className="gradient-text">great business.</span>
        </h1>
        <p className="hero-subtitle">
          Clearview CRM brings your leads, customers, conversations, and revenue into one clear
          view—so your team always knows what comes next.
        </p>
        <div className="hero-actions">
          <Link
            className="button button-primary button-large"
            to={authenticated ? dashboardPath : "/create-account/1"}
          >
            {authenticated ? "Go to your workspace" : "Start with Clearview CRM"}
            <ArrowRight size={17} />
          </Link>
          <a
            className="button button-outline button-large"
            href="#workflow"
          >
            <CirclePlay size={17} /> Explore the platform
          </a>
        </div>
        <div className="hero-proof">
          <div className="avatar-stack">
            <span>J</span>
            <span>A</span>
            <span>M</span>
            <span>+</span>
          </div>
          <p>
            One connected workspace
            <br />
            <strong>for every customer moment</strong>
          </p>
        </div>
        <a
          href="#platform"
          className="scroll-cue"
        >
          Scroll to explore <ArrowDown size={14} />
        </a>
      </div>
      <div
        className="hero-visual"
        data-reveal
      >
        <div className="visual-orbit orbit-one" />
        <div className="visual-orbit orbit-two" />
        <div className="dashboard-window">
          <div className="window-top">
            <div className="window-dots">
              <i />
              <i />
              <i />
            </div>
            <div className="window-address">
              <span className="address-lock">⌑</span> Clearview CRM / acme / home
            </div>
            <div className="window-avatar">AM</div>
          </div>
          <div className="mock-layout">
            <aside className="mock-sidebar">
              <div className="mock-logo">
                <span className="brand-mark">
                  <Eye size={13} />
                </span>
                <b>Clearview CRM</b>
              </div>
              <span className="mock-nav-label">WORKSPACE</span>
              <div className="mock-nav active">
                <span>⌂</span> Overview
              </div>
              <div className="mock-nav">
                <span>◉</span> Leads <em>12</em>
              </div>
              <div className="mock-nav">
                <span>◈</span> Contacts
              </div>
              <div className="mock-nav">
                <span>▤</span> Deals
              </div>
              <div className="mock-nav">
                <span>▦</span> Calendar
              </div>
              <div className="mock-nav">
                <span>▧</span> Invoices
              </div>
              <div className="mock-nav-label mock-spaced">YOUR TEAM</div>
              <div className="mock-team">
                <span className="team-dot team-one">J</span> Jamie Rivera
              </div>
              <div className="mock-team">
                <span className="team-dot team-two">A</span> Alex Morgan
              </div>
              <div className="mock-side-bottom">◎ &nbsp; Workspace settings</div>
            </aside>
            <div className="mock-content">
              <div className="mock-welcome">
                <div>
                  <span>MONDAY, OCTOBER 21</span>
                  <h3>
                    Good morning, Jamie <span>✦</span>
                  </h3>
                  <p>Here’s what’s happening across your workspace.</p>
                </div>
                <button>＋ &nbsp; New record</button>
              </div>
              <div className="mock-kpis">
                <div className="mock-kpi">
                  <span>OPEN LEADS</span>
                  <strong>248</strong>
                  <small className="positive">
                    ↗ 12.8% <i>vs last month</i>
                  </small>
                  <div className="sparkline spark-a" />
                </div>
                <div className="mock-kpi">
                  <span>PIPELINE VALUE</span>
                  <strong>$184.6k</strong>
                  <small className="positive">
                    ↗ 8.2% <i>vs last month</i>
                  </small>
                  <div className="sparkline spark-b" />
                </div>
                <div className="mock-kpi">
                  <span>WON THIS MONTH</span>
                  <strong>$32,400</strong>
                  <small className="positive">
                    ↗ 16.4% <i>vs last month</i>
                  </small>
                  <div className="sparkline spark-c" />
                </div>
              </div>
              <div className="mock-lower">
                <div className="mock-chart">
                  <div className="mock-card-heading">
                    <strong>Revenue overview</strong>
                    <span>This year⌄</span>
                  </div>
                  <div className="chart-value">
                    $128,450 <small>↗ 14.2%</small>
                  </div>
                  <div className="chart-area">
                    <div className="chart-lines">
                      <i />
                      <i />
                      <i />
                      <i />
                    </div>
                    <svg
                      viewBox="0 0 360 100"
                      preserveAspectRatio="none"
                      aria-label="Revenue rising through the year"
                    >
                      <defs>
                        <linearGradient
                          id="areaFill"
                          x1="0"
                          x2="0"
                          y1="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#8b74ff"
                            stopOpacity=".26"
                          />
                          <stop
                            offset="100%"
                            stopColor="#8b74ff"
                            stopOpacity="0"
                          />
                        </linearGradient>
                      </defs>
                      <path
                        d="M0 79 C24 72 27 65 48 70 S76 54 96 62 S124 39 145 49 S176 38 193 46 S220 23 242 33 S269 43 286 29 S320 20 337 22 S350 12 360 8 L360 100 L0 100Z"
                        fill="url(#areaFill)"
                      />
                      <path
                        d="M0 79 C24 72 27 65 48 70 S76 54 96 62 S124 39 145 49 S176 38 193 46 S220 23 242 33 S269 43 286 29 S320 20 337 22 S350 12 360 8"
                        fill="none"
                        stroke="#8065ed"
                        strokeWidth="2.5"
                      />
                    </svg>
                  </div>
                  <div className="chart-months">
                    <span>May</span>
                    <span>Jun</span>
                    <span>Jul</span>
                    <span>Aug</span>
                    <span>Sep</span>
                    <span>Oct</span>
                  </div>
                </div>
                <div className="mock-activity">
                  <div className="mock-card-heading">
                    <strong>Recent activity</strong>
                    <span>
                      View all <ArrowUpRight size={10} />
                    </span>
                  </div>
                  <div className="mock-activity-row">
                    <span className="activity-avatar av-peach">AR</span>
                    <div>
                      <b>New lead assigned</b>
                      <small>Alex Rivera · 8m</small>
                    </div>
                  </div>
                  <div className="mock-activity-row">
                    <span className="activity-avatar av-mint">JM</span>
                    <div>
                      <b>Deal moved to proposal</b>
                      <small>Jamie Morgan · 24m</small>
                    </div>
                  </div>
                  <div className="mock-activity-row">
                    <span className="activity-avatar av-green">LC</span>
                    <div>
                      <b>Invoice marked as paid</b>
                      <small>Logan Chen · 1h</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="floating-note note-top">
          <span className="note-icon note-green">
            <Check size={15} />
          </span>
          <span>
            <b>Deal closed</b>
            <small>Northstar · $8,400</small>
          </span>
          <span className="note-time">now</span>
        </div>
        <div className="floating-note note-bottom">
          <span className="note-icon note-purple">
            <Sparkles size={14} />
          </span>
          <span>
            <b>Follow-up ready</b>
            <small>3 conversations to revisit</small>
          </span>
          <span className="note-chevron">↗</span>
        </div>
      </div>
      <div className="hero-bottom-note">
        <span>BUILT FOR THE WHOLE CUSTOMER JOURNEY</span>
        <div className="hero-bottom-line" />
      </div>
    </section>
  );
}
