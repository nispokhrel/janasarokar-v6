import type { Metadata } from "next";
import { getAllMPs } from "@/lib/data";
import { ParliamentGrid } from "@/components/mp/ParliamentGrid";

export const metadata: Metadata = {
  title: "Parliament — 275 Members of House of Representatives 2082",
  description:
    "Browse all 275 Members of Parliament elected in Nepal's 2082 general election. Filter by party, province, gender, and constituency type.",
  openGraph: {
    title: "Parliament — 275 Members | Janasarokar",
    description:
      "All 275 MPs elected in Nepal's 2082 general election. Searchable, filterable profiles.",
  },
};

export default function ParliamentPage() {
  // Server-side: get all MPs sorted FPTP-first (as per v5.3.1 behavior)
  const allMPs = getAllMPs().sort((a, b) => {
    if (a.type === "FPTP" && b.type === "PR") return -1;
    if (a.type === "PR" && b.type === "FPTP") return 1;
    return b.votes - a.votes;
  });

  return (
    <section style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px 60px" }}>
      <div style={{ marginBottom: 28 }}>
        <div
          style={{
            fontSize: "0.62rem",
            color: "var(--rsp)",
            fontFamily: "var(--fm)",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            marginBottom: 6,
          }}
        >
          🏛️ House of Representatives · प्रतिनिधि सभा 2082
        </div>
        <h1
          style={{
            fontFamily: "var(--fd)",
            fontSize: "clamp(1.6rem, 4vw, 2.4rem)",
            fontWeight: 800,
            lineHeight: 1.15,
            marginBottom: 8,
          }}
        >
          275 Members of Parliament
        </h1>
        <p style={{ fontSize: "0.82rem", color: "var(--ink3)", maxWidth: 560 }}>
          Every elected representative — searchable by name, filterable by party,
          province, and constituency type.
        </p>
      </div>

      <ParliamentGrid mps={allMPs} />
    </section>
  );
}
