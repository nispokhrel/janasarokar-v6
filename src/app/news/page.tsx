import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "News — Nepal Political Intelligence",
  description: "AI-powered political news aggregation from 16 Nepal news sources. Real-time relevance scoring and promise cross-referencing.",
};

export default function NewsPage() {
  return (
    <section style={{ maxWidth: 900, margin: "0 auto", padding: "32px 24px 60px" }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: "0.62rem", color: "var(--green-lt)", fontFamily: "var(--fm)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>
          📰 Political Intelligence · राजनीतिक समाचार
        </div>
        <h1 style={{ fontFamily: "var(--fd)", fontSize: "clamp(1.6rem, 4vw, 2.4rem)", fontWeight: 800, lineHeight: 1.15, marginBottom: 8 }}>
          Nepal Political News
        </h1>
        <p style={{ fontSize: "0.82rem", color: "var(--ink3)", maxWidth: 560 }}>
          AI-powered news aggregation from 16 sources — scored for political relevance,
          cross-referenced with government promises.
        </p>
      </div>

      <div style={{ background: "var(--card)", border: "1px solid var(--bdr)", borderRadius: 16, padding: "40px 24px", textAlign: "center" }}>
        <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>📰</div>
        <div style={{ fontFamily: "var(--fd)", fontSize: "1.2rem", fontWeight: 700, marginBottom: 8 }}>Smart Scraper Integration</div>
        <p style={{ fontSize: "0.78rem", color: "var(--ink3)", maxWidth: 400, margin: "0 auto" }}>
          The AI-powered news engine from v5.3.1 will be migrated here. 16 RSS feeds, relevance scoring,
          promise matching — all running on Netlify scheduled functions.
        </p>
        <div style={{ fontSize: "0.62rem", fontFamily: "var(--fm)", color: "var(--ink5)", marginTop: 16 }}>
          Coming in Session 4
        </div>
      </div>
    </section>
  );
}
