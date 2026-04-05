import { useState, useEffect } from "react";
import { collection, getDocs, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "../firebase";

export default function AdminDashboard() {
  const [donors, setDonors] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [aptId, setAptId] = useState(null);
  const [aptDate, setAptDate] = useState("");
  const [filter, setFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("donors"); // "donors" | "requests"
  const [reqFilter, setReqFilter] = useState("all");

  const fetchAll = async () => {
    setLoading(true);
    try {
      const dSnap = await getDocs(collection(db, "donors"));
      const d = dSnap.docs.map(x => ({ id: x.id, ...x.data() }));
      d.sort((a, b) => (b.registeredAt?.seconds || 0) - (a.registeredAt?.seconds || 0));
      setDonors(d);

      const rSnap = await getDocs(collection(db, "requests"));
      const r = rSnap.docs.map(x => ({ id: x.id, ...x.data() }));
      r.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setRequests(r);
    } catch (e) { console.error(e); }
    setLoading(false);
  };
  useEffect(() => { fetchAll(); }, []);

  // Donor actions
  const updateDonor = async (id, status) => {
    await updateDoc(doc(db, "donors", id), { status });
    setDonors(p => p.map(d => d.id === id ? { ...d, status } : d));
  };
  const schedule = async (id) => {
    if (!aptDate) return;
    await updateDoc(doc(db, "donors", id), { appointmentDate: aptDate });
    setDonors(p => p.map(d => d.id === id ? { ...d, appointmentDate: aptDate } : d));
    setAptId(null); setAptDate("");
  };
  const markDonated = async (id) => {
    const today = new Date().toISOString().split("T")[0];
    await updateDoc(doc(db, "donors", id), { lastDonationDate: today });
    setDonors(p => p.map(d => d.id === id ? { ...d, lastDonationDate: today } : d));
  };
  const getCooldown = (lastDate) => {
    if (!lastDate) return null;
    const diff = Math.floor((Date.now() - new Date(lastDate).getTime()) / 86400000);
    return diff < 56 ? 56 - diff : null;
  };

  // Request actions
  const updateRequest = async (id, status) => {
    await updateDoc(doc(db, "requests", id), { status });
    setRequests(p => p.map(r => r.id === id ? { ...r, status } : r));
  };
  const deleteRequest = async (id) => {
    await deleteDoc(doc(db, "requests", id));
    setRequests(p => p.filter(r => r.id !== id));
  };

  const dc = {
    total: donors.length,
    pending: donors.filter(d => d.status === "pending").length,
    donationPending: donors.filter(d => d.status === "donation_pending").length,
    verified: donors.filter(d => d.status === "verified").length,
    removed: donors.filter(d => d.status === "removed").length,
  };
  const rc = {
    total: requests.length,
    pending: requests.filter(r => !r.status || r.status === "pending").length,
    inprogress: requests.filter(r => r.status === "in-progress").length,
    fulfilled: requests.filter(r => r.status === "fulfilled").length,
  };

  const donorList = filter === "all" ? donors : donors.filter(d => d.status === filter);
  const reqList = reqFilter === "all" ? requests : requests.filter(r => {
    if (reqFilter === "pending") return !r.status || r.status === "pending";
    return r.status === reqFilter;
  });

  const donorBadge = (s) => {
    if (s === "verified") return <span className="badge bg-success">Verified ✅</span>;
    if (s === "pending") return <span className="badge bg-warning text-dark">Pending ⏳</span>;
    if (s === "donation_pending") return <span className="badge bg-info text-dark">Donation Pending 🕒</span>;
    return <span className="badge bg-danger">Removed ❌</span>;
  };
  const reqBadge = (s) => {
    if (s === "fulfilled") return <span className="badge bg-success">Fulfilled ✅</span>;
    if (s === "in-progress") return <span className="badge bg-info text-dark">In Progress 🔄</span>;
    return <span className="badge bg-warning text-dark">Pending ⏳</span>;
  };
  const urgencyBadge = (u) => u === "Emergency"
    ? <span className="badge bg-danger">🔴 Emergency</span>
    : <span className="badge bg-warning text-dark">🟠 Normal</span>;

  return (
    <div className="container py-4">
      <div className="mb-4 animate-down">
        <h3 className="fw-bold">Admin Dashboard</h3>
        <p className="text-muted mb-0" style={{ fontSize: "0.85rem" }}>Manage donors and blood requests</p>
      </div>

      {/* Stats Row */}
      <div className="row g-3 mb-4">
        {[
          { label: "Total Donors", count: dc.total, icon: "👥", color: "#3B82F6" },
          { label: "Verified", count: dc.verified, icon: "✅", color: "#10B981" },
          { label: "Blood Requests", count: rc.total, icon: "🩸", color: "#EF4444" },
          { label: "Pending Requests", count: rc.pending, icon: "⏳", color: "#F59E0B" },
        ].map((s, i) => (
          <div className="col-6 col-md-3 animate-up" key={s.label} style={{ animationDelay: `${i * 0.07}s` }}>
            <div className="card shadow-sm card-no-hover h-100" style={{ borderLeft: `4px solid ${s.color}` }}>
              <div className="card-body">
                <div className="d-flex align-items-center gap-2 mb-2">
                  <span style={{ fontSize: "1.4rem" }}>{s.icon}</span>
                  <small className="text-muted fw-semibold">{s.label}</small>
                </div>
                <div className="fw-bold" style={{ fontSize: "1.8rem" }}>{s.count}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tab Switcher */}
      <div className="d-flex rounded-3 overflow-hidden mb-4" style={{ border: "2px solid var(--primary)", maxWidth: 400 }}>
        <button onClick={() => setActiveTab("donors")}
          className={`btn flex-fill rounded-0 fw-semibold py-2 ${activeTab === "donors" ? "btn-danger" : "btn-outline-danger border-0"}`}>
          👥 Donors ({dc.total})
        </button>
        <button onClick={() => setActiveTab("requests")}
          className={`btn flex-fill rounded-0 fw-semibold py-2 ${activeTab === "requests" ? "btn-danger" : "btn-outline-danger border-0"}`}>
          🩸 Requests ({rc.total})
        </button>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-danger" style={{ width: "3rem", height: "3rem" }}></div>
          <p className="mt-3 text-danger">Loading...</p>
        </div>
      ) : activeTab === "donors" ? (
        /* ============ DONORS TAB ============ */
        <>
          <div className="d-flex flex-wrap gap-2 mb-4">
            {[
              { k: "all", l: `All (${dc.total})` }, { k: "pending", l: `Pending (${dc.pending})` },
              { k: "donation_pending", l: `Verify Donation (${dc.donationPending})` },
              { k: "verified", l: `Verified (${dc.verified})` }, { k: "removed", l: `Removed (${dc.removed})` },
            ].map(f => (
              <button key={f.k} onClick={() => setFilter(f.k)}
                className={`btn btn-sm ${filter === f.k ? "btn-danger" : "btn-outline-secondary"}`}>{f.l}</button>
            ))}
          </div>

          {donorList.length === 0 ? (
            <div className="card shadow-sm card-no-hover text-center p-5">
              <div style={{ fontSize: "3rem" }}>📋</div>
              <h5 className="fw-bold mt-2">No Donors Found</h5>
            </div>
          ) : (
            <div className="card shadow-sm card-no-hover">
              <div className="table-responsive">
                <table className="table table-striped table-hover mb-0">
                  <thead className="table-light">
                    <tr><th>Name</th><th>Blood</th><th>City</th><th>Phone</th><th>Status</th><th>Cooldown</th><th>Appointment</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {donorList.map(d => (
                      <tr key={d.id}>
                        <td className="fw-medium text-capitalize">{d.name}</td>
                        <td><span className="badge bg-danger">{d.bloodGroup}</span></td>
                        <td className="text-muted text-capitalize">{d.city}</td>
                        <td className="text-muted">{d.phone}</td>
                        <td>{donorBadge(d.status)}</td>
                        <td>{(() => { const cd = getCooldown(d.lastDonationDate); return cd ? <span className="badge bg-secondary">{cd}d left</span> : d.lastDonationDate ? <span className="badge bg-success">Available</span> : <span className="text-muted">—</span>; })()}</td>
                        <td className="text-muted">{d.appointmentDate || "—"}</td>
                        <td>
                          <div className="d-flex flex-wrap gap-1">
                            {d.status === "pending" && <>
                              {aptId === d.id ? <>
                                <input type="date" value={aptDate} onChange={e => setAptDate(e.target.value)} className="form-control form-control-sm" style={{ width: 130 }} />
                                <button onClick={() => schedule(d.id)} className="btn btn-sm btn-primary">Save</button>
                                <button onClick={() => { setAptId(null); setAptDate(""); }} className="btn btn-sm btn-light">✕</button>
                              </> : <button onClick={() => setAptId(d.id)} className="btn btn-sm btn-primary">📅 Schedule</button>}
                              <button onClick={() => updateDonor(d.id, "verified")} className="btn btn-sm btn-success">✅ Verify</button>
                              <button onClick={() => updateDonor(d.id, "removed")} className="btn btn-sm btn-danger">❌ Remove</button>
                            </>}
                            {d.status === "donation_pending" && <>
                              <button onClick={() => { markDonated(d.id); updateDonor(d.id, "verified"); }} className="btn btn-sm btn-success">✅ Approve Donation</button>
                              <button onClick={() => updateDonor(d.id, "verified")} className="btn btn-sm btn-outline-danger">❌ Reject</button>
                            </>}
                            {d.status === "verified" && <>
                              {!getCooldown(d.lastDonationDate) && <button onClick={() => markDonated(d.id)} className="btn btn-sm btn-info text-white">🩸 Donated</button>}
                              <button onClick={() => updateDonor(d.id, "removed")} className="btn btn-sm btn-danger">❌ Remove</button>
                            </>}
                            {d.status === "removed" && <button onClick={() => updateDonor(d.id, "pending")} className="btn btn-sm btn-warning">⏳ Restore</button>}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      ) : (
        /* ============ REQUESTS TAB ============ */
        <>
          <div className="d-flex flex-wrap gap-2 mb-4">
            {[
              { k: "all", l: `All (${rc.total})` }, { k: "pending", l: `Pending (${rc.pending})` },
              { k: "in-progress", l: `In Progress (${rc.inprogress})` }, { k: "fulfilled", l: `Fulfilled (${rc.fulfilled})` },
            ].map(f => (
              <button key={f.k} onClick={() => setReqFilter(f.k)}
                className={`btn btn-sm ${reqFilter === f.k ? "btn-danger" : "btn-outline-secondary"}`}>{f.l}</button>
            ))}
          </div>

          {reqList.length === 0 ? (
            <div className="card shadow-sm card-no-hover text-center p-5">
              <div style={{ fontSize: "3rem" }}>📭</div>
              <h5 className="fw-bold mt-2">No Blood Requests</h5>
              <p className="text-muted">No requests found.</p>
            </div>
          ) : (
            <div className="card shadow-sm card-no-hover">
              <div className="table-responsive">
                <table className="table table-striped table-hover mb-0">
                  <thead className="table-light">
                    <tr><th>Patient</th><th>Blood</th><th>City</th><th>Contact</th><th>Urgency</th><th>Status</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {reqList.map(r => (
                      <tr key={r.id} className={r.urgency === "Emergency" && (!r.status || r.status === "pending") ? "table-danger" : ""}>
                        <td className="fw-medium text-capitalize">{r.patientName}</td>
                        <td><span className="badge bg-danger">{r.bloodGroup}</span></td>
                        <td className="text-muted text-capitalize">{r.city}</td>
                        <td className="text-muted">{r.contact}</td>
                        <td>{urgencyBadge(r.urgency)}</td>
                        <td>{reqBadge(r.status)}</td>
                        <td>
                          <div className="d-flex flex-wrap gap-1">
                            {(!r.status || r.status === "pending") && <>
                              <button onClick={() => updateRequest(r.id, "in-progress")} className="btn btn-sm btn-info text-white">🔄 In Progress</button>
                              <button onClick={() => updateRequest(r.id, "fulfilled")} className="btn btn-sm btn-success">✅ Fulfilled</button>
                            </>}
                            {r.status === "in-progress" && <>
                              <button onClick={() => updateRequest(r.id, "fulfilled")} className="btn btn-sm btn-success">✅ Fulfilled</button>
                              <button onClick={() => updateRequest(r.id, "pending")} className="btn btn-sm btn-warning">⏳ Reopen</button>
                            </>}
                            {r.status === "fulfilled" && <span className="text-success fw-semibold" style={{ fontSize: "0.8rem" }}>Done ✅</span>}
                            <button onClick={() => deleteRequest(r.id)} className="btn btn-sm btn-outline-danger">🗑️</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
