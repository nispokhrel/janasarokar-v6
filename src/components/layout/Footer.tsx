import Link from "next/link";

export function Footer() {
  return (
    <footer
      style={{
        borderTop: "1px solid var(--bdr)",
        padding: "40px 24px",
        background: "var(--s1)",
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          gap: 32,
        }}
      >
        <div style={{ maxWidth: 320 }}>
          <div
            style={{
              fontFamily: "var(--fd)",
              fontWeight: 800,
              fontSize: "1.2rem",
              marginBottom: 8,
            }}
          >
            जनसरोकार
          </div>
          <p
            style={{
              fontSize: "0.78rem",
              color: "var(--ink3)",
              lineHeight: 1.6,
            }}
          >
            Nepal&apos;s definitive civic accountability platform. Every vote,
            every bill, every rupee — tracked for the public record.
          </p>
          <p
            style={{
              fontSize: "0.65rem",
              color: "var(--ink5)",
              marginTop: 8,
              fontFamily: "var(--fm)",
            }}
          >
            Data integrity is non-negotiable. All parties scored equally.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            gap: 48,
            flexWrap: "wrap",
            fontSize: "0.78rem",
          }}
        >
          <div>
            <div
              style={{
                fontWeight: 700,
                marginBottom: 12,
                fontSize: "0.7rem",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: "var(--ink4)",
              }}
            >
              Platform
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <Link href="/parliament" style={{ color: "var(--ink3)" }}>
                Parliament
              </Link>
              <Link href="/promises" style={{ color: "var(--ink3)" }}>
                Promises
              </Link>
              <Link href="/constitution" style={{ color: "var(--ink3)" }}>
                Constitution
              </Link>
              <Link href="/news" style={{ color: "var(--ink3)" }}>
                News
              </Link>
            </div>
          </div>

          <div>
            <div
              style={{
                fontWeight: 700,
                marginBottom: 12,
                fontSize: "0.7rem",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: "var(--ink4)",
              }}
            >
              About
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <Link href="/forum" style={{ color: "var(--ink3)" }}>
                Forum
              </Link>
              <a
                href="https://technicalgurkha.com"
                target="_blank"
                rel="noopener"
                style={{ color: "var(--ink3)" }}
              >
                Technical Gurkha
              </a>
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          maxWidth: 1200,
          margin: "24px auto 0",
          paddingTop: 24,
          borderTop: "1px solid var(--bdr)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <span
          style={{
            fontSize: "0.65rem",
            color: "var(--ink5)",
            fontFamily: "var(--fm)",
          }}
        >
          © 2026 Janasarokar · Built by Nishant Pokhrel
        </span>
        <span
          style={{
            fontSize: "0.62rem",
            color: "var(--ink5)",
            fontFamily: "var(--fn)",
          }}
        >
          जनता नै शक्ति — The people are the power
        </span>
      </div>
    </footer>
  );
}
