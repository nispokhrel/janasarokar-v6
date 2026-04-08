import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Forum — Citizen Discussion",
  description: "Join the public discussion on Nepal's governance. Discuss MPs, promises, constitution articles, and civic issues.",
};

export default function ForumPage() {
  return (
    <section style={{ maxWidth: 900, margin: "0 auto", padding: "32px 24px 60px" }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: "0.62rem", color: "var(--ssp)", fontFamily: "var(--fm)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>
          💬 Citizen Forum · नागरिक मञ्च
        </div>
        <h1 style={{ fontFamily: "var(--fd)", fontSize: "clamp(1.6rem, 4vw, 2.4rem)", fontWeight: 800, lineHeight: 1.15, marginBottom: 8 }}>
          Public Discussion
        </h1>
        <p style={{ fontSize: "0.82rem", color: "var(--ink3)", maxWidth: 560 }}>
          A space for citizens to discuss governance, hold representatives accountable,
          and debate civic issues.
        </p>
      </div>

      <div style={{ background: "var(--card)", border: "1px solid var(--bdr)", borderRadius: 16, padding: "40px 24px", textAlign: "center" }}>
        <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>💬</div>
        <div style={{ fontFamily: "var(--fd)", fontSize: "1.2rem", fontWeight: 700, marginBottom: 8 }}>Forum Migration</div>
        <p style={{ fontSize: "0.78rem", color: "var(--ink3)", maxWidth: 400, margin: "0 auto" }}>
          The Supabase-backed discussion forum from v5.3.1 will be migrated here with
          threaded replies, moderation tools, and per-MP/article comment threads.
        </p>
        <div style={{ fontSize: "0.62rem", fontFamily: "var(--fm)", color: "var(--ink5)", marginTop: 16 }}>
          Coming in Session 4
        </div>
      </div>
    </section>
  );
}
