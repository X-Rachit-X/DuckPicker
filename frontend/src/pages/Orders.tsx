import { useEffect, useState } from "react";
import type { IOrder } from "../types";
import { useNavigate } from "react-router-dom";
import { useSocket } from "../context/SocketContext";
import axios from "axios";
import { restaurantService } from "../main";

const ACTIVE_STATUSES = ["placed", "accepted", "preparing", "ready_for_rider", "rider_assigned", "picked_up"];

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; emoji: string }> = {
  placed:          { label: "Placed",          color: "#854d0e", bg: "#fefce8", emoji: "📋" },
  accepted:        { label: "Accepted",         color: "#9a3412", bg: "#fff7ed", emoji: "✅" },
  preparing:       { label: "Preparing",        color: "#1e40af", bg: "#eff6ff", emoji: "👨‍🍳" },
  ready_for_rider: { label: "Ready for pickup", color: "#3730a3", bg: "#eef2ff", emoji: "🍱" },
  rider_assigned:  { label: "Rider assigned",   color: "#5b21b6", bg: "#f5f3ff", emoji: "🏍️" },
  picked_up:       { label: "On the way",       color: "#86198f", bg: "#fdf4ff", emoji: "🚀" },
  delivered:       { label: "Delivered",        color: "#15803d", bg: "#f0fdf4", emoji: "🎉" },
  cancelled:       { label: "Cancelled",        color: "#dc2626", bg: "#fef2f2", emoji: "❌" },
};

const Orders = () => {
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { socket } = useSocket();

  const fetchOrders = async () => {
    try {
      const { data } = await axios.get(`${restaurantService}/api/order/myorder`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setOrders(data.orders || []);
    } catch (error) { console.log(error); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(); }, []);

  useEffect(() => {
    if (!socket) return;
    const onOrderUpdate = () => fetchOrders();
    socket.on("order:update", onOrderUpdate);
    socket.on("order:rider_assigned", onOrderUpdate);
    return () => {
      socket.off("order:update", onOrderUpdate);
      socket.off("order:rider_assigned", onOrderUpdate);
    };
  }, [socket]);

  if (loading) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "1rem" }}>
        <div className="dp-float" style={{ fontSize: "3rem" }}>🦆</div>
        <p style={{ color: "#64748b", fontSize: "0.9rem" }}>Loading your orders...</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "1rem" }}>
        <div style={{ fontSize: "3.5rem" }}>📦</div>
        <p style={{ color: "#64748b", fontSize: "1rem", margin: 0 }}>No orders yet</p>
        <p style={{ color: "#94a3b8", fontSize: "0.85rem", margin: 0 }}>Your DuckPicker orders will appear here</p>
      </div>
    );
  }

  const activeOrders = orders.filter((o) => ACTIVE_STATUSES.includes(o.status));
  const completedOrders = orders.filter((o) => !ACTIVE_STATUSES.includes(o.status));

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: "1.5rem 1rem 3rem" }}>
      <h1 style={{
        fontSize: "1.6rem", fontWeight: 800, color: "#0f172a",
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        letterSpacing: "-0.03em", margin: "0 0 1.5rem",
      }}>
        My Orders
      </h1>

      {activeOrders.length > 0 && (
        <section style={{ marginBottom: "2rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
            <span style={{
              width: 8, height: 8, borderRadius: "50%", background: "#10b981",
              boxShadow: "0 0 0 3px rgba(16,185,129,0.2)",
              animation: "dp-pulse-glow 2s ease-in-out infinite",
            }} />
            <h2 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 700, color: "#0f172a" }}>
              Active Orders ({activeOrders.length})
            </h2>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {activeOrders.map((order) => (
              <OrderRow key={order._id} order={order} onClick={() => navigate(`/order/${order._id}`)} />
            ))}
          </div>
        </section>
      )}

      {completedOrders.length > 0 && (
        <section>
          <h2 style={{ margin: "0 0 1rem", fontSize: "0.95rem", fontWeight: 700, color: "#64748b" }}>
            Past Orders ({completedOrders.length})
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {completedOrders.map((order) => (
              <OrderRow key={order._id} order={order} onClick={() => navigate(`/order/${order._id}`)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default Orders;

const OrderRow = ({ order, onClick }: { order: IOrder; onClick: () => void }) => {
  const cfg = STATUS_CONFIG[order.status] || { label: order.status, color: "#64748b", bg: "#f8fafc", emoji: "📦" };

  return (
    <div
      onClick={onClick}
      style={{
        background: "white", borderRadius: "1rem", padding: "1rem 1.25rem",
        boxShadow: "0 2px 12px rgba(0,0,0,0.06)", border: "1px solid #f1f5f9",
        cursor: "pointer", transition: "all 0.2s", display: "flex", gap: "1rem", alignItems: "center",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow = "0 6px 24px rgba(13,148,136,0.12)";
        (e.currentTarget as HTMLElement).style.borderColor = "#ccfbf1";
        (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow = "0 2px 12px rgba(0,0,0,0.06)";
        (e.currentTarget as HTMLElement).style.borderColor = "#f1f5f9";
        (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
      }}
    >
      <span style={{
        width: 44, height: 44, borderRadius: "0.75rem",
        background: cfg.bg, display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: "1.3rem", flexShrink: 0,
      }}>
        {cfg.emoji}
      </span>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.3rem" }}>
          <p style={{ margin: 0, fontWeight: 700, fontSize: "0.875rem", color: "#1e293b" }}>
            Order #{order._id.slice(-6).toUpperCase()}
          </p>
          <span style={{
            padding: "0.2rem 0.6rem", borderRadius: "9999px",
            fontSize: "0.7rem", fontWeight: 700,
            background: cfg.bg, color: cfg.color,
          }}>
            {cfg.label}
          </span>
        </div>
        <p style={{ margin: "0 0 0.3rem", fontSize: "0.8rem", color: "#94a3b8", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {order.items.map((item, i) => `${item.name} ×${item.quauntity}${i < order.items.length - 1 ? ", " : ""}`).join("")}
        </p>
        <p style={{ margin: 0, fontSize: "0.85rem", fontWeight: 700, color: "#0d9488" }}>₹{order.totalAmount}</p>
      </div>
    </div>
  );
};
