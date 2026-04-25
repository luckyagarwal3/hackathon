import { useState, useEffect, useCallback } from "react";

// ─── DESIGN TOKENS ───────────────────────────────────────────────────────────
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0a0a0f;
    --surface: #13131a;
    --surface2: #1c1c26;
    --border: #2a2a3a;
    --accent: #6c63ff;
    --accent2: #ff6b6b;
    --accent3: #00e5a0;
    --text: #f0f0f8;
    --muted: #7a7a9a;
    --font-head: 'Syne', sans-serif;
    --font-body: 'DM Sans', sans-serif;
    --radius: 14px;
    --shadow: 0 8px 40px rgba(0,0,0,0.5);
  }

  body { background: var(--bg); color: var(--text); font-family: var(--font-body); }

  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: var(--bg); }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(18px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes pulse {
    0%,100% { opacity: 1; } 50% { opacity: .5; }
  }
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  @keyframes slideIn {
    from { opacity: 0; transform: translateX(30px); }
    to   { opacity: 1; transform: translateX(0); }
  }
  @keyframes glow {
    0%,100% { box-shadow: 0 0 20px rgba(108,99,255,0.3); }
    50% { box-shadow: 0 0 40px rgba(108,99,255,0.6); }
  }
`;

// ─── INITIAL DATA ─────────────────────────────────────────────────────────────
const INITIAL_GROUPS = [
  { id: 1, subject: "Advanced Calculus", tags: ["Math","Analysis"], description: "Weekly sessions on multivariable calculus and differential equations.", owner: "alice@uni.edu", members: ["alice@uni.edu","bob@uni.edu"], maxSize: 6, schedule: "Mon & Thu 6pm", level: "Advanced", open: true, requests: [] },
  { id: 2, subject: "React & Next.js", tags: ["Web Dev","JavaScript"], description: "Build full-stack apps together. Beginners welcome, we all learn!", owner: "charlie@uni.edu", members: ["charlie@uni.edu"], maxSize: 8, schedule: "Sat 10am", level: "Intermediate", open: true, requests: [] },
  { id: 3, subject: "Organic Chemistry", tags: ["Chemistry","Science"], description: "Reaction mechanisms, synthesis problems, exam prep.", owner: "diana@uni.edu", members: ["diana@uni.edu","eve@uni.edu","frank@uni.edu"], maxSize: 5, schedule: "Tue & Fri 4pm", level: "Intermediate", open: true, requests: [] },
  { id: 4, subject: "Data Structures & Algorithms", tags: ["CS","Interview Prep"], description: "LeetCode grind + CS fundamentals. Daily challenges.", owner: "grace@uni.edu", members: ["grace@uni.edu","henry@uni.edu"], maxSize: 10, schedule: "Daily 8pm", level: "All Levels", open: true, requests: [] },
  { id: 5, subject: "Literary Analysis", tags: ["English","Humanities"], description: "Close reading, essay workshops, literary theory deep dives.", owner: "iris@uni.edu", members: ["iris@uni.edu"], maxSize: 6, schedule: "Wed 5pm", level: "Beginner", open: false, requests: [] },
];

const INITIAL_USERS = {
  "alice@uni.edu":   { name: "Alice Chen",   role: "admin",   avatar: "AC", pw: "pass123" },
  "bob@uni.edu":     { name: "Bob Martin",   role: "student", avatar: "BM", pw: "pass123" },
  "charlie@uni.edu": { name: "Charlie Dev",  role: "student", avatar: "CD", pw: "pass123" },
  "diana@uni.edu":   { name: "Diana Ross",   role: "student", avatar: "DR", pw: "pass123" },
  "eve@uni.edu":     { name: "Eve Torres",   role: "student", avatar: "ET", pw: "pass123" },
  "frank@uni.edu":   { name: "Frank Lee",    role: "student", avatar: "FL", pw: "pass123" },
  "grace@uni.edu":   { name: "Grace Kim",    role: "moderator", avatar: "GK", pw: "pass123" },
  "henry@uni.edu":   { name: "Henry Brown",  role: "student", avatar: "HB", pw: "pass123" },
  "iris@uni.edu":    { name: "Iris Patel",   role: "student", avatar: "IP", pw: "pass123" },
};

const LEVEL_COLORS = { "Beginner":"#00e5a0", "Intermediate":"#6c63ff", "Advanced":"#ff6b6b", "All Levels":"#ffd166" };
const ROLE_COLORS  = { admin:"#ff6b6b", moderator:"#6c63ff", student:"#00e5a0" };

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const canManageGroup = (user, group) =>
  user?.role === "admin" || user?.role === "moderator" || group?.owner === user?.email;
const canDeleteGroup  = (user, group) =>
  user?.role === "admin" || group?.owner === user?.email;
const isAdmin = (user) => user?.role === "admin";
const isMod   = (user) => user?.role === "admin" || user?.role === "moderator";

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

function Badge({ label, color }) {
  return (
    <span style={{
      background: `${color}22`, color, border: `1px solid ${color}44`,
      borderRadius: 99, padding: "2px 10px", fontSize: 11, fontWeight: 600,
      letterSpacing: ".5px", textTransform: "uppercase", whiteSpace: "nowrap"
    }}>{label}</span>
  );
}

function Avatar({ label, size = 36, color = "#6c63ff" }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: `${color}33`, border: `2px solid ${color}66`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "var(--font-head)", fontWeight: 700, fontSize: size * 0.35,
      color, flexShrink: 0
    }}>{label}</div>
  );
}

function Btn({ children, onClick, variant = "primary", small, disabled, style }) {
  const variants = {
    primary:  { background: "#6c63ff", color: "#fff", border: "none" },
    danger:   { background: "#ff6b6b22", color: "#ff6b6b", border: "1px solid #ff6b6b44" },
    ghost:    { background: "transparent", color: "#7a7a9a", border: "1px solid #2a2a3a" },
    success:  { background: "#00e5a022", color: "#00e5a0", border: "1px solid #00e5a044" },
    warning:  { background: "#ffd16622", color: "#ffd166", border: "1px solid #ffd16644" },
  };
  return (
    <button onClick={onClick} disabled={disabled} style={{
      ...variants[variant],
      padding: small ? "5px 14px" : "10px 20px",
      borderRadius: 8, fontFamily: "var(--font-body)", fontWeight: 500,
      fontSize: small ? 12 : 14, cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? .5 : 1, transition: "all .15s", ...style
    }}>{children}</button>
  );
}

function Input({ label, type = "text", value, onChange, placeholder }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {label && <label style={{ fontSize: 12, color: "var(--muted)", fontWeight: 500, letterSpacing: ".5px", textTransform: "uppercase" }}>{label}</label>}
      <input
        type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        style={{
          background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 8,
          padding: "10px 14px", color: "var(--text)", fontFamily: "var(--font-body)", fontSize: 14,
          outline: "none", transition: "border-color .2s"
        }}
        onFocus={e => e.target.style.borderColor = "#6c63ff"}
        onBlur={e  => e.target.style.borderColor = "var(--border)"}
      />
    </div>
  );
}

function Textarea({ label, value, onChange, placeholder, rows = 3 }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {label && <label style={{ fontSize: 12, color: "var(--muted)", fontWeight: 500, letterSpacing: ".5px", textTransform: "uppercase" }}>{label}</label>}
      <textarea
        value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={rows}
        style={{
          background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 8,
          padding: "10px 14px", color: "var(--text)", fontFamily: "var(--font-body)", fontSize: 14,
          outline: "none", resize: "vertical", transition: "border-color .2s"
        }}
        onFocus={e => e.target.style.borderColor = "#6c63ff"}
        onBlur={e  => e.target.style.borderColor = "var(--border)"}
      />
    </div>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {label && <label style={{ fontSize: 12, color: "var(--muted)", fontWeight: 500, letterSpacing: ".5px", textTransform: "uppercase" }}>{label}</label>}
      <select value={value} onChange={e => onChange(e.target.value)} style={{
        background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 8,
        padding: "10px 14px", color: "var(--text)", fontFamily: "var(--font-body)", fontSize: 14,
        outline: "none", cursor: "pointer"
      }}>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,.7)", backdropFilter: "blur(6px)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20
    }} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{
        background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius)",
        width: "100%", maxWidth: 560, maxHeight: "90vh", overflow: "auto",
        animation: "fadeUp .25s ease", boxShadow: "var(--shadow)"
      }}>
        <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ fontFamily: "var(--font-head)", fontSize: 18, fontWeight: 700 }}>{title}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "var(--muted)", fontSize: 22, cursor: "pointer", lineHeight: 1 }}>×</button>
        </div>
        <div style={{ padding: 24 }}>{children}</div>
      </div>
    </div>
  );
}

// ─── LOGIN ────────────────────────────────────────────────────────────────────
function LoginScreen({ users, onLogin }) {
  const [email, setEmail]   = useState("alice@uni.edu");
  const [pw, setPw]         = useState("pass123");
  const [error, setError]   = useState("");
  const [loading, setLoad]  = useState(false);
  const [tab, setTab]       = useState("login"); // login | register
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPw, setRegPw] = useState("");

  const login = () => {
    setLoad(true); setError("");
    setTimeout(() => {
      const u = users[email];
      if (u && u.pw === pw) onLogin({ email, ...u });
      else setError("Invalid credentials. Try: alice@uni.edu / pass123");
      setLoad(false);
    }, 600);
  };

  const demos = [
    { label: "Admin", email: "alice@uni.edu", color: "#ff6b6b" },
    { label: "Moderator", email: "grace@uni.edu", color: "#6c63ff" },
    { label: "Student", email: "bob@uni.edu", color: "#00e5a0" },
  ];

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "radial-gradient(ellipse at 30% 50%, #1a1040 0%, var(--bg) 60%)", padding: 20
    }}>
      <div style={{ width: "100%", maxWidth: 440, animation: "fadeUp .4s ease" }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 20, background: "linear-gradient(135deg,#6c63ff,#ff6b6b)",
            margin: "0 auto 16px", display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 28, animation: "glow 3s ease infinite"
          }}>🎓</div>
          <h1 style={{ fontFamily: "var(--font-head)", fontSize: 28, fontWeight: 800, letterSpacing: "-1px" }}>StudyCircle</h1>
          <p style={{ color: "var(--muted)", fontSize: 14, marginTop: 6 }}>Find your academic tribe</p>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", background: "var(--surface2)", borderRadius: 10, padding: 4, marginBottom: 24 }}>
          {["login","register"].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              flex: 1, padding: "8px 0", borderRadius: 8, border: "none", cursor: "pointer",
              background: tab === t ? "var(--accent)" : "transparent",
              color: tab === t ? "#fff" : "var(--muted)",
              fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 13, transition: "all .2s",
              textTransform: "capitalize"
            }}>{t}</button>
          ))}
        </div>

        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: 28 }}>
          {tab === "login" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <Input label="Email" value={email} onChange={setEmail} placeholder="you@university.edu" />
              <Input label="Password" type="password" value={pw} onChange={setPw} placeholder="••••••••" />
              {error && <p style={{ color: "#ff6b6b", fontSize: 13, background: "#ff6b6b11", padding: "8px 12px", borderRadius: 8 }}>{error}</p>}
              <Btn onClick={login} disabled={loading} style={{ marginTop: 4 }}>
                {loading ? "Signing in…" : "Sign In →"}
              </Btn>

              {/* Quick Demo Logins */}
              <div style={{ borderTop: "1px solid var(--border)", paddingTop: 16, marginTop: 4 }}>
                <p style={{ fontSize: 12, color: "var(--muted)", marginBottom: 10, textAlign: "center" }}>Quick demo login</p>
                <div style={{ display: "flex", gap: 8 }}>
                  {demos.map(d => (
                    <button key={d.email} onClick={() => { setEmail(d.email); setPw("pass123"); }} style={{
                      flex: 1, padding: "7px 0", borderRadius: 8, border: `1px solid ${d.color}44`,
                      background: `${d.color}11`, color: d.color, fontSize: 12, fontWeight: 600,
                      cursor: "pointer", fontFamily: "var(--font-body)"
                    }}>{d.label}</button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <Input label="Full Name" value={regName} onChange={setRegName} placeholder="Your Name" />
              <Input label="Email" value={regEmail} onChange={setRegEmail} placeholder="you@university.edu" />
              <Input label="Password" type="password" value={regPw} onChange={setRegPw} placeholder="••••••••" />
              <p style={{ fontSize: 12, color: "var(--muted)", background: "var(--surface2)", padding: "10px 12px", borderRadius: 8 }}>
                🔒 New accounts get <strong style={{ color: "var(--accent3)" }}>Student</strong> role. Contact admin to upgrade.
              </p>
              <Btn onClick={() => alert("Registration would be persisted. Use demo login for full experience!")} style={{ marginTop: 4 }}>
                Create Account
              </Btn>
            </div>
          )}
        </div>

        {/* Credentials hint */}
        <p style={{ textAlign: "center", color: "var(--muted)", fontSize: 12, marginTop: 16 }}>
          All demo accounts use password: <code style={{ color: "var(--accent)", background: "var(--surface2)", padding: "1px 6px", borderRadius: 4 }}>pass123</code>
        </p>
      </div>
    </div>
  );
}

// ─── GROUP CARD ───────────────────────────────────────────────────────────────
function GroupCard({ group, user, users, onJoin, onLeave, onView, onDelete, onToggleOpen }) {
  const isMember  = group.members.includes(user.email);
  const isOwner   = group.owner === user.email;
  const isFull    = group.members.length >= group.maxSize;
  const hasPending= group.requests?.includes(user.email);
  const canManage = canManageGroup(user, group);
  const fill = group.members.length / group.maxSize;

  return (
    <div onClick={() => onView(group)} style={{
      background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius)",
      padding: 22, cursor: "pointer", transition: "all .2s", animation: "fadeUp .3s ease",
      display: "flex", flexDirection: "column", gap: 14,
      borderTop: `3px solid ${LEVEL_COLORS[group.level] || "#6c63ff"}`
    }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = "#6c63ff"; e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 12px 40px rgba(108,99,255,.15)"; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
        <div>
          <h3 style={{ fontFamily: "var(--font-head)", fontSize: 17, fontWeight: 700, marginBottom: 6 }}>{group.subject}</h3>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <Badge label={group.level} color={LEVEL_COLORS[group.level] || "#6c63ff"} />
            {group.tags.map(t => <Badge key={t} label={t} color="#7a7a9a" />)}
          </div>
        </div>
        {!group.open && <Badge label="Closed" color="#ff6b6b" />}
      </div>

      <p style={{ color: "var(--muted)", fontSize: 13, lineHeight: 1.6 }}>{group.description}</p>

      <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--muted)" }}>
        <span>📅 {group.schedule}</span>
        <span style={{ marginLeft: "auto" }}>
          {group.members.length}/{group.maxSize} members
        </span>
      </div>

      {/* Fill bar */}
      <div style={{ background: "var(--surface2)", borderRadius: 99, height: 4, overflow: "hidden" }}>
        <div style={{
          width: `${fill * 100}%`, height: "100%", borderRadius: 99,
          background: fill > .85 ? "#ff6b6b" : fill > .6 ? "#ffd166" : "#00e5a0",
          transition: "width .4s ease"
        }} />
      </div>

      {/* Owner */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Avatar label={users[group.owner]?.avatar || "??"} size={26} color="#6c63ff" />
        <span style={{ fontSize: 12, color: "var(--muted)" }}>by {users[group.owner]?.name}</span>
        {isOwner && <Badge label="Your group" color="#ffd166" />}
        {isMember && !isOwner && <Badge label="Joined" color="#00e5a0" />}
        {hasPending && <Badge label="Requested" color="#ffd166" />}
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }} onClick={e => e.stopPropagation()}>
        {!isMember && !hasPending && group.open && !isFull && (
          <Btn small onClick={() => onJoin(group.id)} variant="success">Join Group</Btn>
        )}
        {!isMember && !hasPending && group.open && isFull && (
          <Btn small disabled variant="ghost">Full</Btn>
        )}
        {hasPending && <Btn small disabled variant="warning">Pending…</Btn>}
        {isMember && !isOwner && (
          <Btn small onClick={() => onLeave(group.id)} variant="danger">Leave</Btn>
        )}
        {canManage && (
          <Btn small onClick={() => onToggleOpen(group.id)} variant="ghost">
            {group.open ? "🔒 Close" : "🔓 Open"}
          </Btn>
        )}
        {canDeleteGroup(user, group) && (
          <Btn small onClick={() => onDelete(group.id)} variant="danger">Delete</Btn>
        )}
      </div>
    </div>
  );
}

// ─── GROUP DETAIL MODAL ────────────────────────────────────────────────────────
function GroupDetailModal({ group, user, users, onClose, onAction }) {
  const isMember  = group.members.includes(user.email);
  const isOwner   = group.owner === user.email;
  const canManage = canManageGroup(user, group);

  return (
    <Modal title={group.subject} onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Badge label={group.level} color={LEVEL_COLORS[group.level]} />
          {group.tags.map(t => <Badge key={t} label={t} color="#7a7a9a" />)}
          {!group.open && <Badge label="Closed" color="#ff6b6b" />}
        </div>

        <p style={{ color: "var(--muted)", lineHeight: 1.7 }}>{group.description}</p>

        <div style={{ background: "var(--surface2)", borderRadius: 10, padding: 14, fontSize: 13, display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "var(--muted)" }}>Schedule</span>
            <span>📅 {group.schedule}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "var(--muted)" }}>Capacity</span>
            <span>{group.members.length} / {group.maxSize}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "var(--muted)" }}>Owner</span>
            <span>{users[group.owner]?.name}</span>
          </div>
        </div>

        {/* Members */}
        <div>
          <h4 style={{ fontFamily: "var(--font-head)", fontSize: 14, marginBottom: 10, color: "var(--muted)", textTransform: "uppercase", letterSpacing: 1 }}>
            Members ({group.members.length})
          </h4>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {group.members.map(email => {
              const u = users[email];
              return (
                <div key={email} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: "var(--surface2)", borderRadius: 8 }}>
                  <Avatar label={u?.avatar || "??"} size={32} color={ROLE_COLORS[u?.role] || "#6c63ff"} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{u?.name}</div>
                    <div style={{ fontSize: 11, color: "var(--muted)" }}>{email}</div>
                  </div>
                  <Badge label={u?.role || "student"} color={ROLE_COLORS[u?.role] || "#6c63ff"} />
                  {email === group.owner && <Badge label="Owner" color="#ffd166" />}
                  {canManage && email !== user.email && email !== group.owner && (
                    <Btn small variant="danger" onClick={() => onAction("kick", { groupId: group.id, email })}>Kick</Btn>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Pending Requests — visible to group managers */}
        {canManage && group.requests?.length > 0 && (
          <div>
            <h4 style={{ fontFamily: "var(--font-head)", fontSize: 14, marginBottom: 10, color: "#ffd166", textTransform: "uppercase", letterSpacing: 1 }}>
              Pending Requests ({group.requests.length})
            </h4>
            {group.requests.map(email => {
              const u = users[email];
              return (
                <div key={email} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: "#ffd16611", borderRadius: 8, marginBottom: 8, border: "1px solid #ffd16633" }}>
                  <Avatar label={u?.avatar || "??"} size={32} color="#ffd166" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{u?.name}</div>
                    <div style={{ fontSize: 11, color: "var(--muted)" }}>{email}</div>
                  </div>
                  <Btn small variant="success" onClick={() => onAction("approve", { groupId: group.id, email })}>✓ Approve</Btn>
                  <Btn small variant="danger" onClick={() => onAction("reject", { groupId: group.id, email })}>✗ Reject</Btn>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}

// ─── CREATE GROUP MODAL ────────────────────────────────────────────────────────
function CreateGroupModal({ onClose, onCreate }) {
  const [subject, setSubject]   = useState("");
  const [desc, setDesc]         = useState("");
  const [schedule, setSchedule] = useState("");
  const [maxSize, setMaxSize]   = useState("6");
  const [level, setLevel]       = useState("Beginner");
  const [tags, setTags]         = useState("");

  const submit = () => {
    if (!subject.trim()) return alert("Subject is required");
    onCreate({ subject: subject.trim(), description: desc.trim(), schedule: schedule.trim(), maxSize: parseInt(maxSize), level, tags: tags.split(",").map(t => t.trim()).filter(Boolean) });
    onClose();
  };

  return (
    <Modal title="Create Study Group" onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Input label="Subject / Topic *" value={subject} onChange={setSubject} placeholder="e.g. Linear Algebra" />
        <Textarea label="Description" value={desc} onChange={setDesc} placeholder="What will your group study?" />
        <Input label="Schedule" value={schedule} onChange={setSchedule} placeholder="e.g. Mon & Wed 6pm" />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Select label="Level" value={level} onChange={setLevel} options={["Beginner","Intermediate","Advanced","All Levels"]} />
          <Select label="Max Size" value={maxSize} onChange={setMaxSize} options={["4","5","6","8","10","15","20"]} />
        </div>
        <Input label="Tags (comma-separated)" value={tags} onChange={setTags} placeholder="Math, Science, Exam Prep" />
        <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
          <Btn onClick={submit}>Create Group 🚀</Btn>
          <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        </div>
      </div>
    </Modal>
  );
}

// ─── ADMIN PANEL ──────────────────────────────────────────────────────────────
function AdminPanel({ users, setUsers, groups, setGroups, currentUser, onClose }) {
  const [tab, setTab] = useState("users");
  const tabs = ["users","groups","stats"];

  const changeRole = (email, role) => {
    if (email === currentUser.email) return alert("Cannot change your own role");
    setUsers(prev => ({ ...prev, [email]: { ...prev[email], role } }));
  };

  const deleteUser = (email) => {
    if (email === currentUser.email) return alert("Cannot delete yourself");
    if (!window.confirm(`Delete ${users[email]?.name}?`)) return;
    const next = { ...users }; delete next[email];
    setUsers(next);
    setGroups(prev => prev.map(g => ({
      ...g,
      members: g.members.filter(e => e !== email),
      requests: g.requests?.filter(e => e !== email) || []
    })).filter(g => g.owner !== email));
  };

  const totalMembers = groups.reduce((acc, g) => acc + g.members.length, 0);
  const openGroups   = groups.filter(g => g.open).length;

  return (
    <Modal title="🛡️ Admin Panel" onClose={onClose}>
      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 20, background: "var(--surface2)", padding: 4, borderRadius: 10 }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            flex: 1, padding: "7px 0", borderRadius: 8, border: "none", cursor: "pointer",
            background: tab === t ? "var(--accent)" : "transparent",
            color: tab === t ? "#fff" : "var(--muted)",
            fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 12,
            textTransform: "capitalize", transition: "all .2s"
          }}>{t}</button>
        ))}
      </div>

      {tab === "stats" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {[
            { label: "Total Users",     val: Object.keys(users).length, color: "#6c63ff" },
            { label: "Total Groups",    val: groups.length,              color: "#00e5a0" },
            { label: "Open Groups",     val: openGroups,                 color: "#ffd166" },
            { label: "Total Memberships",val: totalMembers,             color: "#ff6b6b" },
          ].map(s => (
            <div key={s.label} style={{ background: "var(--surface2)", borderRadius: 12, padding: 16, border: `1px solid ${s.color}33` }}>
              <div style={{ fontSize: 28, fontFamily: "var(--font-head)", fontWeight: 800, color: s.color }}>{s.val}</div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {tab === "users" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 420, overflowY: "auto" }}>
          {Object.entries(users).map(([email, u]) => (
            <div key={email} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: "var(--surface2)", borderRadius: 10 }}>
              <Avatar label={u.avatar} size={34} color={ROLE_COLORS[u.role]} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{u.name}</div>
                <div style={{ fontSize: 11, color: "var(--muted)", overflow: "hidden", textOverflow: "ellipsis" }}>{email}</div>
              </div>
              <select
                value={u.role}
                onChange={e => changeRole(email, e.target.value)}
                disabled={email === currentUser.email}
                style={{ background: "var(--surface)", border: `1px solid ${ROLE_COLORS[u.role]}44`, borderRadius: 6, color: ROLE_COLORS[u.role], padding: "3px 8px", fontSize: 11, cursor: "pointer" }}
              >
                {["student","moderator","admin"].map(r => <option key={r} value={r}>{r}</option>)}
              </select>
              {email !== currentUser.email && (
                <Btn small variant="danger" onClick={() => deleteUser(email)}>×</Btn>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === "groups" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 420, overflowY: "auto" }}>
          {groups.map(g => (
            <div key={g.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: "var(--surface2)", borderRadius: 10 }}>
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: g.open ? "#00e5a0" : "#ff6b6b", flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{g.subject}</div>
                <div style={{ fontSize: 11, color: "var(--muted)" }}>{g.members.length}/{g.maxSize} members · {users[g.owner]?.name}</div>
              </div>
              <Btn small variant="danger" onClick={() => { if (window.confirm("Delete group?")) setGroups(p => p.filter(x => x.id !== g.id)); }}>Delete</Btn>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [user,   setUser]   = useState(null);
  const [users,  setUsers]  = useState(INITIAL_USERS);
  const [groups, setGroups] = useState(INITIAL_GROUPS);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [lvlFilter, setLvlFilter] = useState("All");
  const [showCreate, setShowCreate] = useState(false);
  const [showAdmin,  setShowAdmin]  = useState(false);
  const [viewGroup,  setViewGroup]  = useState(null);
  const [tab, setTab] = useState("all"); // all | joined | mine

  // ── Filtered groups ──
  const filtered = groups.filter(g => {
    if (tab === "joined" && !g.members.includes(user?.email)) return false;
    if (tab === "mine"   && g.owner !== user?.email) return false;
    if (search && !g.subject.toLowerCase().includes(search.toLowerCase()) &&
        !g.tags.join(" ").toLowerCase().includes(search.toLowerCase())) return false;
    if (filter !== "All" && !g.tags.includes(filter)) return false;
    if (lvlFilter !== "All" && g.level !== lvlFilter) return false;
    return true;
  });

  const allTags = ["All", ...Array.from(new Set(groups.flatMap(g => g.tags)))];
  const levels  = ["All","Beginner","Intermediate","Advanced","All Levels"];

  // ── Actions ──
  const joinGroup = useCallback((id) => {
    setGroups(prev => prev.map(g => {
      if (g.id !== id) return g;
      if (!g.open || g.members.length >= g.maxSize) return g;
      const reqs = g.requests?.filter(e => e !== user.email) || [];
      return { ...g, members: [...g.members, user.email], requests: reqs };
    }));
  }, [user]);

  const leaveGroup = useCallback((id) => {
    setGroups(prev => prev.map(g =>
      g.id === id ? { ...g, members: g.members.filter(e => e !== user.email) } : g
    ));
  }, [user]);

  const deleteGroup = useCallback((id) => {
    const g = groups.find(x => x.id === id);
    if (!canDeleteGroup(user, g)) return alert("No permission");
    if (!window.confirm("Delete this group?")) return;
    setGroups(prev => prev.filter(x => x.id !== id));
  }, [user, groups]);

  const toggleOpen = useCallback((id) => {
    setGroups(prev => prev.map(g =>
      g.id === id && canManageGroup(user, g) ? { ...g, open: !g.open } : g
    ));
  }, [user]);

  const createGroup = useCallback((data) => {
    const newGroup = { ...data, id: Date.now(), owner: user.email, members: [user.email], open: true, requests: [] };
    setGroups(prev => [newGroup, ...prev]);
  }, [user]);

  const handleAction = useCallback(({ type, groupId, email }) => {
    setGroups(prev => prev.map(g => {
      if (g.id !== groupId) return g;
      if (type === "kick") return { ...g, members: g.members.filter(e => e !== email) };
      if (type === "approve") return { ...g, members: [...g.members, email], requests: g.requests.filter(e => e !== email) };
      if (type === "reject") return { ...g, requests: g.requests.filter(e => e !== email) };
      return g;
    }));
    if (type !== "kick") setViewGroup(prev => {
      if (!prev || prev.id !== groupId) return prev;
      return groups.find(g => g.id === groupId) || prev;
    });
  }, [groups]);

  if (!user) return <LoginScreen users={users} onLogin={setUser} />;

  const pendingCount = groups.reduce((acc, g) =>
    canManageGroup(user, g) ? acc + (g.requests?.length || 0) : acc, 0);
  const joinedCount  = groups.filter(g => g.members.includes(user.email)).length;

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      {/* Header */}
      <header style={{
        position: "sticky", top: 0, zIndex: 100,
        background: "rgba(10,10,15,.9)", backdropFilter: "blur(12px)",
        borderBottom: "1px solid var(--border)", padding: "0 24px"
      }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", gap: 16, height: 64 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
            <span style={{ fontSize: 22 }}>🎓</span>
            <span style={{ fontFamily: "var(--font-head)", fontWeight: 800, fontSize: 18, letterSpacing: "-0.5px" }}>StudyCircle</span>
          </div>

          {/* Search */}
          <div style={{ flex: 1, maxWidth: 380, position: "relative" }}>
            <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--muted)", fontSize: 14 }}>🔍</span>
            <input
              value={search} onChange={e => setSearch(e.target.value)} placeholder="Search subjects or tags…"
              style={{
                width: "100%", background: "var(--surface2)", border: "1px solid var(--border)",
                borderRadius: 10, padding: "9px 14px 9px 36px", color: "var(--text)",
                fontFamily: "var(--font-body)", fontSize: 13, outline: "none"
              }}
            />
          </div>

          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12 }}>
            {pendingCount > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: 6, background: "#ffd16622", border: "1px solid #ffd16644", borderRadius: 99, padding: "4px 12px", fontSize: 12, color: "#ffd166" }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#ffd166", animation: "pulse 1.5s infinite" }} />
                {pendingCount} request{pendingCount > 1 ? "s" : ""}
              </div>
            )}
            {isMod(user) && (
              <Btn small onClick={() => setShowAdmin(true)} variant="ghost">🛡️ {user.role === "admin" ? "Admin" : "Mod"}</Btn>
            )}
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Avatar label={user.avatar || user.name[0]} size={34} color={ROLE_COLORS[user.role]} />
              <div style={{ display: "none" }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{user.name}</div>
              </div>
            </div>
            <Btn small variant="ghost" onClick={() => setUser(null)}>Sign out</Btn>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1200, margin: "0 auto", padding: "28px 24px" }}>
        {/* Hero */}
        <div style={{ marginBottom: 28, animation: "fadeUp .4s ease" }}>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 16, marginBottom: 20 }}>
            <div>
              <h2 style={{ fontFamily: "var(--font-head)", fontSize: 26, fontWeight: 800, marginBottom: 6 }}>
                Welcome back, {user.name.split(" ")[0]} 👋
              </h2>
              <p style={{ color: "var(--muted)", fontSize: 14 }}>
                You're in <strong style={{ color: "var(--accent3)" }}>{joinedCount}</strong> group{joinedCount !== 1 ? "s" : ""} · Role: <strong style={{ color: ROLE_COLORS[user.role] }}>{user.role}</strong>
              </p>
            </div>
            <Btn onClick={() => setShowCreate(true)}>+ New Group</Btn>
          </div>

          {/* Quick Stats */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12 }}>
            {[
              { label: "Total Groups", val: groups.length, color: "#6c63ff", icon: "📚" },
              { label: "Open Groups",  val: groups.filter(g => g.open).length, color: "#00e5a0", icon: "🟢" },
              { label: "My Groups",    val: joinedCount, color: "#ffd166", icon: "⭐" },
              { label: "Students",     val: Object.values(users).length, color: "#ff6b6b", icon: "👥" },
            ].map(s => (
              <div key={s.label} style={{ background: "var(--surface)", border: `1px solid ${s.color}33`, borderRadius: 12, padding: "14px 18px" }}>
                <div style={{ fontSize: 18, marginBottom: 6 }}>{s.icon}</div>
                <div style={{ fontSize: 22, fontFamily: "var(--font-head)", fontWeight: 800, color: s.color }}>{s.val}</div>
                <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 20, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 4, width: "fit-content" }}>
          {[["all","All Groups"],["joined","Joined"],["mine","My Groups"]].map(([val, label]) => (
            <button key={val} onClick={() => setTab(val)} style={{
              padding: "8px 18px", borderRadius: 9, border: "none", cursor: "pointer",
              background: tab === val ? "var(--accent)" : "transparent",
              color: tab === val ? "#fff" : "var(--muted)",
              fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 13, transition: "all .2s"
            }}>{label}</button>
          ))}
        </div>

        {/* Filters */}
        <div style={{ display: "flex", gap: 10, marginBottom: 22, flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <span style={{ fontSize: 12, color: "var(--muted)", alignSelf: "center" }}>Level:</span>
            {levels.map(l => (
              <button key={l} onClick={() => setLvlFilter(l)} style={{
                padding: "5px 12px", borderRadius: 99, border: "1px solid var(--border)", cursor: "pointer",
                background: lvlFilter === l ? (LEVEL_COLORS[l] || "var(--accent)") : "transparent",
                color: lvlFilter === l ? "#fff" : "var(--muted)",
                fontFamily: "var(--font-body)", fontSize: 12, fontWeight: 500, transition: "all .2s"
              }}>{l}</button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <span style={{ fontSize: 12, color: "var(--muted)", alignSelf: "center" }}>Tag:</span>
            {allTags.map(t => (
              <button key={t} onClick={() => setFilter(t)} style={{
                padding: "5px 12px", borderRadius: 99, border: "1px solid var(--border)", cursor: "pointer",
                background: filter === t ? "var(--accent)" : "transparent",
                color: filter === t ? "#fff" : "var(--muted)",
                fontFamily: "var(--font-body)", fontSize: 12, fontWeight: 500, transition: "all .2s"
              }}>{t}</button>
            ))}
          </div>
        </div>

        {/* Groups Grid */}
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--muted)" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
            <p style={{ fontSize: 16 }}>No groups found</p>
            <p style={{ fontSize: 13, marginTop: 6 }}>Try adjusting filters or create a new group!</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 18 }}>
            {filtered.map(g => (
              <GroupCard
                key={g.id} group={g} user={user} users={users}
                onJoin={joinGroup} onLeave={leaveGroup} onView={setViewGroup}
                onDelete={deleteGroup} onToggleOpen={toggleOpen}
              />
            ))}
          </div>
        )}
      </main>

      {/* Modals */}
      {showCreate && <CreateGroupModal onClose={() => setShowCreate(false)} onCreate={createGroup} />}
      {showAdmin  && <AdminPanel users={users} setUsers={setUsers} groups={groups} setGroups={setGroups} currentUser={user} onClose={() => setShowAdmin(false)} />}
      {viewGroup  && (
        <GroupDetailModal
          group={groups.find(g => g.id === viewGroup.id) || viewGroup}
          user={user} users={users}
          onClose={() => setViewGroup(null)}
          onAction={({ type, groupId, email }) => { handleAction({ type, groupId, email }); }}
        />
      )}
    </div>
  );
}
