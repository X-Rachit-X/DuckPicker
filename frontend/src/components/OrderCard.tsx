import { useEffect, useState } from "react";
import type { IOrder } from "../types";
import { ORDER_ACTIONS } from "../utils/orderflow";
import axios from "axios";
import { restaurantService } from "../main";
import toast from "react-hot-toast";

interface props {
  order: IOrder;
  onStatusUpdate?: () => void;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  placed:          { label: "Placed",          color: "#854d0e", bg: "#fefce8" },
  accepted:        { label: "Accepted",         color: "#9a3412", bg: "#fff7ed" },
  preparing:       { label: "Preparing",        color: "#1e40af", bg: "#eff6ff" },
  ready_for_rider: { label: "Ready for pickup", color: "#3730a3", bg: "#eef2ff" },
  picked_up:       { label: "On the way",       color: "#86198f", bg: "#fdf4ff" },
  delivered:       { label: "Delivered",        color: "#15803d", bg: "#f0fdf4" },
  cancelled:       { label: "Cancelled",        color: "#dc2626", bg: "#fef2f2" },
};

const OrderCard = ({ order, onStatusUpdate }: props) => {
  const [loading, setLoading] = useState(false);
  const [retryVisible, setRetryVisible] = useState(false);
  const actions = ORDER_ACTIONS[order.status] || [];
  const cfg = STATUS_CONFIG[order.status] || { label: order.status, color: "#64748b", bg: "#f8fafc" };

  useEffect(() => {
    if (order.status !== "ready_for_rider") { setRetryVisible(false); return; }
    const timer = setTimeout(() => setRetryVisible(true), 10000);
    return () => clearTimeout(timer);
  }, [order.status]);

  const updateStatus = async (status: string) => {
    try {
      setLoading(true);
      setRetryVisible(false);
      await axios.put(
        `${restaurantService}/api/order/${order._id}`,
        { status },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      toast.success("Order updated");
      onStatusUpdate?.();
    } catch (error: any) {
      toast.error(error.response.data.message);
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      background: "white", borderRadius: "1rem",
      boxShadow: "0 2px 10px rgba(0,0,0,0.06)", border: "1px solid #f1f5f9",
      padding: "1rem", display: "flex", flexDirection: "column", gap: "0.75rem",
    }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <p style={{ margin: 0, fontWeight: 700, fontSize: "0.875rem", color: "#1e293b" }}>
          #{order._id.slice(-6).toUpperCase()}
        </p>
        <span style={{
          padding: "0.2rem 0.625rem", borderRadius: "9999px",
          fontSize: "0.7rem", fontWeight: 700,
          background: cfg.bg, color: cfg.color,
        }}>
          {cfg.label}
        </span>
      </div>

      {/* Items */}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
        {order.items.map((item, i) => (
          <p key={i} style={{ margin: 0, fontSize: "0.8rem", color: "#64748b" }}>
            {item.name} × {item.quauntity}
          </p>
        ))}
      </div>

      {/* Total */}
      <div style={{ display: "flex", justifyContent: "space-between", paddingTop: "0.5rem", borderTop: "1px dashed #f1f5f9" }}>
        <span style={{ fontSize: "0.8rem", color: "#94a3b8" }}>
          Payment: <span style={{
            fontWeight: 600,
            color: order.paymentStatus === "paid" ? "#15803d" : "#92400e",
          }}>{order.paymentStatus}</span>
        </span>
        <span style={{ fontWeight: 800, color: "#0d9488", fontSize: "0.9rem" }}>₹{order.totalAmount}</span>
      </div>

      {/* Action buttons */}
      {order.paymentStatus === "paid" && actions.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
          {actions.map((status) => (
            <button
              key={status}
              disabled={loading}
              onClick={() => updateStatus(status)}
              style={{
                padding: "0.4rem 0.875rem", borderRadius: "0.5rem",
                border: "none", cursor: loading ? "not-allowed" : "pointer",
                background: "linear-gradient(135deg, #0d9488, #0f766e)",
                color: "white", fontWeight: 600, fontSize: "0.775rem", fontFamily: "inherit",
                boxShadow: "0 2px 8px rgba(13,148,136,0.25)",
                opacity: loading ? 0.6 : 1, transition: "all 0.2s",
              }}
            >
              Mark: {status.replaceAll("_", " ")}
            </button>
          ))}
        </div>
      )}

      {order.status === "ready_for_rider" && retryVisible && (
        <button
          onClick={() => updateStatus("ready_for_rider")}
          style={{
            width: "100%", padding: "0.625rem", borderRadius: "0.625rem",
            border: "1.5px dashed #0d9488", cursor: "pointer",
            background: "#f0fdfa", color: "#0d9488",
            fontWeight: 600, fontSize: "0.8rem", fontFamily: "inherit",
          }}
        >
          🔄 Retry — Ready for Rider
        </button>
      )}
    </div>
  );
};

export default OrderCard;
