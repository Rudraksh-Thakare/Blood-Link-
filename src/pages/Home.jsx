import { useState, useEffect } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

function Counter({ target, label, delay }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => {
      let c = 0;
      const step = Math.ceil(target / 40);
      const iv = setInterval(() => {
        c += step;
        if (c >= target) { setCount(target); clearInterval(iv); } else setCount(c);
      }, 30);
      return () => clearInterval(iv);
    }, delay);
    return () => clearTimeout(t);
  }, [target, delay]);
  return (
    <div className="text-center text-white">
      <div className="stat-number">{count}+</div>
      <div style={{ fontSize: "0.9rem", color: "rgba(252,165,165,0.8)" }}>{label}</div>
    </div>
  );
}

export default function Home() {
  const [donors, setDonors] = useState([]);
  const [bloodGroup, setBloodGroup] = useState("");
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const searchDonors = async () => {
    setLoading(true); setSearched(true);
    try {
      const ref = collection(db, "donors");
      let q;
      if (bloodGroup && city) q = query(ref, where("status","==","verified"), where("bloodGroup","==",bloodGroup), where("city","==",city.trim().toLowerCase()));
      else if (bloodGroup) q = query(ref, where("status","==","verified"), where("bloodGroup","==",bloodGroup));
      else if (city) q = query(ref, where("status","==","verified"), where("city","==",city.trim().toLowerCase()));
      else q = query(ref, where("status","==","verified"));
      const snap = await getDocs(q);
      setDonors(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (e) { console.error(e); }
    setLoading(false);
  };



  const openWhatsApp = (phone, name) => {
    const msg = encodeURIComponent(`Hi ${name}, I found your profile on BloodLink+. I need blood. Can you help?`);
    window.open(`https://wa.me/91${phone}?text=${msg}`, "_blank");
  };

  return (
    <div>
      {/* ===== JUMBOTRON HERO ===== */}
      <section className="jumbotron-red py-5">
        <div className="container text-center py-5">
          <h1 className="display-4 fw-bold mb-3 animate-up">Save Lives. Donate Blood.</h1>
          <p className="lead mb-5 animate-up" style={{ color: "rgba(252,165,165,0.85)", animationDelay: "0.1s" }}>
            Connect with verified, health-checked donors near you
          </p>
          {/* Stat Counters — Bootstrap row + col */}
          <div className="row justify-content-center g-4 animate-up" style={{ animationDelay: "0.2s" }}>
            <div className="col-4 col-md-2"><Counter target={500} label="Donors" delay={300} /></div>
            <div className="col-4 col-md-2"><Counter target={50} label="Cities" delay={500} /></div>
            <div className="col-4 col-md-2"><Counter target={1000} label="Lives Saved" delay={700} /></div>
          </div>
        </div>
      </section>

      {/* ===== SEARCH — Bootstrap card with shadow ===== */}
      <div className="container search-overlap animate-up" style={{ maxWidth: 700, animationDelay: "0.3s" }}>
        <div className="card shadow p-4">
          <h5 className="fw-bold text-center mb-3">🔍 Find a Blood Donor</h5>
          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <select className="form-select" value={bloodGroup} onChange={e => setBloodGroup(e.target.value)} id="blood-group-filter">
                <option value="">All Blood Groups</option>
                {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
              </select>
            </div>
            <div className="col-md-6">
              <input className="form-control" placeholder="Enter city name..." value={city} onChange={e => setCity(e.target.value)} id="city-filter" />
            </div>
          </div>
          <button className="btn btn-danger btn-lg w-100" onClick={searchDonors} disabled={loading} id="search-btn">
            {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Searching...</> : "🔍 Search Donors"}
          </button>
        </div>
      </div>

      {/* ===== RESULTS — row + col-md-4 cards ===== */}
      <div className="container py-5">
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-danger" style={{ width: "3rem", height: "3rem" }}></div>
            <p className="mt-3 text-danger fw-medium">Finding donors...</p>
          </div>
        ) : donors.length > 0 ? (
          <>
            <h5 className="fw-bold mb-4 animate-up">
              Found <span className="text-danger">{donors.length}</span> Verified Donor{donors.length !== 1 ? "s" : ""}
            </h5>
            <div className="row g-4">
              {donors.map((donor, i) => {
                const cdDays = donor.lastDonationDate ? Math.floor((Date.now() - new Date(donor.lastDonationDate).getTime()) / 86400000) : null;
                const onCooldown = cdDays !== null && cdDays < 56;
                const remaining = onCooldown ? 56 - cdDays : 0;
                return (
                <div className="col-md-4 animate-up" key={donor.id} style={{ animationDelay: `${i * 0.07}s` }}>
                  <div className={`card shadow-sm h-100 ${onCooldown ? "opacity-75" : ""}`}>
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <div className="d-flex align-items-center gap-3">
                          <div className="blood-circle">{donor.bloodGroup}</div>
                          <div>
                            <h6 className="fw-bold mb-0 text-capitalize">{donor.name}</h6>
                            <small className="text-muted text-capitalize">📍 {donor.city}</small>
                          </div>
                        </div>
                        {onCooldown
                          ? <span className="badge bg-warning text-dark">⏳ {remaining}d left</span>
                          : <span className="badge bg-success">Available ✅</span>
                        }
                      </div>
                      <p className="text-muted mb-3" style={{ fontSize: "0.85rem" }}>📞 {donor.phone}</p>
                      {onCooldown ? (
                        <button className="btn btn-secondary w-100" disabled>
                          ⏳ On Cooldown ({remaining} days)
                        </button>
                      ) : (
                        <button className="btn btn-success w-100" onClick={() => openWhatsApp(donor.phone, donor.name)}>
                          <svg width="16" height="16" fill="currentColor" className="me-1" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                          Contact via WhatsApp
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );})}
            </div>
          </>
        ) : searched ? (
          <div className="text-center py-5 animate-up">
            <div style={{ fontSize: "3.5rem" }}>🩸</div>
            <h5 className="fw-bold mt-3">No Donors Found</h5>
            <p className="text-muted mx-auto" style={{ maxWidth: 400 }}>
              No verified donors match your search. Try a different blood group or city.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
