import { useEffect, useState } from "react";
import { riderService } from "../main";
import axios from "axios";
import toast from "react-hot-toast";

interface Props {
  orderId: string;
  onAccepted: () => void;
}

const RiderOrderRequest = ({ orderId, onAccepted }: Props) => {
  const [accepting, setAccepting] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(10);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onAccepted();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [onAccepted]);

  const acceptOrder = async () => {
    setAccepting(true);
    try {
      await axios.post(
        `${riderService}/api/rider/accept/${orderId}`,
        {},
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      toast.success("Order accepted! 🏍️");
      onAccepted();
    } catch (error: any) {
      toast.error(error.response.data.message);
      onAccepted();
    } finally { setAccepting(false); }
  };

  const progressPct = (secondsLeft / 10) * 100;

  return (
    <div style={{
      background: "white", borderRadius: "1rem",
      boxShadow: "0 4px 20px rgba(245,158,11,0.15)",
      border: "2px solid #fcd34d", overflow: "hidden",
    }}>
      {/* Progress bar */}
      <div style={{ height: 4, background: "#fef3c7" }}>
        <div style={{
          height: "100%", width: `${progressPct}%`,
          background: secondsLeft > 5 ? "linear-gradient(90deg, #f59e0b, #d97706)" : "linear-gradient(90deg, #dc2626, #b91c1c)",
          transition: "width 1s linear, background 0.5s",
        }} />
      </div>

      <div style={{ padding: "1rem 1.25rem" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.875rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span style={{ fontSize: "1.25rem" }}>📦</span>
            <div>
              <p style={{ margin: 0, fontWeight: 700, fontSize: "0.9rem", color: "#1e293b" }}>
                New Delivery Request
              </p>
              <p style={{ margin: 0, fontSize: "0.775rem", color: "#94a3b8" }}>
                Order #{orderId.slice(-6).toUpperCase()}
              </p>
            </div>
          </div>
          <div style={{
            width: 44, height: 44, borderRadius: "50%",
            background: secondsLeft > 5 ? "linear-gradient(135deg, #f59e0b, #d97706)" : "linear-gradient(135deg, #dc2626, #b91c1c)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "white", fontWeight: 800, fontSize: "1rem",
            boxShadow: `0 0 0 ${(10 - secondsLeft) * 1.5}px ${secondsLeft > 5 ? "rgba(245,158,11,0.15)" : "rgba(220,38,38,0.15)"}`,
            transition: "all 0.5s",
          }}>
            {secondsLeft}
          </div>
        </div>

        <button
          disabled={accepting}
          onClick={acceptOrder}
          style={{
            width: "100%", padding: "0.875rem", borderRadius: "0.875rem",
            border: "none", cursor: accepting ? "not-allowed" : "pointer",
            background: accepting ? "#e2e8f0" : "linear-gradient(135deg, #059669, #047857)",
            color: accepting ? "#94a3b8" : "white",
            fontWeight: 700, fontSize: "0.9rem", fontFamily: "inherit",
            boxShadow: accepting ? "none" : "0 4px 14px rgba(5,150,105,0.35)",
            transition: "all 0.2s",
          }}
        >
          {accepting ? "Accepting..." : "🏍️ Accept Order"}
        </button>
      </div>
    </div>
  );
};

export default RiderOrderRequest;
