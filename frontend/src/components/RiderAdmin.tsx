import toast from "react-hot-toast";
import { adminService } from "../main";
import axios from "axios";
import { useState } from "react";
import { BiIdCard } from "react-icons/bi";

const RiderAdmin = ({
  rider,
  onVerify,
}: {
  rider: any;
  onVerify: () => void;
}) => {
  const [loading, setLoading] = useState(false);

  const verify = async () => {
    setLoading(true);
    try {
      await axios.patch(
        `${adminService}/api/v1/verify/rider/${rider._id}`,
        {},
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      toast.success("Rider verified ✅");
      onVerify();
    } catch {
      toast.error("Failed to verify rider");
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      background: "white", borderRadius: "1rem",
      boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
      border: "1px solid #f1f5f9", overflow: "hidden",
    }}>
      <div style={{ position: "relative", height: 140, overflow: "hidden", background: "#f8fafc" }}>
        <img
          src={rider.picture}
          alt="Rider"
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
          📞 {rider.phoneNumber}
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem", marginBottom: "0.875rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <BiIdCard size={13} style={{ color: "#94a3b8" }} />
            <span style={{ fontSize: "0.775rem", color: "#64748b" }}>
              Aadhar: {rider.aadharNumber}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <span style={{ fontSize: "0.75rem", color: "#94a3b8" }}>🚗</span>
            <span style={{ fontSize: "0.775rem", color: "#64748b" }}>
              DL: {rider.drivingLicenseNumber}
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
          {loading ? "Verifying..." : "✓ Verify Rider"}
        </button>
      </div>
    </div>
  );
};

export default RiderAdmin;
