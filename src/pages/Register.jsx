import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";
import { useAuth } from "../context/AuthContext";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function Register() {
  const [tab, setTab] = useState("register"); // "register" | "login"
  const [form, setForm] = useState({ name: "", bloodGroup: "", city: "", phone: "", age: "", gender: "", email: "", password: "", confirmPassword: "" });
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [showPw, setShowPw] = useState(false);
  const navigate = useNavigate();
  const { currentUser, userRole } = useAuth();

  if (currentUser && userRole === "donor") { navigate("/donor-profile", { replace: true }); return null; }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleRegister = async (e) => {
    e.preventDefault(); setError("");
    if (!form.name || !form.bloodGroup || !form.city || !form.phone || !form.age || !form.gender || !form.email || !form.password) {
      setError("Please fill in all fields."); return;
    }
    if (form.phone.length < 10) { setError("Enter a valid 10-digit phone number."); return; }
    if (parseInt(form.age) < 18 || parseInt(form.age) > 65) { setError("Donors must be between 18 and 65 years old."); return; }
    if (form.password.length < 6) { setError("Password must be at least 6 characters."); return; }
    if (form.password !== form.confirmPassword) { setError("Passwords do not match."); return; }

    setLoading(true);
    try {
      await createUserWithEmailAndPassword(auth, form.email.trim(), form.password);
      await addDoc(collection(db, "donors"), {
        name: form.name.trim().toLowerCase(), bloodGroup: form.bloodGroup,
        city: form.city.trim().toLowerCase(), phone: form.phone.trim(),
        age: parseInt(form.age), gender: form.gender,
        email: form.email.trim().toLowerCase(),
        status: "pending", appointmentDate: null, registeredAt: serverTimestamp(),
      });
      await signOut(auth);
      setSuccess(true);
      setForm({ name: "", bloodGroup: "", city: "", phone: "", age: "", gender: "", email: "", password: "", confirmPassword: "" });
    } catch (err) {
      if (err.code === "auth/email-already-in-use") setError("This email is already registered. Switch to Login.");
      else if (err.code === "auth/weak-password") setError("Password must be at least 6 characters.");
      else if (err.code === "auth/invalid-email") setError("Please enter a valid email address.");
      else setError("Registration failed. Try again.");
    }
    setLoading(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault(); setError("");
    if (!loginForm.email || !loginForm.password) { setError("Please enter email and password."); return; }
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, loginForm.email.trim(), loginForm.password);
      navigate("/donor-profile", { replace: true });
    } catch (err) {
      if (err.code === "auth/too-many-requests") setError("Too many attempts. Try later.");
      else setError("Invalid email or password.");
    }
    setLoading(false);
  };

  if (success) {
    return (
      <div className="d-flex align-items-center justify-content-center min-vh-100 p-4">
        <div className="card shadow text-center p-5 animate-scale" style={{ maxWidth: 440 }}>
          <div className="d-flex justify-content-center mb-4">
            <svg className="check-svg" viewBox="0 0 52 52">
              <circle className="check-circle" cx="26" cy="26" r="25" />
              <path className="check-path" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
            </svg>
          </div>
          <h4 className="fw-bold">Registration Successful! 🎉</h4>
          <p className="text-muted">Your profile is pending verification by admin.</p>
          <span className="badge bg-warning text-dark mb-3" style={{ fontSize: "0.85rem", padding: "8px 16px" }}>⏳ Pending Verification</span>
          <div className="d-flex flex-column gap-2 mt-3">
            <button onClick={() => { setSuccess(false); setTab("login"); }} className="btn btn-danger">🔓 Login to Your Dashboard</button>
            <button onClick={() => setSuccess(false)} className="btn btn-outline-secondary btn-sm">Register Another Donor</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row g-0 shadow-lg rounded-4 overflow-hidden animate-up">
        {/* LEFT — Info */}
        <div className="col-lg-5 text-white p-4 p-md-5 d-flex flex-column justify-content-center"
          style={{ background: "linear-gradient(135deg, var(--secondary), #991B1B)" }}>
          <h3 className="fw-bold mb-4" style={{ lineHeight: 1.3 }}>
            {tab === "register" ? "Why Donate Blood?" : "Welcome Back!"}
          </h3>
          {tab === "register" ? (
            <div className="d-flex flex-column gap-4">
              {[
                { icon: "❤️", title: "Save Up to 3 Lives", desc: "A single donation can save up to three lives." },
                { icon: "🏥", title: "Always in Demand", desc: "Hospitals need blood every 2 seconds." },
                { icon: "💪", title: "Health Benefits", desc: "Reduces iron overload and lowers heart disease risk." },
              ].map((b) => (
                <div className="d-flex gap-3" key={b.title}>
                  <span style={{ fontSize: "1.4rem", flexShrink: 0 }}>{b.icon}</span>
                  <div>
                    <div className="fw-semibold" style={{ fontSize: "0.9rem" }}>{b.title}</div>
                    <div style={{ fontSize: "0.8rem", color: "rgba(252,165,165,0.7)", lineHeight: 1.5 }}>{b.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="d-flex flex-column gap-4">
              {[
                { icon: "📋", title: "Check Your Status", desc: "See if your profile has been verified by admin." },
                { icon: "📅", title: "View Appointments", desc: "Check your scheduled appointment dates." },
                { icon: "👤", title: "Your Profile", desc: "View your complete donor information." },
              ].map((b) => (
                <div className="d-flex gap-3" key={b.title}>
                  <span style={{ fontSize: "1.4rem", flexShrink: 0 }}>{b.icon}</span>
                  <div>
                    <div className="fw-semibold" style={{ fontSize: "0.9rem" }}>{b.title}</div>
                    <div style={{ fontSize: "0.8rem", color: "rgba(252,165,165,0.7)", lineHeight: 1.5 }}>{b.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
          <hr style={{ borderColor: "rgba(255,255,255,0.15)" }} className="my-4" />
          <p className="fst-italic mb-0" style={{ fontSize: "0.8rem", color: "rgba(252,165,165,0.5)" }}>
            "The blood you donate gives someone another chance at life."
          </p>
        </div>

        {/* RIGHT — Form with Tabs */}
        <div className="col-lg-7 bg-white p-4 p-md-5">
          {/* Tab Switcher */}
          <div className="d-flex rounded-3 overflow-hidden mb-4" style={{ border: "2px solid var(--primary)" }}>
            <button
              onClick={() => { setTab("register"); setError(""); }}
              className={`btn flex-fill rounded-0 fw-semibold py-2 ${tab === "register" ? "btn-danger" : "btn-outline-danger border-0"}`}
              style={{ fontSize: "0.9rem" }}>
              💉 Register
            </button>
            <button
              onClick={() => { setTab("login"); setError(""); }}
              className={`btn flex-fill rounded-0 fw-semibold py-2 ${tab === "login" ? "btn-danger" : "btn-outline-danger border-0"}`}
              style={{ fontSize: "0.9rem" }}>
              🔓 Login
            </button>
          </div>

          {error && <div className="alert alert-danger py-2 animate-down" style={{ fontSize: "0.85rem" }}>⚠️ {error}</div>}

          {/* ===== REGISTER FORM ===== */}
          {tab === "register" && (
            <form onSubmit={handleRegister} id="register-form">
              <p className="text-muted mb-3" style={{ fontSize: "0.85rem" }}>Create your account and join our verified donor network.</p>

              <div className="mb-3">
                <label className="form-label">Full Name</label>
                <input className="form-control" name="name" value={form.name} onChange={handleChange} placeholder="Enter your full name" />
              </div>

              <div className="mb-3">
                <label className="form-label">Email Address</label>
                <input className="form-control" type="email" name="email" value={form.email} onChange={handleChange} placeholder="donor@example.com" />
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label">Set Password</label>
                  <input className="form-control" type="password" name="password" value={form.password} onChange={handleChange} placeholder="Min 6 characters" />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Confirm Password</label>
                  <input className={`form-control ${form.confirmPassword && form.password !== form.confirmPassword ? "is-invalid" : form.confirmPassword && form.password === form.confirmPassword ? "is-valid" : ""}`} type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} placeholder="Re-enter password" />
                  {form.confirmPassword && form.password !== form.confirmPassword && <div className="invalid-feedback">Passwords don't match</div>}
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label">Blood Group</label>
                  <select className="form-select" name="bloodGroup" value={form.bloodGroup} onChange={handleChange}>
                    <option value="">Select</option>
                    {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label">City</label>
                  <input className="form-control" name="city" value={form.city} onChange={handleChange} placeholder="Your city" />
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label">Phone Number</label>
                  <input className="form-control" type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="10-digit number" />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Age</label>
                  <input className="form-control" type="number" name="age" value={form.age} onChange={handleChange} placeholder="18-65" min="18" max="65" />
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label">Gender</label>
                <div className="row g-2">
                  {[{ v: "Male", i: "👨" }, { v: "Female", i: "👩" }, { v: "Other", i: "🧑" }].map(g => (
                    <div className="col-4" key={g.v}>
                      <div className={`gender-option ${form.gender === g.v ? "selected" : ""}`}
                        onClick={() => setForm({ ...form, gender: g.v })}>{g.i} {g.v}</div>
                    </div>
                  ))}
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn btn-danger w-100 btn-lg">
                {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Creating Account...</> : "💉 Register as Donor"}
              </button>
            </form>
          )}

          {/* ===== LOGIN FORM ===== */}
          {tab === "login" && (
            <form onSubmit={handleLogin} id="donor-login-form">
              <p className="text-muted mb-4" style={{ fontSize: "0.85rem" }}>Sign in to view your donor profile and status.</p>

              <div className="mb-3">
                <label className="form-label">Email Address</label>
                <input className="form-control" type="email" value={loginForm.email} onChange={e => setLoginForm({ ...loginForm, email: e.target.value })} placeholder="donor@example.com" />
              </div>

              <div className="mb-3 position-relative">
                <label className="form-label">Password</label>
                <input className="form-control" type={showPw ? "text" : "password"} value={loginForm.password} onChange={e => setLoginForm({ ...loginForm, password: e.target.value })} placeholder="Enter your password" style={{ paddingRight: 44 }} />
                <button type="button" onClick={() => setShowPw(!showPw)} className="btn btn-sm position-absolute" style={{ right: 6, top: 34, border: "none", background: "none" }}>
                  {showPw ? "🙈" : "👁️"}
                </button>
              </div>

              <button type="submit" disabled={loading} className="btn btn-danger w-100 btn-lg">
                {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Signing in...</> : "🔓 Sign In"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
