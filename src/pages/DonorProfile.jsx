import { useState, useEffect } from "react";
import { collection, query, where, getDocs, doc, updateDoc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { auth, db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function DonorProfile() {
  const { currentUser } = useAuth();
  const [donor, setDonor] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDonor = async () => {
      if (!currentUser) return;
      try {
        const q = query(collection(db, "donors"), where("email", "==", currentUser.email));
        const snap = await getDocs(q);
        if (!snap.empty) setDonor({ id: snap.docs[0].id, ...snap.docs[0].data() });
      } catch (e) { console.error(e); }
      setLoading(false);
    };
    fetchDonor();
  }, [currentUser]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/donor-login", { replace: true });
  };

  const handleDonationRequest = async () => {
    try {
      await updateDoc(doc(db, "donors", donor.id), { status: "donation_pending" });
      setDonor({ ...donor, status: "donation_pending" });
    } catch (e) { console.error(e); }
  };

  if (loading) {
    return (
      <div className="d-flex align-items-center justify-content-center min-vh-100">
        <div className="spinner-border text-danger" style={{ width: "3rem", height: "3rem" }}></div>
      </div>
    );
  }

  if (!donor) {
    return (
      <div className="d-flex align-items-center justify-content-center min-vh-100 p-4">
        <div className="card shadow text-center p-5" style={{ maxWidth: 440 }}>
          <div style={{ fontSize: "3rem" }} className="mb-3">😕</div>
          <h5 className="fw-bold">Profile Not Found</h5>
          <p className="text-muted">No donor record found for your account.</p>
          <button onClick={handleLogout} className="btn btn-danger">Logout</button>
        </div>
      </div>
    );
  }

  const statusBadge = () => {
    if (donor.status === "verified") return <span className="badge bg-success fs-6 px-3 py-2">✅ Verified</span>;
    if (donor.status === "pending") return <span className="badge bg-warning text-dark fs-6 px-3 py-2">⏳ Pending Verification</span>;
    return <span className="badge bg-danger fs-6 px-3 py-2">❌ Removed</span>;
  };

  return (
    <div className="container py-5" style={{ maxWidth: 700 }}>
      <div className="text-center mb-4 animate-down">
        <h3 className="fw-bold">My Donor Profile</h3>
        <p className="text-muted" style={{ fontSize: "0.9rem" }}>Manage your donor information</p>
      </div>

      <div className="card shadow animate-up" style={{ animationDelay: "0.1s" }}>
        {/* Header with blood group + status */}
        <div className="d-flex align-items-center justify-content-between p-4" style={{ background: "linear-gradient(135deg, var(--secondary), #991B1B)", borderRadius: "12px 12px 0 0" }}>
          <div className="d-flex align-items-center gap-3">
            <div className="d-flex align-items-center justify-content-center rounded-circle bg-white fw-bold"
              style={{ width: 60, height: 60, color: "var(--primary)", fontSize: "1.2rem" }}>
              {donor.bloodGroup}
            </div>
            <div className="text-white">
              <h5 className="fw-bold mb-0 text-capitalize">{donor.name}</h5>
              <small style={{ color: "rgba(252,165,165,0.8)" }}>{currentUser.email}</small>
            </div>
          </div>
          {statusBadge()}
        </div>

        {/* Info Grid */}
        <div className="card-body p-4">
          <div className="row g-3">
            {[
              { label: "Blood Group", value: donor.bloodGroup, icon: "🩸" },
              { label: "City", value: donor.city, icon: "📍" },
              { label: "Phone", value: donor.phone, icon: "📞" },
              { label: "Age", value: donor.age, icon: "🎂" },
              { label: "Gender", value: donor.gender, icon: "👤" },
              { label: "Last Donation", value: donor.lastDonationDate || "Never", icon: "💉" },
            ].map((item) => (
              <div className="col-md-6" key={item.label}>
                <div className="d-flex align-items-center gap-3 p-3 rounded-3" style={{ backgroundColor: "var(--accent)" }}>
                  <span style={{ fontSize: "1.4rem" }}>{item.icon}</span>
                  <div>
                    <small className="text-muted fw-semibold text-uppercase" style={{ fontSize: "0.7rem", letterSpacing: "0.04em" }}>{item.label}</small>
                    <div className="fw-semibold text-capitalize" style={{ fontSize: "0.95rem" }}>{item.value}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Cooldown Section */}
          {donor.lastDonationDate && (() => {
            const diff = Math.floor((Date.now() - new Date(donor.lastDonationDate).getTime()) / 86400000);
            const remaining = Math.max(0, 56 - diff);
            const progress = Math.min(100, (diff / 56) * 100);
            return (
              <div className="mt-4 p-3 rounded-3" style={{ backgroundColor: remaining > 0 ? "#FEF3C7" : "#D1FAE5", border: `1px solid ${remaining > 0 ? "#F59E0B" : "#10B981"}` }}>
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="fw-semibold" style={{ fontSize: "0.85rem" }}>
                    {remaining > 0 ? `⏳ Cooldown: ${remaining} days remaining` : "✅ Cooldown complete — you can donate again!"}
                  </span>
                  <span className="badge" style={{ backgroundColor: remaining > 0 ? "#F59E0B" : "#10B981", color: "#fff" }}>
                    {diff} / 56 days
                  </span>
                </div>
                <div className="progress" style={{ height: 8 }}>
                  <div className="progress-bar" role="progressbar" style={{ width: `${progress}%`, backgroundColor: remaining > 0 ? "#F59E0B" : "#10B981" }}></div>
                </div>
              </div>
            );
          })()}

          {/* Status info box */}
          {donor.status === "pending" && (
            <div className="alert alert-warning mt-4 mb-0 d-flex align-items-center gap-2" style={{ fontSize: "0.85rem" }}>
              ⏳ Your profile is under review. Once verified by our admin, you'll appear in donor search results.
            </div>
          )}
          {donor.status === "verified" && (
            <div className="alert alert-success mt-4 mb-0 d-flex flex-column gap-3" style={{ fontSize: "0.85rem" }}>
              <div className="d-flex align-items-center gap-2">
                ✅ You are a verified donor! People in need can find and contact you.
              </div>
              {(!donor.lastDonationDate || Math.floor((Date.now() - new Date(donor.lastDonationDate).getTime()) / 86400000) >= 56) && (
                <div className="d-flex align-items-center justify-content-between p-3 rounded-2" style={{ backgroundColor: "rgba(255,255,255,0.6)" }}>
                  <div>
                    <strong>Did you donate blood recently?</strong>
                    <br/><span className="text-muted">Let us know so we can start your 56-day resting period.</span>
                  </div>
                  <button onClick={handleDonationRequest} className="btn btn-sm btn-danger fw-semibold px-3">🩸 I Donated Today</button>
                </div>
              )}
            </div>
          )}
          {donor.status === "donation_pending" && (
            <div className="alert alert-info mt-4 mb-0 d-flex align-items-center gap-2" style={{ fontSize: "0.85rem" }}>
              🕒 We received your donation request! Our admin will verify it shortly to start your resting period.
            </div>
          )}
          {donor.status === "removed" && (
            <div className="alert alert-danger mt-4 mb-0 d-flex align-items-center gap-2" style={{ fontSize: "0.85rem" }}>
              ❌ Your profile has been removed. Contact admin for more info.
            </div>
          )}
        </div>


      </div>
    </div>
  );
}
