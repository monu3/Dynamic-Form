import { useEffect, useState } from "react";
import { useApp } from "../store/store.js";
import { API } from "../lib/api.js";
import { Icon, Logo } from "../lib/icons.jsx";
import Register from "./Register.jsx";

const CHIPS = [
  ["date field", "92px", "6%", -4, 0],
  ["upload", "88px", "58%", 3, 1.2],
  ["signature", "90px", "14%", -3, 0.6],
  ["rating ★", "90px", "74%", 2, 1.8],
  ["qr code", "90px", "88%", -5, 0.3],
  ["switch", "90px", "38%", 4, 2.2],
  ["address", "92px", "3%", 2, 2.8],
];

const DEMO = [
  ["⚡ super@fomo.app / super123", "super@fomo.app", "super123"],
  ["🎨 avery@studio.co / demo123", "avery@studio.co", "demo123"],
  ["📋 noah@coastal.io / demo123", "noah@coastal.io", "demo123"],
  ["🚫 leo@bright.co (suspended)", "leo@bright.co", "demo123"],
];

export default function Login() {
  const app = useApp();
  const [mode, setMode] = useState(app.state.authMode === "register" ? "register" : "login");
  const [tabRole, setTabRole] = useState(app.state.tabRole);
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [busy, setBusy] = useState(false);
  const [needsVerify, setNeedsVerify] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    const verified = new URLSearchParams(location.search).get("verified");
    if (!verified) return;
    app.toast(
      verified === "1" ? "Email verified — you can sign in now." : "That verification link is invalid or expired.",
      verified === "1" ? "ok" : "err",
    );
    history.replaceState(null, "", "/login");
  }, [app]);

  const resend = async () => {
    const em = email.trim();
    if (!em || resending) return;
    setResending(true);
    try {
      await API.resendVerification(em);
      app.toast("Verification email sent");
    } catch (e) {
      app.toast(e.message || "Could not resend the email", "err");
    } finally {
      setResending(false);
    }
  };

  const doLogin = async () => {
    const em = email.trim();
    const pw = pass;
    if (!em || !pw) {
      app.toast("Enter email and password", "err");
      return;
    }
    setBusy(true);
    try {
      await app.login(em, pw);
    } catch (e) {
      setNeedsVerify(e.status === 403);
      app.toast(
        e.status === 401
          ? "Wrong email or password"
          : e.message || "Login failed",
        "err",
      );
      setBusy(false);
    }
  };

  return (
    <div className="login">
      <div className="lg-chips" aria-hidden="true">
        {CHIPS.map((c) => (
          <span
            key={c[0]}
            className="fchip"
            style={{
              top: c[1],
              left: c[2],
              "--r": c[3] + "deg",
              animationDelay: c[4] + "s",
            }}
          >
            <Icon name="plus" size={11} /> {c[0]}
          </span>
        ))}
      </div>
      <div className="lg-grid">
        <div>
          <div className="row" style={{ gap: 10, alignItems: "center" }}>
            <Logo />
            <span style={{ font: "800 18px 'Bricolage Grotesque'" }}>
              FOMO
            </span>
            <span className="chip mono" style={{ marginLeft: 6 }}>
              FORM STUDIO v1.0
            </span>
          </div>
          <h1 className="lg-h1">
            Build it.
            <br />
            Brand it.
            <br />
            <em>Share it.</em>
          </h1>
          <p className="lg-sub">
            The form studio for teams in Nepal — <b>24 field types</b>, file and
            signature uploads, delivery by <b>link or QR</b>, and a public URL
            that carries your organization’s name.
          </p>
          <div className="demo">
            <div className="demo-card">
              <div className="demo-h">
                <span
                  className="mono"
                  style={{
                    fontSize: 10.5,
                    letterSpacing: ".14em",
                    color: "var(--mut)",
                  }}
                >
                  LIVE · FEEDBACK PULSE
                </span>
                <span className="bdg bdg-live" style={{ fontSize: 9 }}>
                  Collecting
                </span>
              </div>
              <div className="demo-b">
                <div>
                  <span className="lbl">Email</span>
                  <div className="demo-inp">
                    <span className="typing">hey@studio.co</span>
                  </div>
                </div>
                <div>
                  <span className="lbl">How was the support ticket?</span>
                  <div className="demo-row">
                    <span className="demo-opt">
                      <span className="dot">
                        <i style={{ animationDelay: "5.9s" }} />
                      </span>
                      Mixed
                    </span>
                    <span className="demo-opt sel">
                      <span className="dot">
                        <i style={{ animationDelay: ".35s" }} />
                      </span>
                      Great
                    </span>
                    <span className="demo-opt">
                      <span className="dot">
                        <i />
                      </span>
                      Poor
                    </span>
                  </div>
                </div>
                <div>
                  <span className="lbl">Rate the experience</span>
                  <div className="demo-row" style={{ gap: 2 }}>
                    {[0, 1, 2, 3, 4].map((i) => (
                      <span className="dstar" key={i}>
                        <svg
                          style={{ animationDelay: 0.5 + i * 0.13 + "s" }}
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.6"
                        >
                          <path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" />
                        </svg>
                      </span>
                    ))}
                  </div>
                </div>
                <div className="demo-row">
                  <span className="demo-opt" style={{ padding: "8px 14px" }}>
                    <span className="dot" style={{ borderRadius: 4 }}>
                      <i style={{ animationDelay: "1.6s" }} />
                    </span>
                    <span style={{ fontWeight: 600 }}>
                      Notify me of the fix
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div>
          {mode === "register" ? (
            <Register
              onBack={() => {
                setMode("login");
                app.openAuth("login");
              }}
            />
          ) : (
          <div className="lg-auth">
            <div className="tabs">
              <button
                className={"tab " + (tabRole === "admin" ? "on" : "")}
                onClick={() => setTabRole("admin")}
              >
                <Icon name="users" size={15} /> Admin
              </button>
              <button
                className={"tab " + (tabRole === "super" ? "on" : "")}
                onClick={() => setTabRole("super")}
              >
                <Icon name="crown" size={15} /> Superuser
              </button>
            </div>
            <div className="fld">
              <label className="lbl">Email</label>
              <input
                className="inp"
                id="lgEmail"
                type="email"
                placeholder="you@company.com"
                autoComplete="off"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter")
                    document.getElementById("lgPass")?.focus();
                }}
              />
            </div>
            <div className="fld">
              <label className="lbl">Password</label>
              <input
                className="inp"
                id="lgPass"
                type="password"
                placeholder="••••••••"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") doLogin();
                }}
              />
            </div>
            <button
              className="btn btn-dark"
              id="lgBtn"
              disabled={busy}
              style={{
                width: "100%",
                justifyContent: "center",
                padding: 13,
                marginTop: 18,
                fontSize: 15,
              }}
              onClick={doLogin}
            >
              {busy ? (
                <>
                  <span className="spin" /> Verifying…
                </>
              ) : (
                <>
                  Sign in <Icon name="chev" size={15} />
                </>
              )}
            </button>
            {needsVerify ? (
              <button
                className="btn btn-ghost"
                style={{ width: "100%", justifyContent: "center", marginTop: 10 }}
                disabled={resending}
                onClick={resend}
              >
                {resending ? "Sending…" : "Resend verification email"}
              </button>
            ) : null}
            <button
              className="btn btn-ghost"
              style={{ width: "100%", justifyContent: "center", marginTop: 10 }}
              onClick={() => {
                setMode("register");
                app.openAuth("register");
              }}
            >
              Create an account <Icon name="plus" size={14} />
            </button>
            <div className="lg-demo-chips">
              {DEMO.map((d) => (
                <span
                  key={d[1]}
                  className="dchip"
                  onClick={() => {
                    setEmail(d[1]);
                    setPass(d[2]);
                  }}
                >
                  {d[0]}
                </span>
              ))}
            </div>
            <div className="lg-foot">
              <Icon name="lock" size={12} /> SECURE SESSION — DATA IS STORED IN
              POSTGRES VIA THE EXPRESS API.
            </div>
          </div>
          )}
        </div>
      </div>
    </div>
  );
}
