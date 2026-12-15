import { Eye } from "lucide-react";
import { Link } from "react-router-dom";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <a
        className="brand footer-brand"
        href="#top"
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
      <span>One connected view of your customer journey.</span>
      <div>
        <a href="#platform">Platform</a>
        <Link to="/privacy-policy">Privacy</Link>
        <Link to="/terms">Terms</Link>
        <span>© {new Date().getFullYear()} Clearview CRM</span>
      </div>
    </footer>
  );
}
