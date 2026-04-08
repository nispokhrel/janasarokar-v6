"use client";

import { useEffect, useState } from "react";

// Mandate started: March 27, 2026 12:34 PM NPT
const MANDATE_START = new Date("2026-03-27T06:49:00Z"); // NPT = UTC+5:45
const MANDATE_YEARS = 5;
const MANDATE_END = new Date(MANDATE_START);
MANDATE_END.setFullYear(MANDATE_END.getFullYear() + MANDATE_YEARS);

export function CountdownClient() {
  const [elapsed, setElapsed] = useState({ days: 0, hours: 0, mins: 0 });
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    function update() {
      const now = new Date();
      const diff = now.getTime() - MANDATE_START.getTime();
      const total = MANDATE_END.getTime() - MANDATE_START.getTime();

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      setElapsed({ days, hours, mins });
      setProgress(Math.min((diff / total) * 100, 100));
    }

    update();
    const timer = setInterval(update, 60000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 16,
        padding: "10px 20px",
        borderRadius: 12,
        background: "var(--s2)",
        border: "1px solid var(--bdr)",
        fontSize: "0.72rem",
        fontFamily: "var(--fm)",
        color: "var(--ink3)",
      }}
    >
      <span>⏱️ Mandate Clock</span>
      <span style={{ fontWeight: 700, color: "var(--ink)" }}>
        {elapsed.days}d {elapsed.hours}h {elapsed.mins}m
      </span>
      <span style={{ color: "var(--ink5)", fontSize: "0.62rem" }}>
        {progress.toFixed(1)}% of 5yr term
      </span>
    </div>
  );
}
