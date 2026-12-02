const millisecondsPerWeek = 7 * 24 * 60 * 60 * 1000;

export type CollegeFootballPostseasonStageId =
  | "conference-championships"
  | "cfp-first-round"
  | "cfp-quarterfinals"
  | "cfp-semifinals"
  | "cfp-national-championship";

export type CollegeFootballSlate = {
  id: "regular-season" | CollegeFootballPostseasonStageId;
  label: string;
  week: number;
  startDateAfter?: string;
  startDateBefore?: string;
};

function postseasonStages(seasonYear: number) {
  const nextYear = seasonYear + 1;
  return [
    {
      id: "conference-championships" as const,
      label: "Conference Championship Weekend",
      activeFrom: `${seasonYear}-11-29T05:00:00Z`,
      activeUntil: `${seasonYear}-12-07T05:00:00Z`,
      startDateAfter: `${seasonYear}-12-04T04:59:59Z`,
      startDateBefore: `${seasonYear}-12-06T05:00:00Z`,
    },
    {
      id: "cfp-first-round" as const,
      label: "College Football Playoff First Round",
      activeFrom: `${seasonYear}-12-07T05:00:00Z`,
      activeUntil: `${seasonYear}-12-21T05:00:00Z`,
      startDateAfter: `${seasonYear}-12-18T04:59:59Z`,
      startDateBefore: `${seasonYear}-12-20T05:00:00Z`,
    },
    {
      id: "cfp-quarterfinals" as const,
      label: "College Football Playoff Quarterfinals",
      activeFrom: `${seasonYear}-12-21T05:00:00Z`,
      activeUntil: `${nextYear}-01-03T05:00:00Z`,
      startDateAfter: `${seasonYear}-12-30T04:59:59Z`,
      startDateBefore: `${nextYear}-01-02T05:00:00Z`,
    },
    {
      id: "cfp-semifinals" as const,
      label: "College Football Playoff Semifinals",
      activeFrom: `${nextYear}-01-03T05:00:00Z`,
      activeUntil: `${nextYear}-01-17T05:00:00Z`,
      startDateAfter: `${nextYear}-01-14T04:59:59Z`,
      startDateBefore: `${nextYear}-01-16T05:00:00Z`,
    },
    {
      id: "cfp-national-championship" as const,
      label: "College Football Playoff National Championship",
      activeFrom: `${nextYear}-01-17T05:00:00Z`,
      activeUntil: `${nextYear}-03-01T05:00:00Z`,
      startDateAfter: `${nextYear}-01-25T04:59:59Z`,
      startDateBefore: `${nextYear}-01-26T05:00:00Z`,
    },
  ];
}

function easternDateParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    weekday: "short",
  }).formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value || "";
  return {
    year: Number(value("year")),
    month: Number(value("month")),
    day: Number(value("day")),
    weekday: value("weekday"),
  };
}

function sundayForDate(year: number, month: number, day: number, weekday: string) {
  const weekdayIndex = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(
    weekday
  );
  return Date.UTC(year, month - 1, day - weekdayIndex);
}

export function getCurrentCollegeFootballSeasonYear(date = new Date()) {
  const { year, month } = easternDateParts(date);
  return month < 3 ? year - 1 : year;
}

export function getCurrentCollegeFootballWeek(date = new Date()) {
  const current = easternDateParts(date);
  const seasonYear = getCurrentCollegeFootballSeasonYear(date);
  const septemberFirst = new Date(Date.UTC(seasonYear, 8, 1));
  const septemberFirstWeekday = new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
  }).format(septemberFirst);
  // New pools roll to the next college-football week as soon as Sunday begins
  // in Eastern time. The first Sunday-to-Saturday window containing September 1
  // is Week 1, and every subsequent Sunday advances the default week.
  const seasonWeekOneSunday = sundayForDate(
    seasonYear,
    9,
    1,
    septemberFirstWeekday
  );
  const currentSunday = sundayForDate(
    current.year,
    current.month,
    current.day,
    current.weekday
  );
  const calculatedWeek =
    Math.floor((currentSunday - seasonWeekOneSunday) / millisecondsPerWeek) + 1;
  return Math.min(18, Math.max(1, calculatedWeek));
}

export function getCollegeFootballSlate(
  date = new Date(),
  requestedStage?: string
): CollegeFootballSlate {
  const seasonYear = getCurrentCollegeFootballSeasonYear(date);
  const stages = postseasonStages(seasonYear);
  const stage = requestedStage
    ? stages.find((candidate) => candidate.id === requestedStage)
    : stages.find(
        (candidate) =>
          date.getTime() >= Date.parse(candidate.activeFrom) &&
          date.getTime() < Date.parse(candidate.activeUntil)
      );

  if (stage) {
    return {
      id: stage.id,
      label: stage.label,
      week: getCurrentCollegeFootballWeek(date),
      startDateAfter: stage.startDateAfter,
      startDateBefore: stage.startDateBefore,
    };
  }

  const week = getCurrentCollegeFootballWeek(date);
  return { id: "regular-season", label: `Week ${week}`, week };
}
