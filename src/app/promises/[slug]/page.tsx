import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllPromises, getPromiseBySlug } from "@/lib/data";

export function generateStaticParams() {
  return getAllPromises().map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const promise = getPromiseBySlug(params.slug);
  if (!promise) return { title: "Promise Not Found" };
  return {
    title: `${promise.title_en} — Promise Tracker`,
    description: `Track progress on: ${promise.title_en}. Currently ${promise.progress}% complete. Category: ${promise.category}.`,
  };
}

const STATUS_STYLES: Record<string, { bg: string; color: string; label: string }> = {
  pending: { bg: "var(--s3)", color: "var(--ink4)", label: "Pending" },
  progress: { bg: "rgba(29,78,216,.08)", color: "var(--rsp)", label: "In Progress" },
  done: { bg: "rgba(14,158,120,.08)", color: "var(--green-lt)", label: "Completed" },
  failed: { bg: "rgba(196,16,37,.08)", color: "var(--red)", label: "Failed" },
};

export default function PromisePage({ params }: { params: { slug: string } }) {
  const promise = getPromiseBySlug(params.slug);
  if (!promise) notFound();

  const status = STATUS_STYLES[promise.status] || STATUS_STYLES.pending;
  const allPromises = getAllPromises();
  const sameCategory = allPromises
    .filter((p) => p.category === promise.category && p.slug !== promise.slug)
    .slice(0, 5);

  return (
    <article style={{ maxWidth: 700, margin: "0 auto", padding: "32px 24px 60px" }}>
      <nav
        style={{
          fontSize: "0.68rem",
          color: "var(--ink4)",
          marginBottom: 24,
          fontFamily: "var(--fm)",
          display: "flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        <Link href="/promises" style={{ color: "var(--gold)" }}>
          Promises
        </Link>
        <span>›</span>
        <span style={{ color: "var(--ink3)" }}>{promise.category}</span>
      </nav>

      {/* Main card */}
      <div
        style={{
          background: "var(--card)",
          border: "1px solid var(--bdr)",
          borderRadius: 20,
          overflow: "hidden",
          boxShadow: "var(--sh2)",
          marginBottom: 28,
        }}
      >
        <div style={{ height: 5, background: "var(--gold)" }} />
        <div style={{ padding: "28px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <span style={{ fontSize: "2rem" }}>{promise.icon}</span>
            <span
              style={{
                padding: "3px 10px",
                borderRadius: 100,
                background: status.bg,
                color: status.color,
                fontSize: "0.62rem",
                fontFamily: "var(--fm)",
                fontWeight: 700,
              }}
            >
              {status.label}
            </span>
            <span
              style={{
                padding: "3px 10px",
                borderRadius: 100,
                background: "var(--s2)",
                color: "var(--ink4)",
                fontSize: "0.62rem",
                fontFamily: "var(--fm)",
              }}
            >
              {promise.category}
            </span>
          </div>

          <h1
            style={{
              fontFamily: "var(--fd)",
              fontSize: "1.5rem",
              fontWeight: 800,
              lineHeight: 1.25,
              marginBottom: 8,
            }}
          >
            {promise.title_en}
          </h1>
          {promise.title_np && (
            <p
              style={{
                fontFamily: "var(--fn)",
                fontSize: "0.9rem",
                color: "var(--ink3)",
                marginBottom: 24,
              }}
            >
              {promise.title_np}
            </p>
          )}

          {/* Large progress bar */}
          <div style={{ marginTop: 8 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 8,
                fontSize: "0.68rem",
                fontFamily: "var(--fm)",
              }}
            >
              <span style={{ color: "var(--ink4)" }}>Progress</span>
              <span style={{ fontWeight: 700, color: status.color }}>
                {promise.progress}%
              </span>
            </div>
            <div
              style={{
                height: 10,
                borderRadius: 5,
                background: "var(--s3)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${promise.progress}%`,
                  borderRadius: 5,
                  background: status.color,
                  transition: "width 0.5s var(--ease2)",
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Related promises */}
      {sameCategory.length > 0 && (
        <section>
          <h2
            style={{
              fontFamily: "var(--fd)",
              fontSize: "1rem",
              fontWeight: 700,
              marginBottom: 12,
            }}
          >
            More {promise.category} Promises
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {sameCategory.map((p) => (
              <Link
                key={p.slug}
                href={`/promises/${p.slug}`}
                style={{
                  padding: "12px 16px",
                  borderRadius: 10,
                  background: "var(--card)",
                  border: "1px solid var(--bdr)",
                  fontSize: "0.78rem",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ color: "var(--ink2)" }}>
                  {p.icon} {p.title_en}
                </span>
                <span
                  style={{
                    fontSize: "0.58rem",
                    fontFamily: "var(--fm)",
                    color: "var(--ink5)",
                  }}
                >
                  {p.progress}%
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
