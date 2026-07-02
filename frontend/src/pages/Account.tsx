import { useNavigate } from "react-router-dom";
import { useAppData } from "../context/AppContext";
import toast from "react-hot-toast";
import { BiLogOut, BiMapPin, BiPackage, BiChevronRight } from "react-icons/bi";

const Account = () => {
  const { user, setUser, setIsAuth } = useAppData();
  const firstLetter = user?.name.charAt(0).toUpperCase();
  const navigate = useNavigate();

  const logoutHandler = () => {
    localStorage.setItem("token", "");
    setUser(null);
    setIsAuth(false);
    navigate("/login");
    toast.success("Logged out successfully");
  };

  const menuItems = [
    { icon: <BiPackage size={20} />, label: "Your Orders", sub: "Track and view past orders", onClick: () => navigate("/orders"), color: "#0d9488" },
    { icon: <BiMapPin size={20} />, label: "Saved Addresses", sub: "Manage delivery locations", onClick: () => navigate("/address"), color: "#0d9488" },
    { icon: <BiLogOut size={20} />, label: "Logout", sub: "Sign out of DuckPicker", onClick: logoutHandler, color: "#dc2626" },
  ];

  return (
    <div style={{ maxWidth: 480, margin: "0 auto", padding: "1.5rem 1rem 3rem" }}>
      {/* Profile card */}
      <div
        style={{
          borderRadius: "1.25rem", overflow: "hidden", marginBottom: "1rem",
          boxShadow: "0 4px 24px rgba(13,148,136,0.12)",
        }}
      >
        {/* Top gradient banner */}
        <div style={{
          background: "linear-gradient(135deg, #0d9488 0%, #0f766e 60%, #134e4a 100%)",
          padding: "1.5rem 1.5rem 3rem",
          position: "relative",
        }}>
          <h1 style={{
            color: "rgba(255,255,255,0.8)", fontSize: "0.8rem", fontWeight: 600,
            margin: 0, letterSpacing: "0.08em", textTransform: "uppercase",
          }}>
            My Account
          </h1>
        </div>

        {/* Avatar overlapping banner */}
        <div style={{
          background: "white", padding: "0 1.5rem 1.5rem", marginTop: -40,
        }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: "1rem", marginBottom: "0.75rem" }}>
            <div style={{
              width: 72, height: 72, borderRadius: "1rem",
              background: "linear-gradient(135deg, #0d9488, #14b8a6)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "1.75rem", fontWeight: 800, color: "white",
              border: "3px solid white",
              boxShadow: "0 4px 16px rgba(13,148,136,0.3)",
              flexShrink: 0,
            }}>
              {firstLetter}
            </div>
            <div style={{ paddingBottom: "0.5rem" }}>
              <h2 style={{ margin: "0 0 0.15rem", fontSize: "1.1rem", fontWeight: 700, color: "#0f172a" }}>
                {user?.name}
              </h2>
              <p style={{ margin: 0, fontSize: "0.8rem", color: "#64748b" }}>{user?.email}</p>
            </div>
          </div>

          <div style={{
            display: "inline-flex", alignItems: "center", gap: "0.3rem",
            background: "#f0fdfa", borderRadius: "9999px", padding: "0.25rem 0.75rem",
            border: "1px solid #ccfbf1",
          }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981" }} />
            <span style={{ fontSize: "0.75rem", color: "#0d9488", fontWeight: 600, textTransform: "capitalize" }}>
              {user?.role}
            </span>
          </div>
        </div>
      </div>

      {/* Menu items */}
      <div style={{
        background: "white", borderRadius: "1.25rem",
        boxShadow: "0 2px 12px rgba(0,0,0,0.06)", overflow: "hidden",
      }}>
        {menuItems.map((item, i) => (
          <div key={item.label}>
            <button
              onClick={item.onClick}
              style={{
                display: "flex", alignItems: "center", gap: "1rem",
                width: "100%", padding: "1rem 1.25rem",
                background: "transparent", border: "none",
                cursor: "pointer", textAlign: "left", fontFamily: "inherit",
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "#f8fafc"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
            >
              <span style={{
                width: 40, height: 40, borderRadius: "0.75rem",
                background: item.color === "#dc2626" ? "#fef2f2" : "#f0fdfa",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: item.color, flexShrink: 0,
              }}>
                {item.icon}
              </span>
              <div style={{ flex: 1 }}>
                <p style={{ margin: "0 0 0.1rem", fontWeight: 600, fontSize: "0.9rem", color: item.color === "#dc2626" ? "#dc2626" : "#1e293b" }}>
                  {item.label}
                </p>
                <p style={{ margin: 0, fontSize: "0.775rem", color: "#94a3b8" }}>{item.sub}</p>
              </div>
              <BiChevronRight size={18} style={{ color: "#cbd5e1" }} />
            </button>
            {i < menuItems.length - 1 && <div style={{ height: 1, background: "#f1f5f9", margin: "0 1.25rem" }} />}
          </div>
        ))}
      </div>

      {/* Duck branding */}
      <p style={{ textAlign: "center", color: "#cbd5e1", fontSize: "0.75rem", marginTop: "2rem" }}>
        🦆 DuckPicker — Quack, order, delivered.
      </p>
    </div>
  );
};

export default Account;
