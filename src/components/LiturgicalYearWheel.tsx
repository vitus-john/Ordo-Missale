import React, { useMemo, useState } from 'react';
import * as d3 from 'd3';
import {
  formatIsoDate,
  getEasterSunday,
  getFirstSundayOfAdvent,
  getLiturgicalDay,
  getWeekdayCycle,
  LiturgicalSeason,
  parseIsoDate,
} from '../data/liturgicalCalendar';
import { VESTMENTS } from '../data/vestments';

interface LiturgicalYearWheelProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

interface SeasonSegment {
  season: LiturgicalSeason;
  label: string;
  startDay: number;
  endDay: number;
  color: string;
}

interface SolemnityNode {
  isoDate: string;
  title: string;
  shortLabel: string;
  dayIndex: number;
  angle: number;
  colorHex: string;
  isUpcoming60: boolean;
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function diffDays(a: Date, b: Date): number {
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcA - utcB) / 86400000);
}

const SEASON_COLORS: Record<LiturgicalSeason, string> = {
  Advent: '#6D28D9',
  Christmas: '#C4962A',
  'Ordinary Time': '#1E6B43',
  Lent: '#5B21B6',
  'Holy Week': '#991B1B',
  Easter: '#D4A738',
};

export const LiturgicalYearWheel: React.FC<LiturgicalYearWheelProps> = ({
  selectedDate,
  onSelectDate,
}) => {
  const [hoveredNode, setHoveredNode] = useState<SolemnityNode | null>(null);

  const wheelData = useMemo(() => {
    const year = selectedDate.getFullYear();
    const thisYearAdvent1 = getFirstSundayOfAdvent(year);
    const cycleStart =
      selectedDate >= thisYearAdvent1
        ? thisYearAdvent1
        : getFirstSundayOfAdvent(year - 1);
    const cycleEnd = getFirstSundayOfAdvent(cycleStart.getFullYear() + 1);
    const totalDays = Math.max(350, diffDays(cycleEnd, cycleStart));

    const currentDayIndex = Math.max(
      0,
      Math.min(totalDays, diffDays(selectedDate, cycleStart))
    );
    const progressPct = Math.round((currentDayIndex / totalDays) * 100);

    // Build contiguous seasonal segments across the liturgical year
    const segments: SeasonSegment[] = [];
    let currentSeason: LiturgicalSeason | null = null;
    let segStart = 0;

    for (let idx = 0; idx < totalDays; idx++) {
      const d = addDays(cycleStart, idx);
      const info = getLiturgicalDay(d);
      if (info.season !== currentSeason) {
        if (currentSeason !== null) {
          segments.push({
            season: currentSeason,
            label: currentSeason,
            startDay: segStart,
            endDay: idx,
            color: SEASON_COLORS[currentSeason],
          });
        }
        currentSeason = info.season;
        segStart = idx;
      }
    }
    if (currentSeason !== null) {
      segments.push({
        season: currentSeason,
        label: currentSeason,
        startDay: segStart,
        endDay: totalDays,
        color: SEASON_COLORS[currentSeason],
      });
    }

    const angleScale = d3
      .scaleLinear()
      .domain([0, totalDays])
      .range([0, Math.PI * 2]);

    // Collect key Solemnities across the liturgical year
    const liturgicalCivilYear = cycleStart.getFullYear() + 1;
    const easter = getEasterSunday(liturgicalCivilYear);
    const pentecost = addDays(easter, 49);
    const trinity = addDays(easter, 56);
    const corpusChristi = addDays(easter, 63);
    const palmSunday = addDays(easter, -7);

    const candidateDates: Array<{ date: Date; shortLabel: string }> = [
      { date: cycleStart, shortLabel: 'Advent I' },
      { date: new Date(cycleStart.getFullYear(), 11, 8), shortLabel: 'Immac. Conc.' },
      { date: new Date(cycleStart.getFullYear(), 11, 25), shortLabel: 'Christmas' },
      { date: new Date(liturgicalCivilYear, 0, 1), shortLabel: 'Mary, Mother' },
      { date: new Date(liturgicalCivilYear, 0, 6), shortLabel: 'Epiphany' },
      { date: new Date(liturgicalCivilYear, 2, 19), shortLabel: 'St. Joseph' },
      { date: new Date(liturgicalCivilYear, 2, 25), shortLabel: 'Annunciation' },
      { date: palmSunday, shortLabel: 'Palm Sun' },
      { date: easter, shortLabel: 'Easter' },
      { date: pentecost, shortLabel: 'Pentecost' },
      { date: trinity, shortLabel: 'Holy Trinity' },
      { date: corpusChristi, shortLabel: 'Corpus Christi' },
      { date: new Date(liturgicalCivilYear, 5, 24), shortLabel: 'St. John Bapt.' },
      { date: new Date(liturgicalCivilYear, 5, 29), shortLabel: 'Sts. Peter & Paul' },
      { date: new Date(liturgicalCivilYear, 7, 15), shortLabel: 'Assumption' },
      { date: new Date(liturgicalCivilYear, 10, 1), shortLabel: 'All Saints' },
      { date: addDays(cycleEnd, -7), shortLabel: 'Christ the King' },
    ];

    const solemnities: SolemnityNode[] = candidateDates
      .map((item) => {
        const dayIndex = diffDays(item.date, cycleStart);
        const daysAway = diffDays(item.date, selectedDate);
        const dayInfo = getLiturgicalDay(item.date);
        return {
          isoDate: formatIsoDate(item.date),
          title: dayInfo.title,
          shortLabel: item.shortLabel,
          dayIndex,
          angle: angleScale(dayIndex),
          colorHex: VESTMENTS[dayInfo.prescribedColor].swatchHex,
          isUpcoming60: daysAway >= 0 && daysAway <= 60,
        };
      })
      .filter((s) => s.dayIndex >= 0 && s.dayIndex < totalDays);

    const activeDayInfo = getLiturgicalDay(selectedDate);
    const weekdayCycle = getWeekdayCycle(selectedDate);

    return {
      cycleStartIso: formatIsoDate(cycleStart),
      cycleEndIso: formatIsoDate(addDays(cycleEnd, -1)),
      totalDays,
      currentDayIndex,
      progressPct,
      segments,
      angleScale,
      solemnities,
      currentAngle: angleScale(currentDayIndex),
      activeDayInfo,
      weekdayCycle,
    };
  }, [selectedDate]);

  const size = 400;
  const cx = size / 2;
  const cy = size / 2;
  const innerR = 104;
  const outerR = 136;
  const nodeR = 152;

  const arcGenerator = d3
    .arc<SeasonSegment>()
    .innerRadius(innerR)
    .outerRadius(outerR)
    .startAngle((d) => wheelData.angleScale(d.startDay))
    .endAngle((d) => wheelData.angleScale(d.endDay))
    .padAngle(0.014)
    .cornerRadius(3);

  const progressArc = d3
    .arc()
    .innerRadius(innerR - 10)
    .outerRadius(innerR - 4)
    .startAngle(0)
    .endAngle(wheelData.currentAngle)
    .cornerRadius(2);

  const needleX = cx + Math.sin(wheelData.currentAngle) * (outerR + 8);
  const needleY = cy - Math.cos(wheelData.currentAngle) * (outerR + 8);
  const needleInnerX = cx + Math.sin(wheelData.currentAngle) * (innerR - 12);
  const needleInnerY = cy - Math.cos(wheelData.currentAngle) * (innerR - 12);

  const upcomingHighlightList = wheelData.solemnities.filter((s) => s.isUpcoming60);

  return (
    <section
      aria-label="Liturgical Year Cycle Progression"
      className="bg-[#F4EFE6] border border-[#E3DBCE] rounded-xl p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E3DBCE]">
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-medium">
            Annual Lectionary Orbit
          </p>
          <h3 className="mt-1 font-display text-2xl font-semibold text-[#1C1917]">
            Liturgical Year Progression
          </h3>
          <p className="mt-0.5 text-xs text-[#57534E] tabular-nums">
            {wheelData.cycleStartIso} to {wheelData.cycleEndIso} · Day{' '}
            {wheelData.currentDayIndex + 1} of {wheelData.totalDays}
          </p>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-xs font-semibold text-[#1C1917] tabular-nums">
            {wheelData.progressPct}% Completed
          </p>
          <p className="text-[11px] text-[#57534E]">
            Click any solemnity node to inspect
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
        {/* D3 Radial SVG Visualization */}
        <div className="xl:col-span-7 flex flex-col items-center">
          <svg
            viewBox="-45 -18 490 436"
            className="w-full max-w-[380px] h-auto overflow-hidden"
            role="img"
            aria-label={`Liturgical year cycle wheel showing ${wheelData.progressPct}% progression in ${wheelData.activeDayInfo.season}`}
          >
            <g transform={`translate(${cx}, ${cy})`}>
              {/* Inner progress track */}
              <circle
                r={innerR - 7}
                fill="none"
                stroke="#E3DBCE"
                strokeWidth={4}
              />
              <path
                d={progressArc({} as d3.DefaultArcObject) || ''}
                fill="#1C1917"
              />

              {/* Seasonal Rings */}
              {wheelData.segments.map((seg, i) => {
                const pathD = arcGenerator(seg) || '';
                const isActive = seg.season === wheelData.activeDayInfo.season;
                return (
                  <path
                    key={`${seg.season}-${i}`}
                    d={pathD}
                    fill={seg.color}
                    fillOpacity={isActive ? 0.92 : 0.42}
                    stroke="#FBF9F5"
                    strokeWidth={1.5}
                  >
                    <title>
                      {seg.label} ({seg.endDay - seg.startDay} days)
                    </title>
                  </path>
                );
              })}

              {/* Center Medallion */}
              <circle
                r={innerR - 18}
                fill="#FBF9F5"
                stroke="#E3DBCE"
                strokeWidth={1}
              />
              <text
                y={-18}
                textAnchor="middle"
                className="fill-[#57534E] text-[10px] uppercase tracking-[0.16em] font-medium"
              >
                {wheelData.activeDayInfo.cycleLabel} · {wheelData.weekdayCycle}
              </text>
              <text
                y={8}
                textAnchor="middle"
                className="fill-[#1C1917] font-display text-[22px] font-semibold"
              >
                {wheelData.activeDayInfo.season}
              </text>
              <text
                y={30}
                textAnchor="middle"
                className="fill-[#57534E] text-[12px] tabular-nums"
              >
                {wheelData.progressPct}% of Year
              </text>
            </g>

            {/* Selected Date Pointer Line */}
            <line
              x1={needleInnerX}
              y1={needleInnerY}
              x2={needleX}
              y2={needleY}
              stroke="#1C1917"
              strokeWidth={2.5}
              strokeLinecap="round"
            />
            <circle cx={needleX} cy={needleY} r={4} fill="#1C1917" />

            {/* Solemnity Nodes along outer track */}
            {wheelData.solemnities.map((node) => {
              const x = cx + Math.sin(node.angle) * nodeR;
              const y = cy - Math.cos(node.angle) * nodeR;
              const labelX = cx + Math.sin(node.angle) * (nodeR + 18);
              const labelY = cy - Math.cos(node.angle) * (nodeR + 18);
              const isRight = Math.sin(node.angle) >= 0;
              const isHovered = hoveredNode?.isoDate === node.isoDate;
              const isSelectedDate =
                node.isoDate === formatIsoDate(selectedDate);

              return (
                <g
                  key={node.isoDate}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredNode(node)}
                  onMouseLeave={() => setHoveredNode(null)}
                  onClick={() => onSelectDate(parseIsoDate(node.isoDate))}
                >
                  <line
                    x1={cx + Math.sin(node.angle) * outerR}
                    y1={cy - Math.cos(node.angle) * outerR}
                    x2={x}
                    y2={y}
                    stroke={node.isUpcoming60 ? '#991B1B' : '#A8A29E'}
                    strokeWidth={node.isUpcoming60 ? 1.5 : 1}
                    strokeDasharray={node.isUpcoming60 ? undefined : '2 2'}
                  />
                  <circle
                    cx={x}
                    cy={y}
                    r={isHovered || isSelectedDate ? 6.5 : node.isUpcoming60 ? 5.5 : 4}
                    fill={node.colorHex}
                    stroke={isSelectedDate ? '#1C1917' : '#FBF9F5'}
                    strokeWidth={isSelectedDate ? 2.5 : 1.5}
                  />
                  {(node.isUpcoming60 || isHovered || isSelectedDate) && (
                    <text
                      x={labelX}
                      y={labelY + 3}
                      textAnchor={
                        Math.abs(Math.sin(node.angle)) < 0.18
                          ? 'middle'
                          : isRight
                          ? 'start'
                          : 'end'
                      }
                      className={`text-[10px] font-medium ${
                        node.isUpcoming60
                          ? 'fill-[#991B1B] font-semibold'
                          : 'fill-[#44403C]'
                      }`}
                    >
                      {node.shortLabel}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {hoveredNode && (
            <div className="mt-2 px-3 py-2 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] text-xs text-[#1C1917] text-center">
              <span className="font-semibold">{hoveredNode.title}</span>
              <span className="text-[#57534E] ml-2 tabular-nums">
                ({hoveredNode.isoDate})
              </span>
            </div>
          )}
        </div>

        {/* Upcoming Solemnities Breakdown */}
        <div className="xl:col-span-5 space-y-3">
          <div className="pb-2 border-b border-[#E3DBCE]">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-semibold">
              Upcoming Solemnities (Next 60 Days)
            </p>
          </div>

          {upcomingHighlightList.length === 0 ? (
            <p className="text-xs text-[#57534E]">
              No major solemnities within the next 60 days from this date. Click any marker on the outer ring to jump across the year.
            </p>
          ) : (
            <div className="space-y-2">
              {upcomingHighlightList.map((sol) => {
                const dateLabel = parseIsoDate(sol.isoDate).toLocaleDateString(
                  'en-US',
                  { month: 'short', day: 'numeric', year: 'numeric' }
                );
                return (
                  <button
                    key={sol.isoDate}
                    type="button"
                    onClick={() => onSelectDate(parseIsoDate(sol.isoDate))}
                    className="w-full text-left px-3 py-2.5 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] hover:bg-white transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-3 h-3 rounded-full shrink-0 border border-black/15"
                        style={{ backgroundColor: sol.colorHex }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#1C1917] truncate">
                          {sol.title}
                        </p>
                        <p className="text-[11px] text-[#57534E] tabular-nums">
                          {dateLabel}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Legend */}
          <div className="pt-3 border-t border-[#E3DBCE] flex flex-wrap gap-x-3 gap-y-1.5 text-[11px] text-[#57534E]">
            {(
              ['Advent', 'Christmas', 'Ordinary Time', 'Lent', 'Holy Week', 'Easter'] as LiturgicalSeason[]
            ).map((s) => (
              <span key={s} className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-sm inline-block"
                  style={{ backgroundColor: SEASON_COLORS[s] }}
                  aria-hidden="true"
                />
                <span>{s}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
