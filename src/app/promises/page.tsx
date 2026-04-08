import type { Metadata } from "next";
import Link from "next/link";
import { getAllPromises, getPromiseStats } from "@/lib/data";

export const metadata: Metadata = {
  title: "Promise Tracker — 48 Government Commitments",
  description:
    "Track all 48 RSP manifesto promises. Real-time progress tracking on anti-corruption, education, health, infrastructure, and more.",
};

const STATUS_STYLES: Record<string, { bg: string; color: string; label: string }> = {
  pending: { bg: "var(--s3)", color: "var(--ink4)", label: "Pending" },
  progress: { bg: "rgba(29,78,216,.08)", color: "var(--rsp)", label: "In Progress" },
  done: { bg: "rgba(14,158,120,.08)", color: "var(--green-lt)", label: "Done" },
  failed: { bg: "rgba(196,16,37,.08)", color: "var(--red)", label: "Failed" },
};

export default function PromisesPage() {
  const promises = getAllPromises();
  const stats = getPromiseStats();

  const categories = Array.from(new Set(promises.map((p) => p.category)));

  return (
    <section style={{ maxWidth: 1000, margin: "0 auto", padding: "32px 24px 60px" }}>
      <div style={{ marginBottom: 28 }}>
        <div
          style={{
            fontSize: "0.62rem",
            color: "var(--gold)",
            fontFamily: "var(--fm)",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            marginBottom: 6,
          }}
        >
          🎯 Promise Tracker · प्रतिबद्धता ट्र्याकर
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
          48 Government Commitments
        </h1>
        <p style={{ fontSize: "0.82rem", color: "var(--ink3)", maxWidth: 560 }}>
          Every RSP manifesto promise tracked — from anti-corruption to digital transformation.
        </p>
      </div>

      {/* Stats bar */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(100px, 1fr))",
          gap: 10,
          marginBottom: 28,
        }}
      >
        {[
          { n: stats.total, label: "Total", color: "var(--ink)" },
          { n: stats.progress, label: "In Progress", color: "var(--rsp)" },
          { n: stats.done, label: "Done", color: "var(--green-lt)" },
          { n: stats.pending, label: "Pending", color: "var(--ink4)" },
          { n: stats.failed, label: "Failed", color: "var(--red)" },
        ].map((s) => (
          <div
            key={s.label}
            style={{
              background: "var(--card)",
              border: "1px solid var(--bdr)",
              borderRadius: 12,
              padding: "14px 12px",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: "var(--fd)",
                fontSize: "1.4rem",
                fontWeight: 800,
                color: s.color,
              }}
            >
              {s.n}
            </div>
            <div style={{ fontSize: "0.62rem", color: "var(--ink4)", fontFamily: "var(--fm)" }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* Promises by category */}
      {categories.map((cat) => {
        const catPromises = promises.filter((p) => p.category === cat);
        return (
          <div key={cat} style={{ marginBottom: 28 }}>
            <h2
              style={{
                fontFamily: "var(--fd)",
                fontSize: "1.1rem",
                fontWeight: 700,
                marginBottom: 12,
                paddingBottom: 8,
                borderBottom: "1px solid var(--bdr)",
              }}
            >
              {catPromises[0]?.icon} {cat}
              <span
                style={{
                  fontSize: "0.62rem",
                  fontFamily: "var(--fm)",
                  color: "var(--ink5)",
                  marginLeft: 8,
                }}
              >
                {catPromises.length} promises
              </span>
            </h2>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {catPromises.map((promise) => {
                const status = STATUS_STYLES[promise.status] || STATUS_STYLES.pending;
                return (
                  <Link
                    key={promise.slug}
                    href={`/promises/${promise.slug}`}
                    style={{
                      background: "var(--card)",
                      border: "1px solid var(--bdr)",
                      borderRadius: 14,
                      padding: "16px 18px",
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                      transition: "all 0.15s",
                    }}
                  >
                    {/* Progress ring */}
                    <div style={{ position: "relative", width: 40, height: 40, flexShrink: 0 }}>
                      <svg width="40" height="40" viewBox="0 0 40 40">
                        <circle
                          cx="20" cy="20" r="16"
                          fill="none"
                          stroke="var(--s3)"
                          strokeWidth="3"
                        />
                        <circle
                          cx="20" cy="20" r="16"
                          fill="none"
                          stroke={status.color}
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeDasharray={`${(promise.progress / 100) * 100.5} 100.5`}
                          transform="rotate(-90 20 20)"
                        />
                      </svg>
                      <span
                        style={{
                          position: "absolute",
                          inset: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "0.52rem",
                          fontFamily: "var(--fm)",
                          fontWeight: 700,
                          color: status.color,
                        }}
                      >
                        {promise.progress}%
                      </span>
                    </div>

                    {/* Content */}
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          fontSize: "0.8rem",
                          fontWeight: 600,
                          color: "var(--ink)",
                          lineHeight: 1.4,
                        }}
                      >
                        {promise.title_en}
                      </div>
                      {promise.title_np && (
                        <div
                          style={{
                            fontSize: "0.65rem",
                            fontFamily: "var(--fn)",
                            color: "var(--ink4)",
                            marginTop: 2,
                          }}
                        >
                          {promise.title_np}
                        </div>
                      )}
                    </div>

                    {/* Status badge */}
                    <span
                      style={{
                        padding: "3px 10px",
                        borderRadius: 100,
                        background: status.bg,
                        color: status.color,
                        fontSize: "0.58rem",
                        fontFamily: "var(--fm)",
                        fontWeight: 700,
                        flexShrink: 0,
                      }}
                    >
                      {status.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </section>
  );
}
