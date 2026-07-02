import { Link, useLocation, useSearchParams } from "react-router-dom";
import { useAppData } from "../context/AppContext";
import { useEffect, useState } from "react";
import { CgShoppingCart } from "react-icons/cg";
import { BiMapPin, BiSearch, BiUser } from "react-icons/bi";

const Navbar = () => {
  const { isAuth, city, quauntity } = useAppData();
  const currLocation = useLocation();
  const isHomePage = currLocation.pathname === "/";

  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (search) {
        setSearchParams({ search });
      } else {
        setSearchParams({});
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        background: scrolled ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,0.98)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderBottom: scrolled ? "1px solid #e2e8f0" : "1px solid transparent",
        transition: "all 0.3s cubic-bezier(0.4,0,0.2,1)",
        boxShadow: scrolled ? "0 4px 24px rgba(0,0,0,0.06)" : "none",
      }}
    >
      {/* Main nav row */}
      <div
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          padding: "0 1rem",
          height: 64,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
        }}
      >
        {/* Logo */}
        <Link
          to="/"
          style={{ display: "flex", alignItems: "center", gap: "0.5rem", textDecoration: "none" }}
        >
          <span
            style={{
              fontSize: "1.75rem",
              lineHeight: 1,
              filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.1))",
            }}
            className="dp-float"
          >
            🦆
          </span>
          <span
            style={{
              fontSize: "1.35rem",
              fontWeight: 800,
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              background: "linear-gradient(135deg, #0d9488, #14b8a6)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              letterSpacing: "-0.03em",
            }}
          >
            DuckPicker
          </span>
        </Link>

        {/* Right actions */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          {/* Cart */}
          <Link
            to="/cart"
            style={{ position: "relative", textDecoration: "none", display: "flex" }}
          >
            <span
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 40,
                height: 40,
                borderRadius: "0.75rem",
                background: "#f0fdfa",
                border: "1.5px solid #ccfbf1",
                transition: "all 0.2s",
                cursor: "pointer",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = "#ccfbf1";
                (e.currentTarget as HTMLElement).style.transform = "scale(1.05)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = "#f0fdfa";
                (e.currentTarget as HTMLElement).style.transform = "scale(1)";
              }}
            >
              <CgShoppingCart style={{ width: 20, height: 20, color: "#0d9488" }} />
            </span>
            {quauntity > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: -6,
                  right: -6,
                  width: 20,
                  height: 20,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "9999px",
                  background: "linear-gradient(135deg, #f59e0b, #d97706)",
                  color: "white",
                  fontSize: "0.65rem",
                  fontWeight: 700,
                  boxShadow: "0 2px 8px rgba(245,158,11,0.5)",
                  animation: "dp-bounce-in 0.3s ease both",
                }}
              >
                {quauntity}
              </span>
            )}
          </Link>

          {/* Account / Login */}
          {isAuth ? (
            <Link
              to="/account"
              style={{ textDecoration: "none" }}
            >
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  padding: "0.45rem 0.9rem",
                  borderRadius: "0.75rem",
                  background: "linear-gradient(135deg, #0d9488, #0f766e)",
                  color: "white",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  boxShadow: "0 4px 12px rgba(13,148,136,0.3)",
                  transition: "all 0.2s",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.boxShadow = "0 6px 20px rgba(13,148,136,0.45)";
                  (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 12px rgba(13,148,136,0.3)";
                  (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
                }}
              >
                <BiUser size={14} />
                Account
              </span>
            </Link>
          ) : (
            <Link to="/Login" style={{ textDecoration: "none" }}>
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  padding: "0.45rem 0.9rem",
                  borderRadius: "0.75rem",
                  border: "1.5px solid #0d9488",
                  color: "#0d9488",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  transition: "all 0.2s",
                  cursor: "pointer",
                  background: "transparent",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "#f0fdfa";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "transparent";
                }}
              >
                Sign In
              </span>
            </Link>
          )}
        </div>
      </div>

      {/* Search bar — only on home */}
      {isHomePage && (
        <div
          style={{
            borderTop: "1px solid #f1f5f9",
            padding: "0.6rem 1rem",
            background: "rgba(248,250,252,0.8)",
          }}
        >
          <div
            style={{
              maxWidth: 1280,
              margin: "0 auto",
              display: "flex",
              alignItems: "center",
              background: "white",
              borderRadius: "0.875rem",
              border: "1.5px solid #e2e8f0",
              overflow: "hidden",
              boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
              transition: "border-color 0.2s, box-shadow 0.2s",
            }}
            onFocusCapture={(e) => {
              (e.currentTarget as HTMLElement).style.borderColor = "#14b8a6";
              (e.currentTarget as HTMLElement).style.boxShadow = "0 0 0 3px rgba(20,184,166,0.12)";
            }}
            onBlurCapture={(e) => {
              (e.currentTarget as HTMLElement).style.borderColor = "#e2e8f0";
              (e.currentTarget as HTMLElement).style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)";
            }}
          >
            {/* Location pill */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.4rem",
                padding: "0.5rem 0.75rem",
                borderRight: "1.5px solid #f1f5f9",
                flexShrink: 0,
                maxWidth: 180,
              }}
            >
              <BiMapPin style={{ color: "#0d9488", flexShrink: 0, width: 14, height: 14 }} />
              <span
                style={{
                  fontSize: "0.78rem",
                  color: "#475569",
                  fontWeight: 500,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {city}
              </span>
            </div>

            {/* Search input */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                flex: 1,
                padding: "0.5rem 0.75rem",
              }}
            >
              <BiSearch style={{ color: "#94a3b8", flexShrink: 0, width: 15, height: 15 }} />
              <input
                type="text"
                placeholder="Search restaurants, cuisines..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  flex: 1,
                  border: "none",
                  outline: "none",
                  fontSize: "0.85rem",
                  color: "#1e293b",
                  background: "transparent",
                  fontFamily: "inherit",
                }}
              />
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
