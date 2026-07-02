import axios from "axios";
import { useEffect, useState } from "react";
import { adminService } from "../main";
import AdminRestaurantCard from "../components/AdminRestaurantCard";
import RiderAdmin from "../components/RiderAdmin";

const Admin = () => {
  const [restaurant, setRestaurant] = useState<any[]>([]);
  const [riders, setRiders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"restaurant" | "rider">("restaurant");

  const fetchData = async () => {
    try {
      const [restRes, riderRes] = await Promise.all([
        axios.get(`${adminService}/api/v1/admin/restaurant/pending`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }),
        axios.get(`${adminService}/api/v1/admin/rider/pending`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }),
      ]);
      setRestaurant(restRes.data.restaurants);
      setRiders(riderRes.data.riders);
    } catch (error) { console.log(error); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  if (loading) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "1rem" }}>
        <div className="dp-float" style={{ fontSize: "2.5rem" }}>🛡️</div>
        <p style={{ color: "#64748b", fontSize: "0.9rem" }}>Loading admin panel...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: "1.5rem 1rem 3rem" }}>
      {/* Header */}
      <div style={{
        borderRadius: "1.25rem",
        background: "linear-gradient(135deg, #0f172a, #1e293b)",
        padding: "1.5rem 2rem", marginBottom: "1.5rem",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div>
          <p style={{ margin: "0 0 0.25rem", color: "#94a3b8", fontSize: "0.75rem", letterSpacing: "0.08em", textTransform: "uppercase" }}>
            🦆 DuckPicker
          </p>
          <h1 style={{
            margin: 0, color: "white", fontSize: "1.4rem", fontWeight: 800,
            fontFamily: "'Plus Jakarta Sans', sans-serif", letterSpacing: "-0.03em",
          }}>
            Admin Dashboard
          </h1>
        </div>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          {[
            { label: "Restaurants", count: restaurant.length, icon: "🍽️" },
            { label: "Riders", count: riders.length, icon: "🏍️" },
          ].map(({ label, count, icon }) => (
            <div key={label} style={{
              background: "rgba(255,255,255,0.08)", borderRadius: "0.875rem",
              padding: "0.75rem 1rem", textAlign: "center", minWidth: 80,
            }}>
              <p style={{ margin: "0 0 0.1rem", fontSize: "1.25rem" }}>{icon}</p>
              <p style={{ margin: "0 0 0.1rem", fontWeight: 800, fontSize: "1.1rem", color: "#f59e0b" }}>{count}</p>
              <p style={{ margin: 0, fontSize: "0.65rem", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.25rem", background: "white", borderRadius: "0.875rem", padding: "0.25rem", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
        {[
          { key: "restaurant", label: "🍽️ Restaurants", count: restaurant.length },
          { key: "rider", label: "🏍️ Riders", count: riders.length },
        ].map(({ key, label, count }) => (
          <button
            key={key}
            onClick={() => setTab(key as any)}
            style={{
              flex: 1, padding: "0.625rem 1rem", borderRadius: "0.625rem",
              border: "none", cursor: "pointer", fontFamily: "inherit",
              fontWeight: 600, fontSize: "0.875rem", transition: "all 0.2s",
              background: tab === key ? "linear-gradient(135deg, #0d9488, #0f766e)" : "transparent",
              color: tab === key ? "white" : "#64748b",
              boxShadow: tab === key ? "0 2px 10px rgba(13,148,136,0.3)" : "none",
              display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
            }}
          >
            {label}
            <span style={{
              padding: "0.1rem 0.4rem", borderRadius: "9999px",
              background: tab === key ? "rgba(255,255,255,0.25)" : "#f1f5f9",
              color: tab === key ? "white" : "#94a3b8",
              fontSize: "0.7rem", fontWeight: 700,
            }}>
              {count}
            </span>
          </button>
        ))}
      </div>

      {/* Content */}
      {tab === "restaurant" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1rem" }}>
          {restaurant.length === 0 ? (
            <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "3rem", color: "#94a3b8" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>✅</div>
              <p style={{ margin: 0 }}>No pending restaurants</p>
            </div>
          ) : (
            restaurant.map((r) => <AdminRestaurantCard key={r._id} restaurant={r} onVerify={fetchData} />)
          )}
        </div>
      )}

      {tab === "rider" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1rem" }}>
          {riders.length === 0 ? (
            <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "3rem", color: "#94a3b8" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>✅</div>
              <p style={{ margin: 0 }}>No pending riders</p>
            </div>
          ) : (
            riders.map((r) => <RiderAdmin key={r._id} rider={r} onVerify={fetchData} />)
          )}
        </div>
      )}
    </div>
  );
};

export default Admin;
