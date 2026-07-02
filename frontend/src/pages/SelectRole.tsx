import { useState } from "react";
import { useAppData } from "../context/AppContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { authService } from "../main";

type Role = "customer" | "rider" | "seller" | null;

const ROLE_INFO: Record<string, { emoji: string; title: string; desc: string }> = {
  customer: { emoji: "🛒", title: "Customer", desc: "Order food from restaurants near you" },
  rider:    { emoji: "🏍️", title: "Delivery Rider", desc: "Deliver orders and earn money" },
  seller:   { emoji: "🍽️", title: "Restaurant Owner", desc: "List your restaurant and manage orders" },
};

const SelectRole = () => {
  const [role, setRole] = useState<Role>(null);
  const { setUser } = useAppData();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const roles: Role[] = ["customer", "rider", "seller"];

  const addRole = async () => {
    setLoading(true);
    try {
      const { data } = await axios.put(
        `${authService}/api/auth/add/role`,
        { role },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      localStorage.setItem("token", data.token);
      setUser(data.user);
      navigate("/", { replace: true });
    } catch (error) {
      alert("Something went wrong");
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        background: "linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 40%, #fffbeb 100%)",
      }}
    >
      <div
        className="dp-slide-up"
        style={{
          width: "100%",
          maxWidth: 420,
          background: "rgba(255,255,255,0.92)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderRadius: "1.5rem",
          padding: "2.5rem 2rem",
          boxShadow: "0 20px 60px rgba(0,0,0,0.10)",
          border: "1px solid rgba(255,255,255,0.8)",
        }}
      >
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div className="dp-float" style={{ fontSize: "3rem", marginBottom: "0.75rem" }}>🦆</div>
          <h1
            style={{
              fontSize: "1.5rem",
              fontWeight: 800,
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              color: "#0f172a",
              margin: "0 0 0.4rem",
              letterSpacing: "-0.03em",
            }}
          >
            Choose your role
          </h1>
          <p style={{ color: "#64748b", fontSize: "0.875rem", margin: 0 }}>
            How do you want to use DuckPicker?
          </p>
        </div>

        {/* Role cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "1.5rem" }}>
          {roles.map((r) => {
            const info = ROLE_INFO[r!];
            const isSelected = role === r;
            return (
              <button
                key={r}
                onClick={() => setRole(r)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                  width: "100%",
                  padding: "1rem 1.25rem",
                  borderRadius: "1rem",
                  border: isSelected ? "2px solid #0d9488" : "2px solid #e2e8f0",
                  background: isSelected
                    ? "linear-gradient(135deg, #f0fdfa, #ccfbf1)"
                    : "white",
                  cursor: "pointer",
                  transition: "all 0.2s cubic-bezier(0.4,0,0.2,1)",
                  textAlign: "left",
                  fontFamily: "inherit",
                  boxShadow: isSelected ? "0 0 0 4px rgba(13,148,136,0.1)" : "none",
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    (e.currentTarget as HTMLElement).style.borderColor = "#99f6e4";
                    (e.currentTarget as HTMLElement).style.background = "#f8fffe";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    (e.currentTarget as HTMLElement).style.borderColor = "#e2e8f0";
                    (e.currentTarget as HTMLElement).style.background = "white";
                  }
                }}
              >
                <span
                  style={{
                    fontSize: "1.75rem",
                    width: 48,
                    height: 48,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "0.875rem",
                    background: isSelected ? "rgba(13,148,136,0.1)" : "#f8fafc",
                    flexShrink: 0,
                    transition: "all 0.2s",
                  }}
                >
                  {info.emoji}
                </span>
                <div>
                  <p style={{
                    margin: "0 0 0.15rem",
                    fontWeight: 700,
                    fontSize: "0.9rem",
                    color: isSelected ? "#0d9488" : "#1e293b",
                  }}>
                    {info.title}
                  </p>
                  <p style={{ margin: 0, fontSize: "0.775rem", color: "#94a3b8" }}>
                    {info.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Submit */}
        <button
          disabled={!role || loading}
          onClick={addRole}
          style={{
            width: "100%",
            padding: "0.875rem",
            borderRadius: "0.875rem",
            border: "none",
            background: role && !loading
              ? "linear-gradient(135deg, #0d9488, #0f766e)"
              : "#e2e8f0",
            color: role ? "white" : "#94a3b8",
            fontWeight: 700,
            fontSize: "0.9rem",
            cursor: role && !loading ? "pointer" : "not-allowed",
            fontFamily: "inherit",
            transition: "all 0.2s",
            boxShadow: role && !loading ? "0 4px 16px rgba(13,148,136,0.35)" : "none",
          }}
        >
          {loading ? "Setting up your account..." : "Continue →"}
        </button>
      </div>
    </div>
  );
};

export default SelectRole;
