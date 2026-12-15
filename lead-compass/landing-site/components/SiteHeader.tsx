import { useState } from "react";
import { ArrowRight, ArrowUpRight, Eye, Menu, X } from "lucide-react";
import { Link } from "react-router-dom";

type Props = { authenticated: boolean; name: string; avatar?: string; dashboardPath: string };

function Brand() {
  return (
    <a
      className="brand"
      href="#top"
      aria-label="Clearview CRM home"
    >
      <span className="brand-mark">
        <Eye
          size={17}
          strokeWidth={2.5}
        />
      </span>
      <span>
        Clearview <span className="brand-accent">CRM</span>
      </span>
    </a>
  );
}

export function SiteHeader({ authenticated, name, avatar, dashboardPath }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="site-header">
      <Brand />
      <nav
        className={`site-nav ${menuOpen ? "nav-open" : ""}`}
        aria-label="Main navigation"
      >
        <a
          href="#platform"
          onClick={() => setMenuOpen(false)}
        >
          Platform
        </a>
        <a
          href="#workflow"
          onClick={() => setMenuOpen(false)}
        >
          How it works
        </a>
        <a
          href="#modules"
          onClick={() => setMenuOpen(false)}
        >
          Modules
        </a>
        <a
          href="#teams"
          onClick={() => setMenuOpen(false)}
        >
          For your team
        </a>
        <Link
          className="mobile-nav-cta"
          to={authenticated ? dashboardPath : "/create-account/1"}
          onClick={() => setMenuOpen(false)}
        >
          {authenticated ? "Open workspace" : "Get started"}
          <ArrowRight size={15} />
        </Link>
      </nav>
      <div className="header-actions">
        {authenticated ? (
          <>
            <div
              className="profile-summary"
              title={name}
            >
              {avatar ? (
                <img
                  src={avatar}
                  alt=""
                />
              ) : (
                <span>
                  {name
                    .split(" ")
                    .map((part) => part[0])
                    .slice(0, 2)
                    .join("")
                    .toUpperCase()}
                </span>
              )}
              <strong>{name}</strong>
            </div>
            <Link
              className="button button-primary header-dashboard"
              to={dashboardPath}
            >
              Dashboard <ArrowUpRight size={15} />
            </Link>
          </>
        ) : (
          <>
            <Link
              className="button button-quiet header-login"
              to="/login"
            >
              Log in <ArrowUpRight size={15} />
            </Link>
            <Link
              className="button button-primary header-start"
              to="/create-account/1"
            >
              Get started <ArrowRight size={15} />
            </Link>
          </>
        )}
        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  );
}
