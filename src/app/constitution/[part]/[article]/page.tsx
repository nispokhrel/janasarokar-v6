import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllArticles, getAllParts, getArticlesByPart } from "@/lib/data";

export function generateStaticParams() {
  const articles = getAllArticles();
  const parts = getAllParts();
  return articles.map((a) => ({
    part: String(a.part_id),
    article: a.slug,
  }));
}

export function generateMetadata({
  params,
}: {
  params: { part: string; article: string };
}): Metadata {
  const article = getAllArticles().find((a) => a.slug === params.article);
  if (!article) return { title: "Article Not Found" };

  return {
    title: `${article.article_number}: ${article.title_en} — Nepal Constitution`,
    description:
      article.layman_explanation?.slice(0, 160) ||
      `Read ${article.article_number} of Nepal's Constitution 2072: ${article.title_en}. Plain English explanation and analysis.`,
    openGraph: {
      title: `${article.article_number}: ${article.title_en} | Janasarokar`,
      description: article.layman_explanation?.slice(0, 160),
    },
  };
}

export default function ArticlePage({
  params,
}: {
  params: { part: string; article: string };
}) {
  const allArticles = getAllArticles();
  const article = allArticles.find((a) => a.slug === params.article);
  if (!article) notFound();

  const parts = getAllParts();
  const part = parts.find((p) => p.id === article.part_id);
  const partArticles = getArticlesByPart(article.part_id);

  // Prev/next within part
  const idx = partArticles.findIndex((a) => a.slug === article.slug);
  const prev = idx > 0 ? partArticles[idx - 1] : null;
  const next = idx < partArticles.length - 1 ? partArticles[idx + 1] : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Legislation",
    name: `${article.article_number}: ${article.title_en}`,
    legislationType: "Constitution",
    jurisdiction: {
      "@type": "AdministrativeArea",
      name: "Nepal",
    },
    description: article.layman_explanation,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article style={{ maxWidth: 780, margin: "0 auto", padding: "32px 24px 60px" }}>
        {/* Breadcrumb */}
        <nav
          style={{
            fontSize: "0.68rem",
            color: "var(--ink4)",
            marginBottom: 24,
            fontFamily: "var(--fm)",
            display: "flex",
            alignItems: "center",
            gap: 6,
            flexWrap: "wrap",
          }}
        >
          <Link href="/constitution" style={{ color: "var(--red)" }}>
            Constitution
          </Link>
          <span>›</span>
          {part && (
            <>
              <span>{part.part_number}</span>
              <span>›</span>
            </>
          )}
          <span style={{ color: "var(--ink3)" }}>{article.article_number}</span>
        </nav>

        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <div
            style={{
              fontSize: "0.62rem",
              fontFamily: "var(--fm)",
              color: "var(--red)",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              marginBottom: 6,
            }}
          >
            {article.article_number} · {part?.part_number}
          </div>
          <h1
            style={{
              fontFamily: "var(--fd)",
              fontSize: "clamp(1.4rem, 4vw, 2rem)",
              fontWeight: 800,
              lineHeight: 1.2,
              marginBottom: 6,
            }}
          >
            {article.title_en}
          </h1>
          {article.title_np && (
            <div
              style={{
                fontFamily: "var(--fn)",
                fontSize: "1rem",
                color: "var(--ink3)",
              }}
            >
              {article.title_np}
            </div>
          )}
        </div>

        {/* Original text */}
        {article.original_text && (
          <section
            style={{
              background: "var(--s2)",
              border: "1px solid var(--bdr)",
              borderRadius: 14,
              padding: "22px",
              marginBottom: 20,
              borderLeft: "4px solid var(--red)",
            }}
          >
            <div
              style={{
                fontSize: "0.6rem",
                fontFamily: "var(--fm)",
                color: "var(--red)",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                marginBottom: 10,
              }}
            >
              Original Text
            </div>
            <p
              style={{
                fontSize: "0.84rem",
                color: "var(--ink2)",
                lineHeight: 1.8,
                fontFamily: "var(--fd)",
                fontStyle: "italic",
              }}
            >
              {article.original_text}
            </p>
          </section>
        )}

        {/* Layman explanation */}
        {article.layman_explanation && (
          <section
            style={{
              background: "var(--card)",
              border: "1px solid var(--bdr)",
              borderRadius: 14,
              padding: "22px",
              marginBottom: 20,
              borderLeft: "4px solid var(--rsp)",
            }}
          >
            <div
              style={{
                fontSize: "0.6rem",
                fontFamily: "var(--fm)",
                color: "var(--rsp)",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                marginBottom: 10,
              }}
            >
              💡 Plain Language Explanation
            </div>
            <p
              style={{
                fontSize: "0.84rem",
                color: "var(--ink2)",
                lineHeight: 1.8,
              }}
            >
              {article.layman_explanation}
            </p>
          </section>
        )}

        {/* Nepali explanation */}
        {article.nepali_explanation && (
          <section
            style={{
              background: "var(--card)",
              border: "1px solid var(--bdr)",
              borderRadius: 14,
              padding: "22px",
              marginBottom: 20,
              borderLeft: "4px solid var(--gold)",
            }}
          >
            <div
              style={{
                fontSize: "0.6rem",
                fontFamily: "var(--fm)",
                color: "var(--gold)",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                marginBottom: 10,
              }}
            >
              🇳🇵 नेपाली व्याख्या
            </div>
            <p
              style={{
                fontSize: "0.84rem",
                fontFamily: "var(--fn)",
                color: "var(--ink2)",
                lineHeight: 2,
              }}
            >
              {article.nepali_explanation}
            </p>
          </section>
        )}

        {/* Good/Bad analysis */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: 14,
            marginBottom: 32,
          }}
        >
          {article.good_aspect && (
            <div
              style={{
                background: "var(--card)",
                border: "1px solid var(--bdr)",
                borderRadius: 14,
                padding: "18px",
                borderLeft: "4px solid var(--green)",
              }}
            >
              <div
                style={{
                  fontSize: "0.6rem",
                  fontFamily: "var(--fm)",
                  color: "var(--green)",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  marginBottom: 8,
                }}
              >
                ✅ Strengths
              </div>
              <p style={{ fontSize: "0.78rem", color: "var(--ink3)", lineHeight: 1.7 }}>
                {article.good_aspect}
              </p>
            </div>
          )}

          {article.bad_aspect && (
            <div
              style={{
                background: "var(--card)",
                border: "1px solid var(--bdr)",
                borderRadius: 14,
                padding: "18px",
                borderLeft: "4px solid var(--red)",
              }}
            >
              <div
                style={{
                  fontSize: "0.6rem",
                  fontFamily: "var(--fm)",
                  color: "var(--red)",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  marginBottom: 8,
                }}
              >
                ⚠️ Concerns
              </div>
              <p style={{ fontSize: "0.78rem", color: "var(--ink3)", lineHeight: 1.7 }}>
                {article.bad_aspect}
              </p>
            </div>
          )}
        </div>

        {/* Prev/Next */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            paddingTop: 24,
            borderTop: "1px solid var(--bdr)",
          }}
        >
          {prev ? (
            <Link
              href={`/constitution/${article.part_id}/${prev.slug}`}
              style={{ fontSize: "0.74rem", color: "var(--red)", fontWeight: 600 }}
            >
              ← {prev.article_number}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              href={`/constitution/${article.part_id}/${next.slug}`}
              style={{ fontSize: "0.74rem", color: "var(--red)", fontWeight: 600 }}
            >
              {next.article_number} →
            </Link>
          ) : (
            <span />
          )}
        </div>
      </article>
    </>
  );
}
