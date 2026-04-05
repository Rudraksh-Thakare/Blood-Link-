import Navbar from "./Navbar";
import { Link } from "react-router-dom";

export default function Layout({ children }) {
  return (
    <div className="d-flex flex-column min-vh-100" style={{ backgroundColor: "var(--accent)" }}>
      <Navbar />
      <main className="flex-grow-1">{children}</main>

      {/* ===== FOOTER — 3 Columns ===== */}
      <footer className="footer-dark-red">
        <div className="container py-5">
          <div className="row g-4">
            {/* Col 1: Brand */}
            <div className="col-md-4">
              <h5 className="fw-bold d-flex align-items-center gap-2 mb-3">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2C12 2 5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13z" fill="#F87171"/>
                </svg>
                BloodLink+
              </h5>
              <p style={{ color: "rgba(252,165,165,0.8)", fontSize: "0.9rem", lineHeight: 1.7 }}>
                Connecting verified blood donors with those in need. Every drop counts, every donor matters.
              </p>
              <div className="d-flex flex-wrap gap-2 mt-3">
                {["A+","A-","B+","B-","AB+","AB-","O+","O-"].map((bg) => (
                  <span key={bg} className="badge bg-light bg-opacity-10 text-white border border-light border-opacity-25"
                    style={{ fontSize: "0.7rem", padding: "5px 8px" }}>{bg}</span>
                ))}
              </div>
            </div>

            {/* Col 2: Quick Links */}
            <div className="col-md-4">
              <h6 className="fw-bold text-uppercase mb-3" style={{ fontSize: "0.85rem", letterSpacing: "0.05em", color: "#FCA5A5" }}>Quick Links</h6>
              <ul className="list-unstyled d-flex flex-column gap-2">
                {[
                  { to: "/", label: "Find Donors" },
                  { to: "/register", label: "Become a Donor" },
                  { to: "/request", label: "Request Blood" },
                  { to: "/admin-login", label: "Admin Panel" },
                ].map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} style={{ fontSize: "0.9rem" }}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 3: Emergency Contacts */}
            <div className="col-md-4">
              <h6 className="fw-bold text-uppercase mb-3" style={{ fontSize: "0.85rem", letterSpacing: "0.05em", color: "#FCA5A5" }}>Emergency Contacts</h6>
              <div className="d-flex flex-column gap-3">
                {[
                  { icon: "📞", title: "Blood Bank Helpline", detail: "1800-XXX-XXXX" },
                  { icon: "🚑", title: "Emergency", detail: "108 (Ambulance)" },
                  { icon: "📧", title: "Email Support", detail: "help@bloodlink.com" },
                ].map((item) => (
                  <div className="d-flex align-items-start gap-2" key={item.title}>
                    <span style={{ fontSize: "1.1rem" }}>{item.icon}</span>
                    <div>
                      <div className="fw-semibold" style={{ fontSize: "0.9rem" }}>{item.title}</div>
                      <div style={{ fontSize: "0.8rem", color: "rgba(252,165,165,0.7)" }}>{item.detail}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}>
          <div className="container py-3 d-flex flex-column flex-sm-row justify-content-between align-items-center">
            <small style={{ color: "rgba(252,165,165,0.6)" }}>© {new Date().getFullYear()} BloodLink+. All rights reserved.</small>
            <small style={{ color: "rgba(252,165,165,0.6)" }}>Made with ❤️ to save lives</small>
          </div>
        </div>
      </footer>
    </div>
  );
}
