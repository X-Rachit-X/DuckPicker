import { useNavigate, useParams } from "react-router-dom";
import { useAppData } from "../context/AppContext";
import { useEffect } from "react";
import { BiCheckCircle, BiArrowBack } from "react-icons/bi";
import { BsArrowRight } from "react-icons/bs";

const PaymentSuccess = () => {
  const { paymentId } = useParams<{ paymentId: string }>();
  const navigate = useNavigate();
  const { fetchCart } = useAppData();

  useEffect(() => { fetchCart(); }, []);

  return (
    <div style={{
      minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center",
      padding: "1rem",
      background: "linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 50%, #fffbeb 100%)",
    }}>
      <div
        className="dp-bounce-in"
        style={{
          width: "100%", maxWidth: 440,
          background: "rgba(255,255,255,0.92)",
          backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
          borderRadius: "1.5rem", padding: "2.5rem 2rem",
          boxShadow: "0 20px 60px rgba(16,185,129,0.15)",
          border: "1px solid rgba(255,255,255,0.8)",
          textAlign: "center",
          display: "flex", flexDirection: "column", gap: "1.25rem", alignItems: "center",
        }}
      >
        {/* Checkmark */}
        <div style={{
          width: 80, height: 80, borderRadius: "50%",
          background: "linear-gradient(135deg, #10b981, #059669)",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 8px 32px rgba(16,185,129,0.35)",
        }}>
          <BiCheckCircle size={44} color="white" />
        </div>

        <div>
          <h1 style={{
            fontSize: "1.6rem", fontWeight: 800, color: "#0f172a",
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            letterSpacing: "-0.03em", margin: "0 0 0.5rem",
          }}>
            Payment Successful! 🎉
          </h1>
          <p style={{ color: "#64748b", margin: 0, fontSize: "0.9rem" }}>
            Your DuckPicker order has been placed. Get ready to feast!
          </p>
        </div>

        {paymentId && (
          <div style={{
            background: "#f8fafc", borderRadius: "0.875rem", padding: "0.875rem",
            width: "100%", border: "1px solid #e2e8f0",
          }}>
            <p style={{ margin: "0 0 0.3rem", fontSize: "0.75rem", color: "#94a3b8", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>
              Payment ID
            </p>
            <p style={{ margin: 0, fontFamily: "monospace", fontSize: "0.8rem", color: "#475569", wordBreak: "break-all" }}>
              {paymentId}
            </p>
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem", width: "100%" }}>
          <button
            onClick={() => navigate("/orders")}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
              width: "100%", padding: "0.875rem", borderRadius: "0.875rem",
              border: "none", cursor: "pointer", fontFamily: "inherit",
              background: "linear-gradient(135deg, #0d9488, #0f766e)",
              color: "white", fontWeight: 700, fontSize: "0.9rem",
              boxShadow: "0 4px 16px rgba(13,148,136,0.35)",
            }}
          >
            Track Your Order <BsArrowRight size={16} />
          </button>
          <button
            onClick={() => navigate("/")}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
              width: "100%", padding: "0.875rem", borderRadius: "0.875rem",
              border: "1.5px solid #e2e8f0", cursor: "pointer", fontFamily: "inherit",
              background: "white", color: "#475569", fontWeight: 600, fontSize: "0.9rem",
            }}
          >
            <BiArrowBack size={16} /> Order More
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
