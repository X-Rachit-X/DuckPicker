import { useParams } from "react-router-dom";
import { useSocket } from "../context/SocketContext";
import { useEffect, useState } from "react";
import type { IOrder } from "../types";
import axios from "axios";
import { restaurantService } from "../main";
import UserOrderMap from "../components/UserOrderMap";
import { BiMapPin, BiPhone } from "react-icons/bi";

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; emoji: string }> = {
  placed:          { label: "Order Placed",       color: "#854d0e", bg: "#fefce8", emoji: "📋" },
  accepted:        { label: "Accepted",           color: "#9a3412", bg: "#fff7ed", emoji: "✅" },
  preparing:       { label: "Being Prepared",     color: "#1e40af", bg: "#eff6ff", emoji: "👨‍🍳" },
  ready_for_rider: { label: "Ready for Pickup",   color: "#3730a3", bg: "#eef2ff", emoji: "🍱" },
  rider_assigned:  { label: "Rider Assigned",     color: "#5b21b6", bg: "#f5f3ff", emoji: "🏍️" },
  picked_up:       { label: "On the Way",         color: "#86198f", bg: "#fdf4ff", emoji: "🚀" },
  delivered:       { label: "Delivered",          color: "#15803d", bg: "#f0fdf4", emoji: "🎉" },
  cancelled:       { label: "Cancelled",          color: "#dc2626", bg: "#fef2f2", emoji: "❌" },
};

