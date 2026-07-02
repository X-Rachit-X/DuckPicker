import { useEffect, useState } from "react";
import { useAppData } from "../context/AppContext";
import { useSocket } from "../context/SocketContext";
import axios from "axios";
import { riderService } from "../main";
import toast from "react-hot-toast";
import { BiUpload, BiWifi } from "react-icons/bi";
import type { IOrder } from "../types";
import audio from "../assets/faaah.mp3";
import RiderOrderRequest from "../components/RiderOrderRequest";
import RiderCurrentOrder from "../components/RiderCurrentOrder";
import RiderOrderMap from "../components/RiderOrderMap";
import { useRef } from "react";

interface IRider {
  _id: string;
  phoneNumber: string;
  aadharNumber: string;
  drivingLicenseNumber: string;
  picture: string;
  isVerified: boolean;
  isAvailble: boolean;
}

const RiderDashboard = () => {
  const { user } = useAppData();
  const { socket } = useSocket();
  const [profile, setProfile] = useState<IRider | null>(null);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [incomingOrders, setIncomingOrders] = useState<string[]>([]);
  const [currentOrder, setCurrentOrder] = useState<IOrder | null>(null);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio(audio);
    audioRef.current.preload = "auto";
  }, []);

  const unlockAudio = async () => {
    try {
      if (!audioRef.current) return;
      await audioRef.current.play();
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setAudioUnlocked(true);
      toast.success("Sound enabled 🔔");
    } catch { toast.error("Tap again to enable sound"); }
  };

  useEffect(() => {
    if (!socket) return;
    const onOrderAvailable = ({ orderId }: { orderId: string }) => {
      setIncomingOrders((prev) => prev.includes(orderId) ? prev : [...prev, orderId]);
      if (audioUnlocked && audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }
      setTimeout(() => setIncomingOrders((prev) => prev.filter((id) => id !== orderId)), 10000);
    };
    socket.on("order:available", onOrderAvailable);
    return () => { socket.off("order:available", onOrderAvailable); };
  }, [socket, audioUnlocked]);

  const fetchProfile = async () => {
    try {
      const { data } = await axios.get(`${riderService}/api/rider/myprofile`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setProfile(data || null);
    } catch { setProfile(null); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (user?.role === "rider") fetchProfile();
    else setLoading(false);
  }, [user]);

  const fetchCurrentOrder = async () => {
    try {
      const { data } = await axios.get(`${riderService}/api/rider/order/current`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setCurrentOrder(data.order);
    } catch { setCurrentOrder(null); }
  };

  useEffect(() => { fetchCurrentOrder(); }, []);

  const toggleAvailability = async () => {
    if (!navigator.geolocation) { toast.error("Location access required"); return; }
    setToggling(true);
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        await axios.patch(`${riderService}/api/rider/toggle`,
          { isAvailble: !profile?.isAvailble, latitude: pos.coords.latitude, longitude: pos.coords.longitude },
          { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
        );
        toast.success(profile?.isAvailble ? "You are now offline" : "You are now online 🟢");
        fetchProfile();
      } catch (error: any) {
        toast.error(error.response.data.message);
      } finally { setToggling(false); }
    });
  };

  const [phoneNumber, setPhoneNumber] = useState("");
  const [aadharNumber, setaadharNumber] = useState("");
  const [drivingLicenseNumber, setDrivingLicenseNumber] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!navigator.geolocation) { toast.error("Location access required"); return; }
    setSubmitting(true);
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const formData = new FormData();
      formData.append("phoneNumber", phoneNumber);
      formData.append("aadharNumber", aadharNumber);
      formData.append("drivingLicenseNumber", drivingLicenseNumber);
      formData.append("latitude", pos.coords.latitude.toString());
      formData.append("longitude", pos.coords.longitude.toString());
      if (image) formData.append("file", image);
      try {
        const { data } = await axios.post(`${riderService}/api/rider/new`, formData, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        toast.success(data.message);
        fetchProfile();
      } catch (error: any) {
        toast.error(error.response.data.message);
      } finally { setSubmitting(false); }
    });
  };

  if (user?.role !== "rider") {
    return (
      <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "#64748b" }}>You are not registered as a rider</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "1rem" }}>
        <div className="dp-float" style={{ fontSize: "3rem" }}>🏍️</div>
        <p style={{ color: "#64748b", fontSize: "0.9rem" }}>Loading rider details...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div style={{
        minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
        padding: "1rem",
        background: "linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 50%, #f8fafc 100%)",
      }}>
        <div
          className="dp-slide-up"
          style={{
            width: "100%", maxWidth: 420,
            background: "rgba(255,255,255,0.92)",
            backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
            borderRadius: "1.5rem", padding: "2rem 1.75rem",
            boxShadow: "0 20px 60px rgba(0,0,0,0.10)",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: "1.75rem" }}>
            <div className="dp-float" style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>🏍️</div>
            <h1 style={{ margin: "0 0 0.3rem", fontSize: "1.25rem", fontWeight: 800, color: "#0f172a", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              Become a Rider
            </h1>
            <p style={{ margin: 0, fontSize: "0.85rem", color: "#64748b" }}>
              Complete your profile to start delivering
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {[
              { value: aadharNumber, onChange: setaadharNumber, placeholder: "Aadhar Number", type: "number" },
              { value: phoneNumber, onChange: setPhoneNumber, placeholder: "Contact Number", type: "number" },
              { value: drivingLicenseNumber, onChange: setDrivingLicenseNumber, placeholder: "Driving License Number", type: "text" },
            ].map(({ value, onChange, placeholder, type }) => (
              <input
                key={placeholder}
                type={type}
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                style={{
                  width: "100%", padding: "0.75rem 1rem", borderRadius: "0.75rem",
                  border: "1.5px solid #e2e8f0", outline: "none", fontSize: "0.875rem",
                  fontFamily: "inherit", transition: "border-color 0.2s",
                }}
                onFocus={(e) => { e.target.style.borderColor = "#0d9488"; e.target.style.boxShadow = "0 0 0 3px rgba(13,148,136,0.1)"; }}
                onBlur={(e) => { e.target.style.borderColor = "#e2e8f0"; e.target.style.boxShadow = "none"; }}
              />
            ))}

            <label style={{
              display: "flex", alignItems: "center", gap: "0.75rem",
              padding: "0.875rem 1rem", borderRadius: "0.75rem",
              border: "1.5px dashed #0d9488", cursor: "pointer",
              background: "#f0fdfa", color: "#0d9488",
            }}>
              <BiUpload size={18} />
              <span style={{ fontSize: "0.875rem", fontWeight: 500 }}>
                {image ? image.name : "Upload your photo"}
              </span>
              <input type="file" accept="image/*" hidden onChange={(e) => setImage(e.target.files?.[0] || null)} />
            </label>

            <button
              onClick={handleSubmit}
              disabled={submitting}
              style={{
                width: "100%", padding: "0.875rem", borderRadius: "0.875rem",
                border: "none", cursor: submitting ? "not-allowed" : "pointer",
                background: "linear-gradient(135deg, #0d9488, #0f766e)",
                color: "white", fontWeight: 700, fontSize: "0.9rem", fontFamily: "inherit",
                boxShadow: "0 4px 16px rgba(13,148,136,0.35)", opacity: submitting ? 0.7 : 1,
              }}
            >
              {submitting ? "Submitting..." : "Submit Profile →"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 520, margin: "0 auto", padding: "1.5rem 1rem 3rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
      {/* Profile card */}
      <div style={{
        borderRadius: "1.25rem", overflow: "hidden",
        boxShadow: "0 4px 24px rgba(0,0,0,0.08)", background: "white",
      }}>
        <div style={{ background: "linear-gradient(135deg, #0d9488, #0f766e)", padding: "1.5rem", textAlign: "center" }}>
          <img
            src={profile.picture}
            style={{ width: 80, height: 80, borderRadius: "50%", objectFit: "cover", border: "3px solid rgba(255,255,255,0.5)", margin: "0 auto 0.75rem" }}
            alt="Rider"
          />
          <p style={{ margin: "0 0 0.2rem", fontWeight: 700, fontSize: "1rem", color: "white" }}>{user?.name}</p>
          <p style={{ margin: "0 0 0.75rem", fontSize: "0.8rem", color: "#99f6e4" }}>{profile.phoneNumber}</p>
          <div style={{ display: "flex", justifyContent: "center", gap: "0.5rem" }}>
            <span style={{
              padding: "0.2rem 0.625rem", borderRadius: "9999px",
              background: profile.isVerified ? "rgba(16,185,129,0.2)" : "rgba(245,158,11,0.2)",
              color: profile.isVerified ? "#6ee7b7" : "#fcd34d",
              fontSize: "0.72rem", fontWeight: 700,
            }}>
              {profile.isVerified ? "✓ Verified" : "⏳ Pending"}
            </span>
            <span style={{
              padding: "0.2rem 0.625rem", borderRadius: "9999px",
              background: profile.isAvailble ? "rgba(16,185,129,0.2)" : "rgba(100,116,139,0.2)",
              color: profile.isAvailble ? "#6ee7b7" : "#94a3b8",
              fontSize: "0.72rem", fontWeight: 700,
            }}>
              {profile.isAvailble ? "● Online" : "○ Offline"}
            </span>
          </div>
        </div>

        <div style={{ padding: "1.25rem" }}>
          <div style={{
            background: "#f0fdfa", borderRadius: "0.75rem", padding: "0.75rem",
            fontSize: "0.8rem", color: "#0f766e", marginBottom: "1rem",
            border: "1px solid #ccfbf1",
          }}>
            🦆 Stay within 500m of a restaurant hotspot before going online to receive orders.
          </div>

          {profile.isVerified && !currentOrder && (
            <button
              onClick={toggleAvailability}
              disabled={toggling}
              style={{
                width: "100%", padding: "0.875rem", borderRadius: "0.875rem",
                border: "none", cursor: toggling ? "not-allowed" : "pointer",
                background: toggling ? "#e2e8f0" : profile.isAvailble
                  ? "linear-gradient(135deg, #475569, #334155)"
                  : "linear-gradient(135deg, #0d9488, #0f766e)",
                color: toggling ? "#94a3b8" : "white",
                fontWeight: 700, fontSize: "0.9rem", fontFamily: "inherit",
                boxShadow: !toggling && !profile.isAvailble ? "0 4px 16px rgba(13,148,136,0.35)" : "none",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
                transition: "all 0.3s",
              }}
            >
              <BiWifi size={18} />
              {toggling ? "Updating..." : profile.isAvailble ? "Go Offline" : "Go Online"}
            </button>
          )}
        </div>
      </div>

      {/* Sound notification */}
      {!audioUnlocked && (
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          background: "white", borderRadius: "1rem", padding: "1rem 1.25rem",
          boxShadow: "0 2px 12px rgba(0,0,0,0.06)", border: "1px solid #dbeafe",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <span style={{ fontSize: "1.5rem" }}>🔔</span>
            <div>
              <p style={{ margin: "0 0 0.1rem", fontWeight: 600, fontSize: "0.875rem", color: "#1e40af" }}>
                Enable Sound Alerts
              </p>
              <p style={{ margin: 0, fontSize: "0.775rem", color: "#93c5fd" }}>
                Get notified when orders arrive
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

      {/* Incoming orders */}
      {profile.isAvailble && incomingOrders.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <h3 style={{
            margin: 0, fontSize: "0.9rem", fontWeight: 700, color: "#0f172a",
            display: "flex", alignItems: "center", gap: "0.5rem",
          }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#f59e0b", display: "inline-block", boxShadow: "0 0 0 3px rgba(245,158,11,0.2)" }} />
            Incoming Orders
          </h3>
          {incomingOrders.map((id) => (
            <RiderOrderRequest
              key={id}
              orderId={id}
              onAccepted={() => { fetchProfile(); fetchCurrentOrder(); }}
            />
          ))}
        </div>
      )}

      {/* Current order */}
      {currentOrder && (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <RiderCurrentOrder order={currentOrder} onStatusUpdate={fetchCurrentOrder} />
          <RiderOrderMap order={currentOrder} />
        </div>
      )}
    </div>
  );
};

export default RiderDashboard;
