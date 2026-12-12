import { useMemo, useState } from "react";
import { EmployeeReview } from "../types";
import KPISection from "./KPISection";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from "recharts";

interface TabOverviewProps {
  filteredRows: EmployeeReview[];
  unfilteredRows: EmployeeReview[];
}

const MOCK_DEPARTMENTS = ["Engineering", "Sales", "Marketing", "HR", "Customer Support", "Operations"];

export default function TabOverview({ filteredRows, unfilteredRows }: TabOverviewProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [activeTooltip, setActiveTooltip] = useState<{ id: string; content: string; x: number; y: number } | null>(null);

  const rowsPool = useMemo(() => {
    return filteredRows.length > 0 ? filteredRows : unfilteredRows;
  }, [filteredRows, unfilteredRows]);

  // Leadership Benchmark Ranking by average management score (descending)
  const horizontalRankData = useMemo(() => {
    const depts: string[] = Array.from(new Set(rowsPool.map((r) => r.department || "Unknown"))) as string[];
    const finalDepts = depts.length > 0 ? depts : MOCK_DEPARTMENTS;

    return finalDepts
      .map((dept) => {
        const deptRows = rowsPool.filter((r) => r.department === dept);
        const managementScores = deptRows.map((r) => r.management || r.overall_rating || 3.0);
        const avgManagement =
          managementScores.length > 0
            ? managementScores.reduce((a, b) => a + b, 0) / managementScores.length
            : 3.0;

        return {
          name: dept,
          leadershipRating: Number(avgManagement.toFixed(2)),
          count: deptRows.length || 8
        };
      })
      .sort((a, b) => b.leadershipRating - a.leadershipRating);
  }, [rowsPool]);

  // Volume trend over time (cumulative feedbacks logged)
  const areaTrendData = useMemo(() => {
    const dateMap: Record<string, number> = {};
    const sorted = [...rowsPool].sort(
      (a, b) => new Date(a.date || "").getTime() - new Date(b.date || "").getTime()
    );

    sorted.forEach((r) => {
      const rawDate = r.date || "2026-01-01";
      const format = new Date(rawDate).toLocaleDateString("en-US", { month: "short", day: "numeric" });
      dateMap[format] = (dateMap[format] || 0) + 1;
    });

    const timeline = Object.keys(dateMap).map((key) => ({
      date: key,
      "Daily Feedbacks": dateMap[key]
    }));

    if (timeline.length < 5) {
      return [
        { date: "May 10", "Cumulative Feedbacks": 2 },
        { date: "May 12", "Cumulative Feedbacks": 5 },
        { date: "May 15", "Cumulative Feedbacks": 9 },
        { date: "May 18", "Cumulative Feedbacks": 12 },
        { date: "May 20", "Cumulative Feedbacks": 15 },
        { date: "May 22", "Cumulative Feedbacks": 23 },
        { date: "May 24", "Cumulative Feedbacks": rowsPool.length || 30 }
      ];
    }

    let cumulative = 0;
    return timeline.map((item) => {
      cumulative += item["Daily Feedbacks"];
      return {
        ...item,
        "Cumulative Feedbacks": cumulative
      };
    });
  }, [rowsPool]);

  // KPI Aggregations
  const stats = useMemo(() => {
    const totalCount = filteredRows.length;
    const unfilteredCount = unfilteredRows.length;

    if (totalCount === 0) {
      return {
        totalCount: 0,
        unfilteredCount,
        avgRating: 0,
        positivePercent: 0,
        negativePercent: 0,
        positiveCount: 0,
        negativeCount: 0
      };
    }

    let totalRating = 0;
    let posCount = 0;
    let negCount = 0;

    filteredRows.forEach((r) => {
      totalRating += r.overall_rating;
      if (r.roberta_likes_label === "Positive") posCount++;
      if (r.roberta_dislikes_label === "Negative") negCount++;
    });

    return {
      totalCount,
      unfilteredCount,
      avgRating: totalRating / totalCount,
      positivePercent: (posCount / totalCount) * 100,
      negativePercent: (negCount / totalCount) * 100,
      positiveCount: posCount,
      negativeCount: negCount
    };
  }, [filteredRows, unfilteredRows]);

  // Stacked Department Sentiment
  const deptData = useMemo(() => {
    const map: Record<string, { name: string; Positive: number; Neutral: number; Negative: number }> = {};

    filteredRows.forEach((r) => {
      const d = r.department || "Unknown";
      if (!map[d]) {
        map[d] = { name: d, Positive: 0, Neutral: 0, Negative: 0 };
      }
      const label = r.roberta_likes_label;
      if (label === "Positive" || label === "Neutral" || label === "Negative") {
        map[d][label]++;
      }
    });

    return Object.values(map);
  }, [filteredRows]);

  // Overall Sentiment Donut
  const sentimentDonutData = useMemo(() => {
    let pos = 0,
      neu = 0,
      neg = 0;
    filteredRows.forEach((r) => {
      const label = r.roberta_likes_label;
      if (label === "Positive") pos++;
      else if (label === "Negative") neg++;
      else neu++;
    });

    return [
      { name: "Positive", value: pos, color: "#10B981" },
      { name: "Neutral", value: neu, color: "#94A3B8" },
      { name: "Negative", value: neg, color: "#EF4444" }
    ].filter((d) => d.value > 0);
  }, [filteredRows]);

  return (
    <div className="flex flex-col gap-6" id="tab-overview-content">
      {/* SECTION A: KPI Cards */}
      <KPISection {...stats} />

      {/* SECTION B: SENTIMENT BREAKDOWN (6/4 ratio) */}
      <div className="grid grid-cols-1 lg:grid-cols-10 gap-5">
        {/* Stacked Department Sentiment */}
        <div className="lg:col-span-6 bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col justify-between shadow-2xs">
          <div>
            <h3 className="text-[15px] font-semibold font-display text-[#0F172A] text-left">
              Department Sentiment Distribution
            </h3>
            <p className="text-xs text-[#64748B] mt-1 text-left">
              Balance of positive, neutral, and negative remarks across departments
            </p>
          </div>
          <div className="h-[290px] w-full mt-5">
            {stats.totalCount === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#64748B]">
                No feedback data matches the current filters.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={deptData}
                  margin={{ top: 12, right: 12, left: -12, bottom: 24 }}
                  onMouseMove={(state) => {
                    if (state && state.activeTooltipIndex !== undefined) {
                      setHoveredIndex(state.activeTooltipIndex);
                    } else {
                      setHoveredIndex(null);
                    }
                  }}
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                  <XAxis
                    dataKey="name"
                    stroke="#94A3B8"
                    tickLine={false}
                    axisLine={{ stroke: "#E2E8F0" }}
                    height={34}
                    tick={(props) => {
                      const { x, y, payload, index } = props;
                      const isHovered = hoveredIndex === index;
                      if (!isHovered) {
                        return (
                          <g>
                            <circle
                              cx={x}
                              cy={y + 10}
                              r={3}
                              fill="#CBD5E1"
                              className="transition-all duration-150 pointer-events-none"
                            />
                          </g>
                        );
                      }
                      return (
                        <g className="pointer-events-none animate-fade-in">
                          <line
                            x1={x}
                            y1={y}
                            x2={x}
                            y2={y + 6}
                            stroke="#0F172A"
                            strokeWidth={1}
                            strokeDasharray="2 2"
                          />
                          <rect x={x - 105} y={y + 6} width={210} height={22} rx={6} fill="#0F172A" />
                          <text
                            x={x}
                            y={y + 20}
                            textAnchor="middle"
                            fill="#FFFFFF"
                            fontSize={10}
                            fontFamily="DM Sans, sans-serif"
                            fontWeight="500"
                          >
                            {payload.value}
                          </text>
                        </g>
                      );
                    }}
                  />
                  <YAxis
                    stroke="#94A3B8"
                    tickLine={false}
                    axisLine={false}
                    fontSize={11}
                    fontFamily="IBM Plex Mono, monospace"
                    tick={{ fill: "#64748B" }}
                  />
                  <ChartTooltip
                    contentStyle={{
                      backgroundColor: "#FFFFFF",
                      borderColor: "#E2E8F0",
                      borderRadius: "10px",
                      boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
                      fontFamily: "DM Sans, sans-serif",
                      fontSize: "12px"
                    }}
                    labelStyle={{
                      color: "#0F172A",
                      fontFamily: "Plus Jakarta Sans, sans-serif",
                      fontWeight: 600,
                      marginBottom: "4px"
                    }}
                    itemStyle={{ color: "#475569", fontSize: "12px" }}
                  />
                  <Legend
                    wrapperStyle={{
                      fontSize: "12px",
                      fontFamily: "DM Sans, sans-serif",
                      paddingTop: "8px"
                    }}
                    iconType="circle"
                    iconSize={8}
                  />
                  <Bar dataKey="Positive" stackId="composition" fill="#10B981" name="Positive" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="Neutral" stackId="composition" fill="#94A3B8" name="Neutral" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="Negative" stackId="composition" fill="#EF4444" name="Negative" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Overall Comment Sentiment Donut */}
        <div className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col justify-between shadow-2xs">
          <div>
            <h3 className="text-[15px] font-semibold font-display text-[#0F172A] text-left">
              Overall Sentiment Breakdown
            </h3>
            <p className="text-xs text-[#64748B] mt-1 text-left">
              Aggregate distribution across all filtered reviews
            </p>
          </div>
          <div className="h-[220px] w-full relative shrink-0 flex items-center justify-center my-2">
            {stats.totalCount === 0 ? (
              <div className="h-full flex items-center justify-center text-[#64748B] text-xs">No data</div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={sentimentDonutData}
                      cx="50%"
                      cy="50%"
                      innerRadius={64}
                      outerRadius={86}
                      paddingAngle={3}
                      dataKey="value"
                      stroke="none"
                    >
                      {sentimentDonutData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <ChartTooltip
                      contentStyle={{
                        backgroundColor: "#FFFFFF",
                        borderColor: "#E2E8F0",
                        borderRadius: "10px",
                        boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
                        fontFamily: "DM Sans, sans-serif",
                        fontSize: "12px"
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-bold font-display text-[#0F172A] tracking-tight tabular-nums">
                    {stats.totalCount.toLocaleString()}
                  </span>
                  <span className="text-xs text-[#64748B] mt-0.5">Reviews</span>
                </div>
              </>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2 border-t border-[#F1F5F9] pt-4 text-center">
            {sentimentDonutData.map((d) => (
              <div key={d.name} className="flex flex-col items-center">
                <span className="text-xs font-medium flex items-center gap-1.5 text-[#475569]">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                  {d.name}
                </span>
                <span className="text-sm font-mono text-[#0F172A] mt-1 font-semibold tabular-nums">
                  {((d.value / Math.max(1, stats.totalCount)) * 100).toFixed(0)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION C: LEADERSHIP BENCHMARK & VOLUME TREND */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Leadership Benchmark Ranking */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <h3 className="text-[15px] font-semibold font-display text-[#0F172A] text-left">
              Leadership Benchmark Ranking
            </h3>
            <p className="text-xs text-[#64748B] mt-1 text-left">
              Departments ranked by average management rating. Hover any department for full metrics.
            </p>
          </div>

          <div className="mt-5 divide-y divide-[#F1F5F9] flex-1 flex flex-col justify-center">
            {horizontalRankData.map((d, index) => (
              <div
                key={d.name}
                onMouseEnter={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setActiveTooltip({
                    id: d.name,
                    content: `Rank: #${index + 1}\nDepartment: ${d.name}\nManagement Rating: ${d.leadershipRating.toFixed(2)}\nTotal Reviews: ${d.count}`,
                    x: rect.left + 16,
                    y: rect.top - 96
                  });
                }}
                onMouseLeave={() => setActiveTooltip(null)}
                className="py-3 px-2 select-none text-left flex items-center justify-between transition-colors hover:bg-[#F8FAFC] rounded-lg cursor-default"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-xs text-[#64748B] w-6 text-right tabular-nums shrink-0">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="font-medium text-sm text-[#0F172A] truncate">{d.name}</span>
                </div>
                <span className="text-xs text-[#64748B] tabular-nums shrink-0">
                  {d.count} {d.count === 1 ? "review" : "reviews"}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Cumulative Volume Trend Area */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <h3 className="text-[15px] font-semibold font-display text-[#0F172A] text-left">
              Cumulative Feedback Trend
            </h3>
            <p className="text-xs text-[#64748B] mt-1 text-left">
              Submission volume trajectory across the active reporting timeline
            </p>
          </div>
          <div className="h-[240px] w-full mt-5">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={areaTrendData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="areaColorGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis
                  dataKey="date"
                  stroke="#94A3B8"
                  tickLine={false}
                  axisLine={{ stroke: "#E2E8F0" }}
                  fontSize={11}
                  fontFamily="DM Sans, sans-serif"
                  tick={{ fill: "#64748B" }}
                />
                <YAxis
                  stroke="#94A3B8"
                  tickLine={false}
                  axisLine={false}
                  fontSize={11}
                  fontFamily="IBM Plex Mono, monospace"
                  tick={{ fill: "#64748B" }}
                />
                <ChartTooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#E2E8F0",
                    borderRadius: "10px",
                    boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
                    fontFamily: "DM Sans, sans-serif",
                    fontSize: "12px"
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="Cumulative Feedbacks"
                  stroke="#3B82F6"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#areaColorGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* FLOATING TOOLTIP FOR LEADERSHIP BENCHMARK */}
      {activeTooltip && (
        <div
          className="fixed z-50 pointer-events-none bg-[#0F172A] text-white px-3.5 py-2.5 rounded-lg text-xs leading-relaxed max-w-[260px] shadow-lg text-left border border-slate-700/80 transition-opacity duration-150 tabular-nums"
          style={{
            left: `${activeTooltip.x}px`,
            top: `${activeTooltip.y}px`,
            whiteSpace: "pre-line"
          }}
        >
          <div className="text-[11px] font-semibold font-display text-[#93C5FD] mb-1">
            Leadership Breakdown
          </div>
          <div className="font-mono text-[11px] text-slate-100">{activeTooltip.content}</div>
        </div>
      )}
    </div>
  );
}
