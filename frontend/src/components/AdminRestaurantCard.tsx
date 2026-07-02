import axios from "axios";
import { adminService } from "../main";
import toast from "react-hot-toast";
import { useState } from "react";
import { BiMapPin, BiPhone } from "react-icons/bi";

const AdminRestaurantCard = ({
  restaurant,
  onVerify,
}: {
  restaurant: any;
  onVerify: () => void;
}) => {
  const [loading, setLoading] = useState(false);

  const verify = async () => {
    setLoading(true);
    try {
      await axios.patch(
        `${adminService}/api/v1/verify/restaurant/${restaurant._id}`,
        {},
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      toast.success("Restaurant verified ✅");
      onVerify();
    } catch {
      toast.error("Failed to verify restaurant");
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      background: "white", borderRadius: "1rem",
      boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
      border: "1px solid #f1f5f9", overflow: "hidden",
      transition: "box-shadow 0.2s",
    }}>
      <div style={{ position: "relative", height: 140, overflow: "hidden" }}>
        <img
          src={restaurant.image}
          alt={restaurant.name}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        <div style={{
          position: "absolute", inset: 0,
          background: "linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 60%)",
        }} />
        <span style={{
          position: "absolute", top: 8, right: 8,
          background: "#fef3c7", color: "#92400e",
          padding: "0.2rem 0.5rem", borderRadius: "9999px",
          fontSize: "0.65rem", fontWeight: 700,
        }}>
          ⏳ Pending
        </span>
      </div>

      <div style={{ padding: "1rem" }}>
        <h3 style={{ margin: "0 0 0.5rem", fontWeight: 700, fontSize: "0.95rem", color: "#1e293b" }}>
          {restaurant.name}
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem", marginBottom: "0.875rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <BiPhone size={13} style={{ color: "#94a3b8" }} />
            <span style={{ fontSize: "0.8rem", color: "#64748b" }}>{restaurant.phone}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <BiMapPin size={13} style={{ color: "#94a3b8" }} />
            <span style={{ fontSize: "0.775rem", color: "#94a3b8", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {restaurant.autoLocation?.formattedAddress}
            </span>
          </div>
        </div>

        <button
          onClick={verify}
          disabled={loading}
          style={{
            width: "100%", padding: "0.625rem", borderRadius: "0.75rem",
            border: "none", cursor: loading ? "not-allowed" : "pointer",
            background: loading ? "#e2e8f0" : "linear-gradient(135deg, #059669, #047857)",
            color: loading ? "#94a3b8" : "white",
            fontWeight: 700, fontSize: "0.85rem", fontFamily: "inherit",
            boxShadow: loading ? "none" : "0 3px 10px rgba(5,150,105,0.3)",
            transition: "all 0.2s",
          }}
        >
          {loading ? "Verifying..." : "✓ Verify Restaurant"}
        </button>
      </div>
    </div>
  );
};

export default AdminRestaurantCard;