const OrderPage = () => {
  const { id } = useParams();
  const { socket } = useSocket();
  const [order, setOrder] = useState<IOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [riderLocation, setRiderLocation] = useState<[number, number] | null>(null);

  const fetchOrder = async () => {
    try {
      const { data } = await axios.get(`${restaurantService}/api/order/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setOrder(data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrder(); }, [id]);

  useEffect(() => {
    if (!socket) return;
    const onOrderUpdate = () => fetchOrder();
    socket.on("order:update", onOrderUpdate);
    socket.on("order:rider_assigned", onOrderUpdate);
    return () => {
      socket.off("order:update", onOrderUpdate);
      socket.off("order:rider_assigned", onOrderUpdate);
    };
  }, [socket]);

  useEffect(() => {
    if (!socket || !id) return;
    socket.emit("join", `user:${id}`);
    return () => { socket.emit("leave", `user:${id}`); };
  }, [socket, id]);

  useEffect(() => {
    if (!socket) return;
    const onRiderLocation = ({ latitude, longitude }: any) => {
      setRiderLocation([latitude, longitude]);
    };
    socket.on("rider:location", onRiderLocation);
    return () => { socket.off("rider:location", onRiderLocation); };
  }, [socket]);

  if (loading) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "1rem" }}>
        <div className="dp-float" style={{ fontSize: "3rem" }}>🦆</div>
        <p style={{ color: "#64748b", fontSize: "0.9rem" }}>Loading your order...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "#94a3b8" }}>Order not found</p>
      </div>
    );
  }

  const cfg = STATUS_CONFIG[order.status] || { label: order.status, color: "#64748b", bg: "#f8fafc", emoji: "📦" };

  const sectionStyle: React.CSSProperties = {
    background: "white", borderRadius: "1rem",
    boxShadow: "0 2px 12px rgba(0,0,0,0.06)", border: "1px solid #f1f5f9",
    overflow: "hidden",
  };

  return (
    <div style={{ maxWidth: 680, margin: "0 auto", padding: "1.5rem 1rem 3rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
      {/* Header */}
      <div>
        <h1 style={{
          fontSize: "1.5rem", fontWeight: 800, color: "#0f172a",
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          letterSpacing: "-0.03em", margin: "0 0 0.5rem",
        }}>
          Order #{order._id.slice(-6).toUpperCase()}
        </h1>

        {/* Status banner */}
        <div style={{
          display: "flex", alignItems: "center", gap: "0.75rem",
          padding: "0.875rem 1.25rem", borderRadius: "0.875rem",
          background: cfg.bg, border: `1.5px solid ${cfg.color}22`,
        }}>
          <span style={{ fontSize: "1.5rem" }}>{cfg.emoji}</span>
          <div>
            <p style={{ margin: "0 0 0.1rem", fontWeight: 700, fontSize: "0.9rem", color: cfg.color }}>
              {cfg.label}
            </p>
            <p style={{ margin: 0, fontSize: "0.775rem", color: "#94a3b8" }}>
              From {order.restaurantName}
            </p>
          </div>
        </div>
      </div>

      {/* Items */}
      <div style={sectionStyle}>
        <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid #f1f5f9" }}>
          <h2 style={{ margin: 0, fontWeight: 700, fontSize: "0.9rem", color: "#0f172a" }}>Items Ordered</h2>
        </div>
        <div style={{ padding: "1rem 1.25rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          {order.items.map((item, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.875rem" }}>
              <span style={{ color: "#475569" }}>{item.name} × {item.quauntity}</span>
              <span style={{ fontWeight: 600, color: "#1e293b" }}>₹{item.price * item.quauntity}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Delivery address */}
      <div style={sectionStyle}>
        <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid #f1f5f9" }}>
          <h2 style={{ margin: 0, fontWeight: 700, fontSize: "0.9rem", color: "#0f172a" }}>Delivery Address</h2>
        </div>
        <div style={{ padding: "1rem 1.25rem", display: "flex", flexDirection: "column", gap: "0.35rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <BiMapPin size={14} style={{ color: "#0d9488", flexShrink: 0 }} />
            <p style={{ margin: 0, fontSize: "0.875rem", color: "#475569" }}>{order.deliveryAddress.fromattedAddress}</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <BiPhone size={14} style={{ color: "#94a3b8", flexShrink: 0 }} />
            <p style={{ margin: 0, fontSize: "0.875rem", color: "#64748b" }}>{order.deliveryAddress.mobile}</p>
          </div>
        </div>
      </div>

      {/* Bill */}
      <div style={sectionStyle}>
        <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid #f1f5f9" }}>
          <h2 style={{ margin: 0, fontWeight: 700, fontSize: "0.9rem", color: "#0f172a" }}>Bill Summary</h2>
        </div>
        <div style={{ padding: "1rem 1.25rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          {[
            { label: "Subtotal", value: `₹${order.subtotal}` },
            { label: "Delivery Fee", value: `₹${order.deliveryFee}` },
            { label: "Platform Fee", value: `₹${order.platfromFee}` },
          ].map(({ label, value }) => (
            <div key={label} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem" }}>
              <span style={{ color: "#64748b" }}>{label}</span>
              <span style={{ color: "#1e293b" }}>{value}</span>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: "1rem", paddingTop: "0.625rem", borderTop: "2px dashed #f1f5f9", color: "#0f172a" }}>
            <span>Total</span>
            <span style={{ color: "#0d9488" }}>₹{order.totalAmount}</span>
          </div>
          <div style={{ display: "flex", gap: "1rem", paddingTop: "0.5rem" }}>
            <span style={{
              padding: "0.2rem 0.625rem", borderRadius: "9999px", fontSize: "0.72rem", fontWeight: 700,
              background: "#f8fafc", color: "#64748b", border: "1px solid #e2e8f0",
              textTransform: "capitalize",
            }}>
              💳 {order.paymentMethod}
            </span>
            <span style={{
              padding: "0.2rem 0.625rem", borderRadius: "9999px", fontSize: "0.72rem", fontWeight: 700,
              background: order.paymentStatus === "paid" ? "#f0fdf4" : "#fefce8",
              color: order.paymentStatus === "paid" ? "#15803d" : "#854d0e",
              border: `1px solid ${order.paymentStatus === "paid" ? "#bbf7d0" : "#fde68a"}`,
            }}>
              {order.paymentStatus === "paid" ? "✓ Paid" : "⏳ Pending"}
            </span>
          </div>
        </div>
      </div>

      {/* Live map */}
      {(order.status === "rider_assigned" || order.status === "picked_up") && (
        riderLocation ? (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.625rem" }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#10b981", boxShadow: "0 0 0 3px rgba(16,185,129,0.2)", animation: "dp-pulse-glow 2s infinite" }} />
              <p style={{ margin: 0, fontWeight: 700, fontSize: "0.875rem", color: "#0f172a" }}>
                Live Rider Tracking
              </p>
            </div>
            <UserOrderMap
              riderLocation={riderLocation}
              deliveryLocation={[order.deliveryAddress.latitude!, order.deliveryAddress.longitude!]}
            />
          </div>
        ) : (
          <div style={{
            background: "white", borderRadius: "1rem", padding: "1.5rem",
            textAlign: "center", border: "1px solid #f1f5f9",
            boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
          }}>
            <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>📍</div>
            <p style={{ margin: 0, color: "#94a3b8", fontSize: "0.875rem" }}>
              Waiting for rider's live location...
            </p>
          </div>
        )
      )}
    </div>
  );
};

export default OrderPage;
