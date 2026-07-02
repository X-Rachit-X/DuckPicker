import axios from "axios";
import type { IOrder } from "../types";
import { riderService } from "../main";
import toast from "react-hot-toast";
import { BiPhone, BiMapPin } from "react-icons/bi";

interface Props {
  order: IOrder;
  onStatusUpdate: () => void;
}

const RiderCurrentOrder = ({ order, onStatusUpdate }: Props) => {
  const updateStatus = async () => {
    try {
      await axios.put(
        `${riderService}/api/rider/order/update/${order._id}`,
        {},
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      toast.success("Order status updated 🎉");
      onStatusUpdate();
    } catch (error: any) {
      toast.error(error.response.data.message);
    }
  };

  const statusLabel: Record<string, string> = {
    rider_assigned: "Head to Restaurant",
    picked_up: "On the way to customer",
  };

  const currentLabel = statusLabel[order.status] || order.status.replace(/_/g, " ");

  return (
    <div style={{
      background: "white", borderRadius: "1rem",
      boxShadow: "0 4px 20px rgba(0,0,0,0.08)", overflow: "hidden",
      border: "1px solid #f1f5f9",
    }}>
      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, #0f172a, #1e293b)",
        padding: "1rem 1.25rem",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div>
          <p style={{ margin: "0 0 0.15rem", color: "#64748b", fontSize: "0.72rem", letterSpacing: "0.06em", textTransform: "uppercase" }}>
            Active Delivery
          </p>
          <h3 style={{ margin: 0, color: "white", fontWeight: 700, fontSize: "0.95rem" }}>
            Order #{order._id.slice(-6).toUpperCase()}
          </h3>
        </div>
        <span style={{
          padding: "0.25rem 0.75rem", borderRadius: "9999px",
          background: "rgba(13,148,136,0.2)", color: "#2dd4bf",
          fontSize: "0.72rem", fontWeight: 700,
        }}>
          {currentLabel}
        </span>
      </div>

      <div style={{ padding: "1.25rem", display: "flex", flexDirection: "column", gap: "0.875rem" }}>
        {/* Route info */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
          <div style={{
            display: "flex", gap: "0.75rem", padding: "0.75rem", borderRadius: "0.75rem",
            background: "#f0fdfa", border: "1px solid #ccfbf1",
          }}>
            <span style={{
              width: 28, height: 28, borderRadius: "50%",
              background: "#0d9488", color: "white",
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              fontSize: "0.75rem", fontWeight: 700,
            }}>P</span>
            <div>
              <p style={{ margin: "0 0 0.1rem", fontSize: "0.72rem", color: "#94a3b8", fontWeight: 600, textTransform: "uppercase" }}>Pickup</p>
              <p style={{ margin: 0, fontSize: "0.875rem", fontWeight: 600, color: "#0f172a" }}>{order.restaurantName}</p>
            </div>
          </div>

          <div style={{
            display: "flex", gap: "0.75rem", padding: "0.75rem", borderRadius: "0.75rem",
            background: "#fff7ed", border: "1px solid #fed7aa",
          }}>
            <span style={{
              width: 28, height: 28, borderRadius: "50%",
              background: "#f59e0b", color: "white",
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              fontSize: "0.75rem", fontWeight: 700,
            }}>D</span>
            <div>
              <p style={{ margin: "0 0 0.1rem", fontSize: "0.72rem", color: "#94a3b8", fontWeight: 600, textTransform: "uppercase" }}>Drop</p>
              <p style={{ margin: 0, fontSize: "0.875rem", fontWeight: 600, color: "#0f172a" }}>
                {order.deliveryAddress.fromattedAddress}
              </p>
            </div>
          </div>
        </div>

        {/* Earnings + total */}
        <div style={{ display: "flex", gap: "0.75rem" }}>
          {[
            { label: "Order Value", value: `₹${order.totalAmount}`, color: "#1e293b" },
            { label: "Your Earning", value: `₹${order.riderAmount}`, color: "#0d9488" },
          ].map(({ label, value, color }) => (
            <div key={label} style={{
              flex: 1, background: "#f8fafc", borderRadius: "0.625rem", padding: "0.75rem",
              border: "1px solid #f1f5f9",
            }}>
              <p style={{ margin: "0 0 0.2rem", fontSize: "0.72rem", color: "#94a3b8", fontWeight: 600, textTransform: "uppercase" }}>{label}</p>
              <p style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800, color }}>{value}</p>
            </div>
          ))}
        </div>

        {/* Customer contact */}
        {order.deliveryAddress.mobile && (
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "0.75rem", borderRadius: "0.75rem",
            background: "#f8fafc", border: "1px solid #e2e8f0",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <BiPhone size={16} style={{ color: "#94a3b8" }} />
              <div>
                <p style={{ margin: "0 0 0.1rem", fontSize: "0.72rem", color: "#94a3b8", fontWeight: 600 }}>CUSTOMER</p>
                <p style={{ margin: 0, fontSize: "0.875rem", fontWeight: 700, color: "#1e293b" }}>{order.deliveryAddress.mobile}</p>
              </div>
            </div>
            <a
              href={`tel:${order.deliveryAddress.mobile}`}
              style={{
                padding: "0.5rem 1rem", borderRadius: "0.625rem",
                background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
                color: "white", fontWeight: 700, fontSize: "0.825rem",
                textDecoration: "none",
                boxShadow: "0 2px 8px rgba(37,99,235,0.3)",
              }}
            >
              Call
            </a>
          </div>
        )}

        {/* Action buttons */}
        {order.status === "rider_assigned" && (
          <button
            onClick={updateStatus}
            style={{
              width: "100%", padding: "0.875rem", borderRadius: "0.875rem",
              border: "none", cursor: "pointer",
              background: "linear-gradient(135deg, #f59e0b, #d97706)",
              color: "white", fontWeight: 700, fontSize: "0.9rem", fontFamily: "inherit",
              boxShadow: "0 4px 14px rgba(245,158,11,0.35)",
              display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
            }}
          >
            <BiMapPin size={16} /> Reached Restaurant — Pick Up
          </button>
        )}

        {order.status === "picked_up" && (
          <button
            onClick={updateStatus}
            style={{
              width: "100%", padding: "0.875rem", borderRadius: "0.875rem",
              border: "none", cursor: "pointer",
              background: "linear-gradient(135deg, #059669, #047857)",
              color: "white", fontWeight: 700, fontSize: "0.9rem", fontFamily: "inherit",
              boxShadow: "0 4px 14px rgba(5,150,105,0.35)",
            }}
          >
            🎉 Mark as Delivered
          </button>
        )}
      </div>
    </div>
  );
};

export default RiderCurrentOrder;
