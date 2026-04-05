import { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function BloodRequest() {
  const [form, setForm] = useState({ patientName: "", bloodGroup: "", city: "", contact: "", urgency: "Normal" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault(); setError("");
    if (!form.patientName || !form.bloodGroup || !form.city || !form.contact) { setError("Please fill in all fields."); return; }
    setLoading(true);
    try {
      await addDoc(collection(db, "requests"), {
        patientName: form.patientName.trim(), bloodGroup: form.bloodGroup,
        city: form.city.trim().toLowerCase(), contact: form.contact.trim(),
        urgency: form.urgency, createdAt: serverTimestamp(),
      });
      setSuccess(true);
      setForm({ patientName: "", bloodGroup: "", city: "", contact: "", urgency: "Normal" });
    } catch (err) { console.error(err); setError("Failed to submit. Try again."); }
    setLoading(false);
  };

  if (success) {
    return (
      <div className="d-flex align-items-center justify-content-center min-vh-100 p-4">
        <div className="card shadow text-center p-5 animate-scale" style={{ maxWidth: 420 }}>
          <div className="d-flex justify-content-center mb-4">
            <svg className="check-svg" viewBox="0 0 52 52">
              <circle className="check-circle" cx="26" cy="26" r="25" />
              <path className="check-path" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
            </svg>
          </div>
          <h4 className="fw-bold">Request Submitted!</h4>
          <p className="text-muted">We'll try to connect you with a matching donor soon.</p>
          <button onClick={() => setSuccess(false)} className="btn btn-danger mt-2">Submit Another Request</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* ===== Bootstrap alert-danger banner ===== */}
      <div className="alert alert-danger text-center rounded-0 mb-0 py-3 fw-semibold animate-down" role="alert">
        🚨 Need Blood Urgently? We're here to help 🚨
      </div>

      <div className="container py-5" style={{ maxWidth: 600 }}>
        <div className="text-center mb-4 animate-up">
          <h3 className="fw-bold">Request <span className="text-danger">Blood</span></h3>
          <p className="text-muted">Fill in the details and we'll find a donor for you.</p>
        </div>

        {/* Centered Bootstrap card */}
        <div className="card shadow p-4 p-md-5 animate-up" style={{ animationDelay: "0.1s" }}>
          <form onSubmit={handleSubmit} id="request-form">
            {error && <div className="alert alert-danger py-2 animate-down" style={{ fontSize: "0.85rem" }}>⚠️ {error}</div>}

            <div className="mb-3">
              <label className="form-label">Patient Name</label>
              <input className="form-control" name="patientName" value={form.patientName} onChange={handleChange} placeholder="Enter patient's full name" id="request-patient-name" />
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label">Blood Group Needed</label>
                <select className="form-select" name="bloodGroup" value={form.bloodGroup} onChange={handleChange} id="request-blood-group">
                  <option value="">Select</option>
                  {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label">City</label>
                <input className="form-control" name="city" value={form.city} onChange={handleChange} placeholder="Hospital city" id="request-city" />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label">Contact Number</label>
              <input className="form-control" type="tel" name="contact" value={form.contact} onChange={handleChange} placeholder="10-digit phone number" id="request-contact" />
            </div>

            {/* Urgency — Bootstrap btn-group */}
            <div className="mb-4">
              <label className="form-label">Urgency Level</label>
              <div className="btn-group w-100" role="group">
                <button type="button"
                  className={`btn btn-urgency ${form.urgency === "Normal" ? "btn-warning text-white" : "btn-outline-warning"}`}
                  onClick={() => setForm({ ...form, urgency: "Normal" })}>
                  🟠 Normal
                </button>
                <button type="button"
                  className={`btn btn-urgency ${form.urgency === "Emergency" ? "btn-danger" : "btn-outline-danger"}`}
                  onClick={() => setForm({ ...form, urgency: "Emergency" })}>
                  🔴 Emergency
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn btn-danger btn-lg w-100" id="request-submit">
              {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Submitting...</> : "🩸 Submit Blood Request"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
