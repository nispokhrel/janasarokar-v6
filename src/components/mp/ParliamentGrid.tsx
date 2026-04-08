"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import type { MP } from "@/lib/types";
import { PARTY_COLORS, PARTY_NAMES, PROVINCES } from "@/lib/types";

interface Props {
  mps: MP[];
}

export function ParliamentGrid({ mps }: Props) {
  const [search, setSearch] = useState("");
  const [partyFilter, setPartyFilter] = useState("All");
  const [provinceFilter, setProvinceFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  const parties = useMemo(() => {
    const counts: Record<string, number> = {};
    mps.forEach((mp) => {
      counts[mp.party] = (counts[mp.party] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [mps]);

  const filtered = useMemo(() => {
    return mps.filter((mp) => {
      if (search) {
        const q = search.toLowerCase();
        const match =
          mp.name_en.toLowerCase().includes(q) ||
          mp.name_np.includes(search) ||
          mp.constituency.toLowerCase().includes(q) ||
          mp.party.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (partyFilter !== "All" && mp.party !== partyFilter) return false;
      if (provinceFilter !== "All" && mp.province !== provinceFilter) return false;
      if (typeFilter !== "All" && mp.type !== typeFilter) return false;
      return true;
    });
  }, [mps, search, partyFilter, provinceFilter, typeFilter]);

  return (
    <>
      {/* Filters */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 10,
          marginBottom: 24,
          alignItems: "center",
        }}
      >
        {/* Search */}
        <input
          type="text"
          placeholder="Search by name, constituency…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            flex: "1 1 220px",
            padding: "9px 14px",
            borderRadius: 10,
            border: "1px solid var(--bdr)",
            background: "var(--s2)",
            color: "var(--ink)",
            fontSize: "0.78rem",
            fontFamily: "var(--fb)",
            outline: "none",
            minWidth: 200,
          }}
        />

        {/* Party */}
        <select
          value={partyFilter}
          onChange={(e) => setPartyFilter(e.target.value)}
          style={{
            padding: "9px 12px",
            borderRadius: 10,
            border: "1px solid var(--bdr)",
            background: "var(--s2)",
            color: "var(--ink)",
            fontSize: "0.74rem",
            fontFamily: "var(--fb)",
            cursor: "pointer",
          }}
        >
          <option value="All">All Parties</option>
          {parties.map(([party, count]) => (
            <option key={party} value={party}>
              {party} ({count})
            </option>
          ))}
        </select>

        {/* Province */}
        <select
          value={provinceFilter}
          onChange={(e) => setProvinceFilter(e.target.value)}
          style={{
            padding: "9px 12px",
            borderRadius: 10,
            border: "1px solid var(--bdr)",
            background: "var(--s2)",
            color: "var(--ink)",
            fontSize: "0.74rem",
            fontFamily: "var(--fb)",
            cursor: "pointer",
          }}
        >
          <option value="All">All Provinces</option>
          {PROVINCES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        {/* Type */}
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          style={{
            padding: "9px 12px",
            borderRadius: 10,
            border: "1px solid var(--bdr)",
            background: "var(--s2)",
            color: "var(--ink)",
            fontSize: "0.74rem",
            fontFamily: "var(--fb)",
            cursor: "pointer",
          }}
        >
          <option value="All">All Types</option>
          <option value="FPTP">FPTP Only (165)</option>
          <option value="PR">PR Only (110)</option>
        </select>
      </div>

      {/* Result count */}
      <div
        style={{
          fontSize: "0.68rem",
          fontFamily: "var(--fm)",
          color: "var(--ink4)",
          marginBottom: 16,
        }}
      >
        Showing {filtered.length} of {mps.length} MPs
        {partyFilter !== "All" && (
          <span
            style={{
              marginLeft: 8,
              padding: "2px 8px",
              borderRadius: 100,
              background:
                (PARTY_COLORS[partyFilter] || PARTY_COLORS.Others) + "15",
              color: PARTY_COLORS[partyFilter] || PARTY_COLORS.Others,
              fontWeight: 600,
            }}
          >
            {partyFilter}
          </span>
        )}
      </div>

      {/* Party bar */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 6,
          marginBottom: 20,
        }}
      >
        <button
          onClick={() => setPartyFilter("All")}
          style={{
            padding: "4px 12px",
            borderRadius: 100,
            border: "1px solid var(--bdr)",
            background: partyFilter === "All" ? "var(--ink)" : "transparent",
            color: partyFilter === "All" ? "var(--bg)" : "var(--ink3)",
            fontSize: "0.66rem",
            fontFamily: "var(--fm)",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          All 275
        </button>
        {parties.map(([party, count]) => (
          <button
            key={party}
            onClick={() => setPartyFilter(partyFilter === party ? "All" : party)}
            style={{
              padding: "4px 12px",
              borderRadius: 100,
              border: `1px solid ${partyFilter === party ? (PARTY_COLORS[party] || PARTY_COLORS.Others) : "var(--bdr)"}`,
              background:
                partyFilter === party
                  ? (PARTY_COLORS[party] || PARTY_COLORS.Others) + "15"
                  : "transparent",
              color:
                partyFilter === party
                  ? PARTY_COLORS[party] || PARTY_COLORS.Others
                  : "var(--ink4)",
              fontSize: "0.66rem",
              fontFamily: "var(--fm)",
              cursor: "pointer",
              fontWeight: partyFilter === party ? 700 : 400,
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: 2,
                background: PARTY_COLORS[party] || PARTY_COLORS.Others,
              }}
            />
            {party} {count}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
          gap: 14,
        }}
      >
        {filtered.map((mp) => (
          <MPCard key={mp.slug} mp={mp} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div
          style={{
            textAlign: "center",
            padding: "60px 20px",
            color: "var(--ink4)",
          }}
        >
          <div style={{ fontSize: "2rem", marginBottom: 12 }}>🔍</div>
          <div style={{ fontSize: "0.82rem" }}>No MPs match your filters</div>
        </div>
      )}
    </>
  );
}

function MPCard({ mp }: { mp: MP }) {
  const partyColor = PARTY_COLORS[mp.party] || PARTY_COLORS.Others;
  const hasPhoto = !!mp.photo_url;

  return (
    <Link
      href={`/mp/${mp.slug}`}
      style={{
        background: "var(--card)",
        border: "1px solid var(--bdr)",
        borderRadius: 14,
        overflow: "hidden",
        transition: "all 0.2s var(--ease)",
        display: "block",
        position: "relative",
      }}
    >
      {/* Top accent */}
      <div style={{ height: 3, background: partyColor }} />

      <div style={{ padding: "16px 14px" }}>
        {/* Photo + name */}
        <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 10,
              background: hasPhoto ? `url(/${mp.photo_url}) center/cover` : `${partyColor}18`,
              border: `2px solid ${partyColor}30`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: hasPhoto ? 0 : 18,
              flexShrink: 0,
              color: partyColor,
              fontFamily: "var(--fd)",
              fontWeight: 700,
            }}
          >
            {!hasPhoto && mp.name_en.charAt(0)}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: "0.78rem",
                fontWeight: 700,
                fontFamily: "var(--fd)",
                lineHeight: 1.2,
                marginBottom: 2,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {mp.name_en}
            </div>
            {mp.name_np && (
              <div
                style={{
                  fontSize: "0.62rem",
                  fontFamily: "var(--fn)",
                  color: "var(--ink4)",
                  lineHeight: 1.2,
                  marginBottom: 4,
                }}
              >
                {mp.name_np}
              </div>
            )}
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 3,
                padding: "1px 6px",
                borderRadius: 100,
                background: `${partyColor}12`,
                color: partyColor,
                fontSize: "0.56rem",
                fontWeight: 700,
                fontFamily: "var(--fm)",
              }}
            >
              <span
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: 1,
                  background: partyColor,
                }}
              />
              {mp.party}
            </span>
          </div>
        </div>

        {/* Meta row */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 12,
            paddingTop: 10,
            borderTop: "1px solid var(--bdr)",
            fontSize: "0.58rem",
            color: "var(--ink4)",
            fontFamily: "var(--fm)",
          }}
        >
          <span>📍 {mp.constituency || mp.type}</span>
          {mp.votes > 0 && (
            <span style={{ color: "var(--ink3)" }}>
              {mp.votes.toLocaleString()} votes
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
