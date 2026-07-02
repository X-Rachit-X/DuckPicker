import { useEffect, useRef, useState } from "react";
import type { IOrder } from "../types";
import { useSocket } from "../context/SocketContext";
import audio from "../assets/quack.mp3";
import axios from "axios";
import { restaurantService } from "../main";
import OrderCard from "./OrderCard";

const ACTIVE_STATUSES = ["placed", "accepted", "preparing", "ready_for_rider", "rider_assigned", "picked_up"];

const RestaurantOrders = ({ restaurantId }: { restaurantId: string }) => {
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const { socket } = useSocket();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio(audio);
    audioRef.current.load();
  }, []);

  const unlockAudio = () => {
    if (audioRef.current) {
      audioRef.current.play()
        .then(() => {
          audioRef.current!.pause();
          audioRef.current!.currentTime = 0;
          setAudioUnlocked(true);
        })
        .catch((err) => console.log("Failed to unlock audio:", err));
    }
  };

  const fetchOrders = async () => {
    try {
      const { data } = await axios.get(`${restaurantService}/api/order/restaurant/${restaurantId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setOrders(data.orders || []);
    } catch (error) { console.log(error); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(); }, [restaurantId]);

  useEffect(() => {
    if (!socket) return;
    const onNewOrder = () => {
      if (audioUnlocked && audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }
      fetchOrders();
    };
    socket.on("order:new", onNewOrder);
    return () => { socket.off("order:new", onNewOrder); };
  }, [socket, audioUnlocked]);

  useEffect(() => {
    if (!socket) return;
    socket.on("order:rider_assigned", fetchOrders);
    return () => { socket.off("order:rider_assigned", fetchOrders); };
  }, [socket]);

  const activeOrders = orders.filter((o) => ACTIVE_STATUSES.includes(o.status));
  const completedOrders = orders.filter((o) => !ACTIVE_STATUSES.includes(o.status));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {/* Sound notification banner */}
      {!audioUnlocked && (
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          background: "white", borderRadius: "0.875rem", padding: "1rem 1.25rem",
          boxShadow: "0 2px 10px rgba(0,0,0,0.06)", border: "1px solid #dbeafe",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <span style={{ fontSize: "1.25rem" }}>🔔</span>
            <div>
              <p style={{ margin: "0 0 0.1rem", fontWeight: 600, fontSize: "0.875rem", color: "#1e40af" }}>
                Enable Order Alerts
              </p>
              <p style={{ margin: 0, fontSize: "0.775rem", color: "#93c5fd" }}>
                Get sound notifications for new orders
              </p>
            </div>
          </div>
          <button
            onClick={unlockAudio}
            style={{
              padding: "0.5rem 1rem", borderRadius: "0.625rem",
              background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
              color: "white", border: "none", cursor: "pointer",
              fontWeight: 600, fontSize: "0.8rem", fontFamily: "inherit",
            }}
          >
            Enable
          </button>
        </div>
      )}

      {loading ? (
        <p style={{ color: "#94a3b8", fontSize: "0.875rem" }}>Loading orders...</p>
      ) : (
        <>
          {/* Active orders */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#10b981", boxShadow: "0 0 0 3px rgba(16,185,129,0.2)" }} />
              <h3 style={{ margin: 0, fontSize: "0.9rem", fontWeight: 700, color: "#0f172a" }}>
                Active Orders ({activeOrders.length})
              </h3>
            </div>
            {activeOrders.length === 0 ? (
              <p style={{ color: "#94a3b8", fontSize: "0.85rem", margin: 0 }}>No active orders</p>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "0.75rem" }}>
                {activeOrders.map((order) => (
                  <OrderCard key={order._id} order={order} onStatusUpdate={fetchOrders} />
                ))}
              </div>
            )}
          </div>

          {/* Completed orders */}
          <div>
            <h3 style={{ margin: "0 0 0.75rem", fontSize: "0.9rem", fontWeight: 700, color: "#64748b" }}>
              Completed Orders ({completedOrders.length})
            </h3>
            {completedOrders.length === 0 ? (
              <p style={{ color: "#94a3b8", fontSize: "0.85rem", margin: 0 }}>No completed orders yet</p>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "0.75rem" }}>
                {completedOrders.map((order) => (
                  <OrderCard key={order._id} order={order} onStatusUpdate={fetchOrders} />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default RestaurantOrders;
