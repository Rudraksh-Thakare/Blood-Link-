import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import { useAuth } from "../context/AuthContext";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPw, setShowPw] = useState(false);
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  if (currentUser) { navigate("/admin", { replace: true }); return null; }

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/admin", { replace: true });
    } catch (err) {
      if (err.code === "auth/too-many-requests") setError("Too many attempts.");
      else setError("Invalid email or password.");
    }
    setLoading(false);
  };

  return (
    <div className="d-flex align-items-center justify-content-center min-vh-100 p-4">
      <div style={{ maxWidth: 420, width: "100%" }}>
        <div className="text-center mb-4 animate-down">
          <div className="d-inline-flex align-items-center justify-content-center rounded-3 mb-3"
            style={{ width: 70, height: 70, background: "linear-gradient(135deg, var(--primary), var(--secondary))" }}>
            <span style={{ fontSize: "1.8rem" }}>🔐</span>
          </div>
          <h3 className="fw-bold">Admin Login</h3>
          <p className="text-muted" style={{ fontSize: "0.9rem" }}>Sign in to manage blood donors</p>
        </div>
        <div className="card shadow p-4 p-md-5 animate-up" style={{ animationDelay: "0.1s" }}>
          <form onSubmit={handleSubmit} id="admin-login-form">
            {error && <div className="alert alert-danger py-2" style={{ fontSize: "0.85rem" }}>⚠️ {error}</div>}
            <div className="mb-3">
              <label className="form-label">Email Address</label>
              <input className="form-control" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@bloodlink.com" id="admin-email" required />
            </div>
            <div className="mb-3 position-relative">
              <label className="form-label">Password</label>
              <input className="form-control" type={showPw ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" id="admin-password" required style={{ paddingRight: 44 }} />
              <button type="button" onClick={() => setShowPw(!showPw)} className="btn btn-sm position-absolute" style={{ right: 6, top: 34, border: "none", background: "none" }}>
                {showPw ? "🙈" : "👁️"}
              </button>
            </div>
            <button type="submit" disabled={loading} className="btn btn-danger btn-lg w-100" id="admin-login-submit">
              {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Signing in...</> : "🔓 Sign In"}
            </button>
          </form>
        </div>
        <p className="text-center text-muted mt-4" style={{ fontSize: "0.8rem" }}>Only authorized administrators can access this panel.</p>
      </div>
    </div>
  );
}
