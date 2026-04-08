import type { Metadata } from "next";
import Link from "next/link";
import { getAllParts, getArticlesByPart } from "@/lib/data";

export const metadata: Metadata = {
  title: "Constitution of Nepal 2072 — 310 Articles Explained",
  description:
    "Browse all 310 articles of Nepal's Constitution 2072. Plain English explanations, Nepali translations, AI-powered Q&A, and balanced good/bad analysis.",
};

export default function ConstitutionPage() {
  const parts = getAllParts();

  return (
    <section style={{ maxWidth: 900, margin: "0 auto", padding: "32px 24px 60px" }}>
      <div style={{ marginBottom: 28 }}>
        <div
          style={{
            fontSize: "0.62rem",
            color: "var(--red)",
            fontFamily: "var(--fm)",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            marginBottom: 6,
          }}
        >
          📜 संविधान 2072 · Constitution of Nepal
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
          310 Articles, Explained
        </h1>
        <p style={{ fontSize: "0.82rem", color: "var(--ink3)", maxWidth: 560 }}>
          Every article of Nepal&apos;s Constitution with plain-language explanations,
          Nepali translations, and balanced analysis.
        </p>
      </div>

      {/* Parts list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {parts.map((part) => {
          const articles = getArticlesByPart(part.id);
          return (
            <div
              key={part.id}
              style={{
                background: "var(--card)",
                border: "1px solid var(--bdr)",
                borderRadius: 16,
                overflow: "hidden",
                boxShadow: "var(--sh1)",
              }}
            >
              {/* Part header */}
              <div
                style={{
                  padding: "18px 22px",
                  borderBottom: "1px solid var(--bdr)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: "0.56rem",
                      fontFamily: "var(--fm)",
                      color: "var(--red)",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                    }}
                  >
                    {part.part_number}
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--fd)",
                      fontSize: "1rem",
                      fontWeight: 700,
                      marginTop: 2,
                    }}
                  >
                    {part.title_en}
                  </div>
                  {part.title_np && (
                    <div
                      style={{
                        fontFamily: "var(--fn)",
                        fontSize: "0.72rem",
                        color: "var(--ink4)",
                      }}
                    >
                      {part.title_np}
                    </div>
                  )}
                </div>
                <div
                  style={{
                    fontSize: "0.62rem",
                    fontFamily: "var(--fm)",
                    color: "var(--ink5)",
                    textAlign: "right",
                  }}
                >
                  {articles.length} articles
                  {part.article_range && (
                    <div style={{ fontSize: "0.56rem" }}>{part.article_range}</div>
                  )}
                </div>
              </div>

              {/* Articles */}
              <div style={{ padding: "8px 12px" }}>
                {articles.map((article) => (
                  <Link
                    key={article.slug}
                    href={`/constitution/${part.id}/${article.slug}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "10px 12px",
                      borderRadius: 8,
                      fontSize: "0.76rem",
                      transition: "background 0.12s",
                      borderBottom: "1px solid var(--bdr2)",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "var(--fm)",
                        fontSize: "0.58rem",
                        color: "var(--red)",
                        fontWeight: 700,
                        minWidth: 52,
                      }}
                    >
                      {article.article_number}
                    </span>
                    <span style={{ color: "var(--ink2)", flex: 1 }}>
                      {article.title_en}
                    </span>
                    {article.title_np && (
                      <span
                        style={{
                          fontFamily: "var(--fn)",
                          fontSize: "0.62rem",
                          color: "var(--ink5)",
                        }}
                      >
                        {article.title_np}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
