import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllMPs, getMPBySlug, getMPsByParty } from "@/lib/data";
import { PARTY_COLORS, PARTY_NAMES } from "@/lib/types";

// ═══ STATIC GENERATION — generates 275 individual pages at build time ═══
export function generateStaticParams() {
  return getAllMPs().map((mp) => ({ slug: mp.slug }));
}

// ═══ DYNAMIC SEO — unique title, description, OG tags per MP ═══
export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const mp = getMPBySlug(params.slug);
  if (!mp) return { title: "MP Not Found" };

  const partyFull = PARTY_NAMES[mp.party] || mp.party;
  const title = `${mp.name_en} — ${partyFull} MP, ${mp.constituency || mp.type}`;
  const description = mp.bio
    ? mp.bio.slice(0, 160)
    : `${mp.name_en} is a ${mp.type} Member of Parliament representing ${mp.constituency || mp.province} for ${partyFull}. Elected with ${mp.votes.toLocaleString()} votes.`;

  return {
    title,
    description,
    openGraph: {
      title: `${mp.name_en} | Janasarokar`,
      description,
      type: "profile",
      url: `https://janasarokar.com/mp/${mp.slug}`,
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

export default function MPPage({ params }: { params: { slug: string } }) {
  const mp = getMPBySlug(params.slug);
  if (!mp) notFound();

  const partyColor = PARTY_COLORS[mp.party] || PARTY_COLORS.Others;
  const partyFull = PARTY_NAMES[mp.party] || mp.party;
  const hasPhoto = !!mp.photo_url;

  // Get other MPs from the same party for "Related" section
  const partyMPs = getMPsByParty(mp.party)
    .filter((m) => m.slug !== mp.slug)
    .slice(0, 6);

  // Get all MPs for prev/next navigation
  const allMPs = getAllMPs().sort((a, b) => {
    if (a.type === "FPTP" && b.type === "PR") return -1;
    if (a.type === "PR" && b.type === "FPTP") return 1;
    return b.votes - a.votes;
  });
  const currentIdx = allMPs.findIndex((m) => m.slug === mp.slug);
  const prevMP = currentIdx > 0 ? allMPs[currentIdx - 1] : null;
  const nextMP = currentIdx < allMPs.length - 1 ? allMPs[currentIdx + 1] : null;

  const promises =
    typeof mp.promises === "string"
      ? JSON.parse(mp.promises)
      : mp.promises || [];

  // Structured data for Google
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: mp.name_en,
    alternateName: mp.name_np,
    jobTitle: "Member of Parliament",
    memberOf: {
      "@type": "Organization",
      name: partyFull,
    },
    worksFor: {
      "@type": "GovernmentOrganization",
      name: "Nepal House of Representatives",
    },
    description: mp.bio,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article style={{ maxWidth: 800, margin: "0 auto", padding: "32px 24px 60px" }}>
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
          }}
        >
          <Link href="/parliament" style={{ color: "var(--rsp)" }}>
            Parliament
          </Link>
          <span>›</span>
          <span style={{ color: "var(--ink3)" }}>{mp.name_en}</span>
        </nav>

        {/* ═══ PROFILE HEADER ═══ */}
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
          {/* Party color bar */}
          <div style={{ height: 5, background: partyColor }} />

          <div
            style={{
              padding: "28px 28px 24px",
              display: "flex",
              gap: 24,
              alignItems: "flex-start",
              flexWrap: "wrap",
            }}
          >
            {/* Photo */}
            <div
              style={{
                width: 100,
                height: 100,
                borderRadius: 16,
                background: hasPhoto
                  ? `url(/${mp.photo_url}) center/cover`
                  : `${partyColor}18`,
                border: `3px solid ${partyColor}30`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: hasPhoto ? 0 : 36,
                color: partyColor,
                fontFamily: "var(--fd)",
                fontWeight: 800,
                flexShrink: 0,
              }}
            >
              {!hasPhoto && mp.name_en.charAt(0)}
            </div>

            {/* Info */}
            <div style={{ flex: 1, minWidth: 240 }}>
              <h1
                style={{
                  fontFamily: "var(--fd)",
                  fontSize: "1.6rem",
                  fontWeight: 800,
                  lineHeight: 1.15,
                  marginBottom: 4,
                }}
              >
                {mp.name_en}
              </h1>
              {mp.name_np && (
                <div
                  style={{
                    fontFamily: "var(--fn)",
                    fontSize: "0.9rem",
                    color: "var(--ink3)",
                    marginBottom: 12,
                  }}
                >
                  {mp.name_np}
                </div>
              )}

              {/* Badges */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 8,
                  marginBottom: 16,
                }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    padding: "4px 12px",
                    borderRadius: 100,
                    background: `${partyColor}12`,
                    color: partyColor,
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    fontFamily: "var(--fm)",
                  }}
                >
                  <span
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: 2,
                      background: partyColor,
                    }}
                  />
                  {partyFull}
                </span>

                <span
                  style={{
                    padding: "4px 12px",
                    borderRadius: 100,
                    background: "var(--s2)",
                    fontSize: "0.68rem",
                    fontFamily: "var(--fm)",
                    color: "var(--ink3)",
                  }}
                >
                  {mp.type}
                </span>

                {mp.gender && (
                  <span
                    style={{
                      padding: "4px 12px",
                      borderRadius: 100,
                      background: "var(--s2)",
                      fontSize: "0.68rem",
                      fontFamily: "var(--fm)",
                      color: "var(--ink3)",
                    }}
                  >
                    {mp.gender === "M" ? "♂ Male" : "♀ Female"}
                  </span>
                )}

                {mp.age > 0 && (
                  <span
                    style={{
                      padding: "4px 12px",
                      borderRadius: 100,
                      background: "var(--s2)",
                      fontSize: "0.68rem",
                      fontFamily: "var(--fm)",
                      color: "var(--ink3)",
                    }}
                  >
                    Age {mp.age}
                  </span>
                )}
              </div>

              {/* Stats grid */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
                  gap: 12,
                }}
              >
                {mp.constituency && (
                  <div>
                    <div
                      style={{
                        fontSize: "0.56rem",
                        color: "var(--ink5)",
                        fontFamily: "var(--fm)",
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                      }}
                    >
                      Constituency
                    </div>
                    <div
                      style={{
                        fontSize: "0.82rem",
                        fontWeight: 600,
                        color: "var(--ink2)",
                      }}
                    >
                      📍 {mp.constituency}
                    </div>
                  </div>
                )}

                {mp.province && (
                  <div>
                    <div
                      style={{
                        fontSize: "0.56rem",
                        color: "var(--ink5)",
                        fontFamily: "var(--fm)",
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                      }}
                    >
                      Province
                    </div>
                    <div
                      style={{
                        fontSize: "0.82rem",
                        fontWeight: 600,
                        color: "var(--ink2)",
                      }}
                    >
                      {mp.province}
                    </div>
                  </div>
                )}

                {mp.votes > 0 && (
                  <div>
                    <div
                      style={{
                        fontSize: "0.56rem",
                        color: "var(--ink5)",
                        fontFamily: "var(--fm)",
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                      }}
                    >
                      Votes Won
                    </div>
                    <div
                      style={{
                        fontSize: "0.82rem",
                        fontWeight: 700,
                        color: partyColor,
                        fontFamily: "var(--fm)",
                      }}
                    >
                      {mp.votes.toLocaleString()}
                    </div>
                  </div>
                )}

                {mp.margin > 0 && (
                  <div>
                    <div
                      style={{
                        fontSize: "0.56rem",
                        color: "var(--ink5)",
                        fontFamily: "var(--fm)",
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                      }}
                    >
                      Victory Margin
                    </div>
                    <div
                      style={{
                        fontSize: "0.82rem",
                        fontWeight: 700,
                        color: "var(--green)",
                        fontFamily: "var(--fm)",
                      }}
                    >
                      +{mp.margin.toLocaleString()}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ═══ BIO ═══ */}
        {mp.bio && (
          <section
            style={{
              background: "var(--card)",
              border: "1px solid var(--bdr)",
              borderRadius: 16,
              padding: "24px",
              marginBottom: 20,
            }}
          >
            <h2
              style={{
                fontFamily: "var(--fd)",
                fontSize: "1.1rem",
                fontWeight: 700,
                marginBottom: 12,
              }}
            >
              Biography
            </h2>
            <p
              style={{
                fontSize: "0.82rem",
                color: "var(--ink3)",
                lineHeight: 1.8,
              }}
            >
              {mp.bio}
            </p>
          </section>
        )}

        {/* ═══ PROMISES ═══ */}
        {promises.length > 0 && (
          <section
            style={{
              background: "var(--card)",
              border: "1px solid var(--bdr)",
              borderRadius: 16,
              padding: "24px",
              marginBottom: 20,
            }}
          >
            <h2
              style={{
                fontFamily: "var(--fd)",
                fontSize: "1.1rem",
                fontWeight: 700,
                marginBottom: 12,
              }}
            >
              🎯 Key Promises
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {promises.map((promise: string, i: number) => (
                <div
                  key={i}
                  style={{
                    padding: "10px 14px",
                    borderRadius: 10,
                    background: "var(--s2)",
                    fontSize: "0.78rem",
                    color: "var(--ink2)",
                    lineHeight: 1.5,
                    borderLeft: `3px solid ${partyColor}`,
                  }}
                >
                  {promise}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ═══ SAME PARTY MPs ═══ */}
        {partyMPs.length > 0 && (
          <section
            style={{
              marginBottom: 20,
            }}
          >
            <h2
              style={{
                fontFamily: "var(--fd)",
                fontSize: "1.1rem",
                fontWeight: 700,
                marginBottom: 14,
              }}
            >
              More {mp.party} Members
            </h2>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
                gap: 10,
              }}
            >
              {partyMPs.map((related) => (
                <Link
                  key={related.slug}
                  href={`/mp/${related.slug}`}
                  style={{
                    background: "var(--card)",
                    border: "1px solid var(--bdr)",
                    borderRadius: 12,
                    padding: "12px",
                    fontSize: "0.72rem",
                    transition: "all 0.15s",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 6,
                      background: related.photo_url
                        ? `url(/${related.photo_url}) center/cover`
                        : `${partyColor}18`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: related.photo_url ? 0 : 12,
                      color: partyColor,
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {!related.photo_url && related.name_en.charAt(0)}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, color: "var(--ink)" }}>
                      {related.name_en.split(" ").slice(0, 2).join(" ")}
                    </div>
                    <div style={{ fontSize: "0.58rem", color: "var(--ink4)" }}>
                      {related.constituency || related.type}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* ═══ PREV / NEXT ═══ */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            marginTop: 32,
            paddingTop: 24,
            borderTop: "1px solid var(--bdr)",
          }}
        >
          {prevMP ? (
            <Link
              href={`/mp/${prevMP.slug}`}
              style={{
                fontSize: "0.74rem",
                color: "var(--rsp)",
                fontWeight: 600,
              }}
            >
              ← {prevMP.name_en.split(" ").slice(0, 2).join(" ")}
            </Link>
          ) : (
            <span />
          )}
          {nextMP ? (
            <Link
              href={`/mp/${nextMP.slug}`}
              style={{
                fontSize: "0.74rem",
                color: "var(--rsp)",
                fontWeight: 600,
              }}
            >
              {nextMP.name_en.split(" ").slice(0, 2).join(" ")} →
            </Link>
          ) : (
            <span />
          )}
        </div>
      </article>
    </>
  );
}
