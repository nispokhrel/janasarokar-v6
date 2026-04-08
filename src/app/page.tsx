import Link from "next/link";
import { getAllMPs, getAllArticles, getAllPromises, getPromiseStats } from "@/lib/data";
import { PARTY_COLORS } from "@/lib/types";
import { CountdownClient } from "@/components/layout/Countdown";

export default function HomePage() {
  const mps = getAllMPs();
  const articles = getAllArticles();
  const promises = getAllPromises();
  const promiseStats = getPromiseStats();

  const partyCounts: Record<string, number> = {};
  mps.forEach((mp) => {
    partyCounts[mp.party] = (partyCounts[mp.party] || 0) + 1;
  });

  const sortedParties = Object.entries(partyCounts).sort(
    (a, b) => b[1] - a[1]
  );

  return (
    <>
      {/* ═══ HERO ═══ */}
      <section
        style={{
          position: "relative",
          padding: "60px 24px 40px",
          textAlign: "center",
          overflow: "hidden",
        }}
      >
        {/* Subtle radial glow */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse 60% 40% at 50% 20%, rgba(29,78,216,.04) 0%, transparent 50%), radial-gradient(ellipse 40% 30% at 80% 80%, rgba(196,16,37,.03) 0%, transparent 40%)",
            pointerEvents: "none",
          }}
        />

        <div style={{ position: "relative", maxWidth: 800, margin: "0 auto" }}>
          {/* Eye badge */}
          <div
            className="fu fu1"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "5px 14px",
              borderRadius: 100,
              background: "var(--s2)",
              border: "1px solid var(--bdr)",
              fontSize: "0.68rem",
              color: "var(--ink3)",
              fontFamily: "var(--fm)",
              marginBottom: 20,
            }}
          >
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--green-lt)", boxShadow: "0 0 6px rgba(14,158,120,.4)" }} />
            जनसरोकार · Nepal Parliament Watch 2082
          </div>

          <h1
            className="fu fu2"
            style={{
              fontFamily: "var(--fd)",
              fontSize: "clamp(2rem, 5vw, 3.2rem)",
              fontWeight: 800,
              lineHeight: 1.1,
              marginBottom: 16,
              letterSpacing: "-0.01em",
            }}
          >
            Citizens Watching
            <br />
            <span style={{ color: "var(--red)" }}>Democracy</span>
          </h1>

          <p
            className="fu fu3"
            style={{
              fontSize: "1rem",
              color: "var(--ink3)",
              maxWidth: 560,
              margin: "0 auto 12px",
              lineHeight: 1.7,
            }}
          >
            Nepal&apos;s 275 lawmakers made promises. We track every one.
          </p>

          <p
            className="fu fu4"
            style={{
              fontSize: "0.82rem",
              color: "var(--ink4)",
              maxWidth: 480,
              margin: "0 auto 28px",
              lineHeight: 1.6,
            }}
          >
            <strong style={{ color: "var(--ink2)" }}>182 seats. The largest mandate in Nepal&apos;s history.</strong>{" "}
            The clock is running —{" "}
            <span style={{ color: "var(--red)", fontWeight: 700 }}>
              every vote, every bill, every rupee
            </span>{" "}
            tracked for the public record.
          </p>

          {/* Seat chips */}
          <div
            className="fu fu4"
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 12,
              flexWrap: "wrap",
              marginBottom: 32,
            }}
          >
            {sortedParties.slice(0, 6).map(([party, count]) => (
              <Link
                key={party}
                href={`/parliament?party=${party}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "6px 14px",
                  borderRadius: 100,
                  background: "var(--card)",
                  border: "1px solid var(--bdr)",
                  boxShadow: "var(--sh1)",
                  fontSize: "0.72rem",
                  fontFamily: "var(--fm)",
                  transition: "all 0.15s",
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 2,
                    background:
                      PARTY_COLORS[party] || PARTY_COLORS.Others,
                  }}
                />
                <span style={{ color: "var(--ink3)" }}>{party}</span>
                <span
                  style={{
                    fontWeight: 700,
                    color:
                      PARTY_COLORS[party] || PARTY_COLORS.Others,
                  }}
                >
                  {count}
                </span>
              </Link>
            ))}
          </div>

          {/* Countdown */}
          <CountdownClient />
        </div>
      </section>

      {/* ═══ STATS BAR ═══ */}
      <section
        style={{
          padding: "0 24px 40px",
          maxWidth: 1200,
          margin: "0 auto",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
            gap: 12,
          }}
        >
          {[
            { n: 275, label: "Elected MPs", labelNp: "सांसद", color: "var(--rsp)", href: "/parliament" },
            { n: 48, label: "RSP Promises", labelNp: "प्रतिबद्धता", color: "var(--gold)", href: "/promises" },
            { n: 310, label: "Constitution Articles", labelNp: "संविधान", color: "var(--red)", href: "/constitution" },
            { n: 16, label: "News Sources", labelNp: "स्रोत", color: "var(--green-lt)", href: "/news" },
          ].map((stat) => (
            <Link
              key={stat.label}
              href={stat.href}
              style={{
                background: "var(--card)",
                border: "1px solid var(--bdr)",
                borderRadius: 16,
                padding: "20px 16px",
                textAlign: "center",
                boxShadow: "var(--sh1)",
                transition: "all 0.2s",
                cursor: "pointer",
              }}
            >
              <div
                style={{
                  fontFamily: "var(--fd)",
                  fontSize: "1.8rem",
                  fontWeight: 800,
                  color: stat.color,
                  lineHeight: 1,
                }}
              >
                {stat.n}
              </div>
              <div
                style={{
                  fontSize: "0.72rem",
                  color: "var(--ink3)",
                  marginTop: 4,
                }}
              >
                {stat.label}
              </div>
              <div
                style={{
                  fontSize: "0.6rem",
                  color: "var(--ink5)",
                  fontFamily: "var(--fn)",
                }}
              >
                {stat.labelNp}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ═══ FEATURE CARDS ═══ */}
      <section
        style={{
          padding: "0 24px 60px",
          maxWidth: 1200,
          margin: "0 auto",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: 20,
          }}
        >
          {/* Parliament Card */}
          <Link
            href="/parliament"
            style={{
              background: "var(--card)",
              border: "1px solid var(--bdr)",
              borderRadius: 16,
              overflow: "hidden",
              boxShadow: "var(--sh2)",
              transition: "all 0.25s",
              display: "block",
            }}
          >
            <div
              style={{
                height: 6,
                background: `linear-gradient(90deg, var(--rsp) 0%, var(--rsp) ${(182/275*100)}%, var(--nc) ${(182/275*100)}%, var(--nc) ${((182+38)/275*100)}%, var(--uml) ${((182+38)/275*100)}%, var(--uml) ${((182+38+25)/275*100)}%, var(--ind) ${((182+38+25)/275*100)}%, var(--ind) 100%)`,
              }}
            />
            <div style={{ padding: "24px" }}>
              <div
                style={{
                  fontSize: "0.62rem",
                  color: "var(--rsp)",
                  fontFamily: "var(--fm)",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  marginBottom: 8,
                }}
              >
                🏛️ House of Representatives 2082
              </div>
              <h3
                style={{
                  fontFamily: "var(--fd)",
                  fontSize: "1.3rem",
                  fontWeight: 700,
                  marginBottom: 8,
                }}
              >
                275 Members of Parliament
              </h3>
              <p style={{ fontSize: "0.78rem", color: "var(--ink3)", lineHeight: 1.6 }}>
                Every MP profiled — photos, constituency, votes, party affiliation.
                Search by name, filter by province, track by party.
              </p>
              <div
                style={{
                  marginTop: 16,
                  fontSize: "0.72rem",
                  fontWeight: 600,
                  color: "var(--rsp)",
                }}
              >
                View all MPs →
              </div>
            </div>
          </Link>

          {/* Constitution Card */}
          <Link
            href="/constitution"
            style={{
              background: "var(--card)",
              border: "1px solid var(--bdr)",
              borderRadius: 16,
              overflow: "hidden",
              boxShadow: "var(--sh2)",
              transition: "all 0.25s",
              display: "block",
            }}
          >
            <div style={{ height: 6, background: "var(--red)" }} />
            <div style={{ padding: "24px" }}>
              <div
                style={{
                  fontSize: "0.62rem",
                  color: "var(--red)",
                  fontFamily: "var(--fm)",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  marginBottom: 8,
                }}
              >
                📜 संविधान 2072
              </div>
              <h3
                style={{
                  fontFamily: "var(--fd)",
                  fontSize: "1.3rem",
                  fontWeight: 700,
                  marginBottom: 8,
                }}
              >
                Constitution of Nepal
              </h3>
              <p style={{ fontSize: "0.78rem", color: "var(--ink3)", lineHeight: 1.6 }}>
                310 articles explained in plain language. Every article with layman
                explanations, good/bad analysis, and AI-powered Q&A.
              </p>
              <div
                style={{
                  marginTop: 16,
                  fontSize: "0.72rem",
                  fontWeight: 600,
                  color: "var(--red)",
                }}
              >
                Explore Constitution →
              </div>
            </div>
          </Link>

          {/* Promises Card */}
          <Link
            href="/promises"
            style={{
              background: "var(--card)",
              border: "1px solid var(--bdr)",
              borderRadius: 16,
              overflow: "hidden",
              boxShadow: "var(--sh2)",
              transition: "all 0.25s",
              display: "block",
            }}
          >
            <div style={{ height: 6, background: "var(--gold)" }} />
            <div style={{ padding: "24px" }}>
              <div
                style={{
                  fontSize: "0.62rem",
                  color: "var(--gold)",
                  fontFamily: "var(--fm)",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  marginBottom: 8,
                }}
              >
                🎯 Promise Tracker
              </div>
              <h3
                style={{
                  fontFamily: "var(--fd)",
                  fontSize: "1.3rem",
                  fontWeight: 700,
                  marginBottom: 8,
                }}
              >
                48 Government Commitments
              </h3>
              <p style={{ fontSize: "0.78rem", color: "var(--ink3)", lineHeight: 1.6 }}>
                Track every RSP manifesto promise — from anti-corruption to education reform.
                {" "}{promiseStats.progress} in progress, {promiseStats.done} completed.
              </p>
              <div
                style={{
                  marginTop: 16,
                  fontSize: "0.72rem",
                  fontWeight: 600,
                  color: "var(--gold)",
                }}
              >
                Track Promises →
              </div>
            </div>
          </Link>
        </div>
      </section>
    </>
  );
}
