import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";

export default function Navbar() {
  const location = useLocation();
  const { currentUser, userRole } = useAuth();
  const isActive = (path) => location.pathname === path;

  const handleLogout = async () => {
    try { await signOut(auth); } catch (e) { console.error(e); }
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark-red shadow-sm sticky-top">
      <div className="container">
        <Link className="navbar-brand fw-bold d-flex align-items-center gap-2" to="/" style={{ fontSize: "1.3rem" }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path d="M12 2C12 2 5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13z" fill="url(#dropGrad)" />
            <defs><linearGradient id="dropGrad" x1="12" y1="2" x2="12" y2="22" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F87171"/><stop offset="100%" stopColor="#DC2626"/>
            </linearGradient></defs>
          </svg>
          BloodLink<span style={{ color: "#FCA5A5" }}>+</span>
        </Link>

        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav"
          aria-controls="mainNav" aria-expanded="false" aria-label="Toggle navigation">
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="mainNav">
          <ul className="navbar-nav ms-auto align-items-center gap-1">
            <li className="nav-item">
              <Link to="/" className={`nav-link px-3 ${isActive("/") ? "active" : ""}`}>Home</Link>
            </li>

            {!(currentUser && userRole === "admin") && (
              <li className="nav-item">
                <Link to="/request" className={`nav-link px-3 ${isActive("/request") ? "active" : ""}`}>Request Blood</Link>
              </li>
            )}

            {/* Donor links */}
            {currentUser && userRole === "donor" ? (
              <>
                <li className="nav-item">
                  <Link to="/donor-profile" className={`nav-link px-3 ${isActive("/donor-profile") ? "active" : ""}`}>My Profile</Link>
                </li>
                <li className="nav-item ms-1">
                  <button onClick={handleLogout} className="btn btn-outline-light btn-sm rounded-pill">Logout</button>
                </li>
              </>
            ) : currentUser && userRole === "admin" ? (
              <>
                <li className="nav-item">
                  <Link to="/admin" className={`nav-link px-3 ${isActive("/admin") ? "active" : ""}`}>Admin</Link>
                </li>
                <li className="nav-item ms-1">
                  <button onClick={handleLogout} className="btn btn-outline-light btn-sm rounded-pill">Logout</button>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <Link to="/register" className={`nav-link px-3 ${isActive("/register") ? "active" : ""}`}>Donor Portal</Link>
                </li>
                <li className="nav-item">
                  <Link to="/admin-login" className={`nav-link px-3 ${isActive("/admin-login") ? "active" : ""}`}>Admin</Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
