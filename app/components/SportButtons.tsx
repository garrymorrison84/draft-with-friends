"use client";

import { useEffect, useState } from "react";
import { getCollegeFootballSlate } from "../football/lib/collegeWeek";
import { getCurrentNflWeek } from "../nfl/lib/nflWeek";

const SHOW_GOLF_POOL_ON_HOME = false;

async function loadReplay(endpoint: string) {
  const response = await fetch(endpoint, { cache: "no-store" });
  const data = await response.json();
  const week = Number(data?.replay?.week);
  return response.ok && week > 0
    ? {
        week: Math.min(18, week),
        label: String(data?.replay?.label || ""),
        stage: String(data?.replay?.stage || "regular-season"),
      }
    : null;
}

function collegePoolCta(stage: string, label: string) {
  const postseasonLabels: Record<string, string> = {
    "conference-championships": "Create Conference Championship Fantasy Football Pool",
    "cfp-first-round": "Create College Football Playoff First Round Pool",
    "cfp-quarterfinals": "Create College Football Playoff Quarterfinal Pool",
    "cfp-semifinals": "Create College Football Playoff Semifinal Pool",
    "cfp-national-championship": "Create College Football Playoff Championship Pool",
  };
  return postseasonLabels[stage] || `Create ${label} College Fantasy Football Pool`;
}

export default function SportButtons({ className = "" }: { className?: string }) {
  const initialCollegeSlate = getCollegeFootballSlate();
  const [collegeCta, setCollegeCta] = useState(() =>
    collegePoolCta(initialCollegeSlate.id, initialCollegeSlate.label)
  );
  const [nflWeek, setNflWeek] = useState(() => getCurrentNflWeek());

  useEffect(() => {
    let active = true;

    async function loadCurrentWeeks() {
      const [collegeResult, nflResult] = await Promise.allSettled([
        loadReplay("/api/football/replay"),
        loadReplay("/api/nfl/replay"),
      ]);

      if (!active) return;
      if (collegeResult.status === "fulfilled" && collegeResult.value) {
        setCollegeCta(
          collegePoolCta(
            collegeResult.value.stage,
            collegeResult.value.label || `Week ${collegeResult.value.week}`
          )
        );
      }
      if (nflResult.status === "fulfilled" && nflResult.value) {
        setNflWeek((current) => Math.max(current, nflResult.value?.week || current));
      }
    }

    void loadCurrentWeeks();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className={`relative z-10 ${className}`}>
      <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-slate-400">
        Pick Your Sport
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <a
          href="/football"
          className="flex min-h-[4.6rem] items-center justify-center rounded-2xl bg-emerald-400 px-5 py-4 text-center text-base font-black leading-5 text-slate-950 shadow-lg shadow-emerald-400/20 transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-300 hover:shadow-[0_18px_38px_rgba(52,211,153,0.3)]"
        >
          {collegeCta}
        </a>
        <a
          href="/nfl"
          className="flex min-h-[4.6rem] items-center justify-center rounded-2xl bg-emerald-400 px-5 py-4 text-center text-base font-black leading-5 text-slate-950 shadow-lg shadow-emerald-400/20 transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-300 hover:shadow-[0_18px_38px_rgba(52,211,153,0.3)]"
        >
          Create Week {nflWeek} NFL Fantasy Football Pool
        </a>
        {SHOW_GOLF_POOL_ON_HOME ? (
          <a
            href="/create-pool"
            className="flex min-h-[4.6rem] items-center justify-center rounded-2xl bg-emerald-400 px-5 py-4 text-center text-base font-black leading-5 text-slate-950 shadow-lg shadow-emerald-400/20 transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-300 hover:shadow-[0_18px_38px_rgba(52,211,153,0.3)]"
          >
            Create PGA Event Pool
          </a>
        ) : null}
      </div>
    </div>
  );
}
