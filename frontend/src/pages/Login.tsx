import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../main";
import toast from "react-hot-toast";
import { useGoogleLogin } from "@react-oauth/google";
import { FcGoogle } from "react-icons/fc";
import { useAppData } from "../context/AppContext";

const Login = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setUser, setIsAuth } = useAppData();

  const responseGoogle = async (authResult: any) => {
    setLoading(true);
    try {
      const result = await axios.post(`${authService}/api/auth/login`, {
        code: authResult["code"],
      });
      localStorage.setItem("token", result.data.token);
      toast.success(result.data.message);
      setLoading(false);
      setUser(result.data.user);
      setIsAuth(true);
      navigate("/");
    } catch (error) {
      console.log(error);
      toast.error("Problem while signing in");
      setLoading(false);
    }
  };

  const googleLogin = useGoogleLogin({
    onSuccess: responseGoogle,
    onError: responseGoogle,
    flow: "auth-code",
  });

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        background: "linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 30%, #fff7ed 70%, #fffbeb 100%)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background decorative circles */}
      <div style={{
        position: "absolute", top: -80, right: -80,
        width: 320, height: 320, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(13,148,136,0.12) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />
      <div style={{
        position: "absolute", bottom: -60, left: -60,
        width: 280, height: 280, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(245,158,11,0.10) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />

      {/* Card */}
      <div
        className="dp-slide-up"
        style={{
          width: "100%",
          maxWidth: 400,
          background: "rgba(255,255,255,0.92)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderRadius: "1.5rem",
          border: "1px solid rgba(255,255,255,0.8)",
          boxShadow: "0 20px 60px rgba(0,0,0,0.10), 0 8px 24px rgba(13,148,136,0.08)",
          padding: "2.5rem 2rem",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "1.5rem",
        }}
      >
        {/* Logo */}
        <div style={{ textAlign: "center" }}>
          <div
            className="dp-float"
            style={{ fontSize: "4rem", lineHeight: 1, marginBottom: "0.75rem" }}
          >
            🦆
          </div>
          <h1
            style={{
              fontSize: "2rem",
              fontWeight: 800,
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              background: "linear-gradient(135deg, #0d9488, #14b8a6)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              letterSpacing: "-0.04em",
              margin: 0,
            }}
          >
            DuckPicker
          </h1>
          <p style={{ margin: "0.4rem 0 0", color: "#64748b", fontSize: "0.9rem" }}>
            Quack, order, delivered. 🍔
          </p>
        </div>

        {/* Divider */}
        <div style={{
          width: "100%",
          borderTop: "1px dashed #e2e8f0",
        }} />

        {/* CTA */}
        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "1rem" }}>
          <p style={{
            textAlign: "center",
            fontSize: "0.9rem",
            color: "#475569",
            fontWeight: 500,
            margin: 0,
          }}>
            Sign in to start ordering
          </p>

          <button
            onClick={() => googleLogin()}
            disabled={loading}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.75rem",
              width: "100%",
              padding: "0.875rem 1.5rem",
              borderRadius: "0.875rem",
              border: "1.5px solid #e2e8f0",
              background: "white",
              cursor: loading ? "not-allowed" : "pointer",
              fontSize: "0.9rem",
              fontWeight: 600,
              color: "#1e293b",
              fontFamily: "inherit",
              transition: "all 0.2s",
              boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
              opacity: loading ? 0.7 : 1,
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 16px rgba(0,0,0,0.1)";
                (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)";
                (e.currentTarget as HTMLElement).style.borderColor = "#cbd5e1";
              }
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.boxShadow = "0 2px 8px rgba(0,0,0,0.06)";
              (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
              (e.currentTarget as HTMLElement).style.borderColor = "#e2e8f0";
            }}
          >
            <FcGoogle size={20} />
            {loading ? "Signing in..." : "Continue with Google"}
          </button>
        </div>

        {/* Terms */}
        <p style={{
          textAlign: "center",
          fontSize: "0.72rem",
          color: "#94a3b8",
          lineHeight: 1.5,
          margin: 0,
        }}>
          By continuing, you agree to our{" "}
          <span style={{ color: "#0d9488", cursor: "pointer" }}>Terms of Service</span>{" "}
          &{" "}
          <span style={{ color: "#0d9488", cursor: "pointer" }}>Privacy Policy</span>
        </p>
      </div>
    </div>
  );
};

export default Login;
