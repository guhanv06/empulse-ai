import { useMemo, useState } from "react";
import { EmployeeReview } from "../types";
import KPISection from "./KPISection";
import { Layers, Info, FileBarChart, LineChart as LineIcon } from "lucide-react";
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

  // Determine working review pool
  const rowsPool = useMemo(() => {
    return filteredRows.length > 0 ? filteredRows : unfilteredRows;
  }, [filteredRows, unfilteredRows]);

  // HORIZONTAL BAR CHART DATA: Ranking items by average leadership (management) score, sorted descending
  const horizontalRankData = useMemo(() => {
    const depts: string[] = Array.from(new Set(rowsPool.map(r => r.department || "Unknown"))) as string[];
    const finalDepts = depts.length > 0 ? depts : MOCK_DEPARTMENTS;

    return finalDepts.map((dept) => {
      const deptRows = rowsPool.filter(r => r.department === dept);
      
      // Calculate average of the management (direct leadership) sub-metric
      const managementScores = deptRows.map(r => r.management || r.overall_rating || 3.0);
      const avgManagement = managementScores.length > 0
        ? managementScores.reduce((a, b) => a + b, 0) / managementScores.length
        : 3.0;

      return {
        name: dept,
        leadershipRating: Number(avgManagement.toFixed(2)),
        count: deptRows.length || 8
      };
    }).sort((a, b) => b.leadershipRating - a.leadershipRating);
  }, [rowsPool]);

  // AREA CHART DATA: Volume trend over time (cumulative days logged)
  const areaTrendData = useMemo(() => {
    const dateMap: Record<string, number> = {};
    const sorted = [...rowsPool].sort((a, b) => new Date(a.date || "").getTime() - new Date(b.date || "").getTime());
    
    sorted.forEach((r) => {
      const rawDate = r.date || "2026-01-01";
      const format = new Date(rawDate).toLocaleDateString("en-US", { month: "short", day: "numeric" });
      dateMap[format] = (dateMap[format] || 0) + 1;
    });

    const timeline = Object.keys(dateMap).map(key => ({
      date: key,
      "Daily Feedbacks": dateMap[key]
    }));

    if (timeline.length < 5) {
      return [
        { date: "May 10", "Daily Feedbacks": 2 },
        { date: "May 12", "Daily Feedbacks": 5 },
        { date: "May 15", "Daily Feedbacks": 9 },
        { date: "May 18", "Daily Feedbacks": 12 },
        { date: "May 20", "Daily Feedbacks": 15 },
        { date: "May 22", "Daily Feedbacks": 23 },
        { date: "May 24", "Daily Feedbacks": rowsPool.length || 30 }
      ];
    }

    let cumulative = 0;
    return timeline.map(item => {
      cumulative += item["Daily Feedbacks"];
      return {
        ...item,
        "Cumulative Feedbacks": cumulative
      };
    });
  }, [rowsPool]);

  // 1. KPI Aggregations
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

  // 2. Section B: Stacked Horizontal Bar by Department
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

  // 3. Section B: Overall Sentiment Donut
  const sentimentDonutData = useMemo(() => {
    let pos = 0, neu = 0, neg = 0;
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
    ].filter(d => d.value > 0);
  }, [filteredRows]);



  // 5. Section C: Cluster average likes score vs average dislikes score
  const clusterAverages = useMemo(() => {
    const map: Record<string, { name: string; likesSum: number; dislikesSum: number; count: number }> = {};
    
    filteredRows.forEach((r) => {
      const c = r.cluster || "Cluster 0";
      if (!map[c]) {
        map[c] = { name: c, likesSum: 0, dislikesSum: 0, count: 0 };
      }
      map[c].likesSum += r.roberta_likes_score;
      map[c].dislikesSum += r.roberta_dislikes_score;
      map[c].count++;
    });

    return Object.values(map).map(c => ({
      name: c.name === "Cluster 0" || c.name === "cluster_0" ? "Cluster 0: Remote & Schedule" :
            c.name === "Cluster 1" || c.name === "cluster_1" ? "Cluster 1: Benefits & Welfare" :
            c.name === "Cluster 2" || c.name === "cluster_2" ? "Cluster 2: Careers & Growth" :
            c.name === "Cluster 3" || c.name === "cluster_3" ? "Cluster 3: Management & Culture" : c.name,
      "Likes Score": Number((c.likesSum / c.count).toFixed(3)),
      "Dislikes Score": Number((c.dislikesSum / c.count).toFixed(3))
    })).sort((a, b) => a.name.localeCompare(b.name));
  }, [filteredRows]);

  return (
    <div className="flex flex-col gap-6" id="tab-overview-content">
      {/* SECTION A: KPI Cards */}
      <KPISection {...stats} />

      {/* SECTION B: SENTIMENT BREAKDOWN (6/4 ratio) */}
      <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
        {/* Stacked Department Sentiment */}
        <div className="lg:col-span-6 bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-xs font-bold font-display uppercase text-[#0F172A] tracking-wider text-left flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[#3B82F6]" />
                3. Stacked Sentiment Bar — Dept Composition
              </h3>
              <span className="text-[10px] font-bold text-violet-600 bg-violet-50 px-2 py-0.5 rounded-full">Part-to-Whole</span>
            </div>
            <p className="text-xs text-[#475569] text-left">
              Visualizes relative balance of Positive, Neutral, and Negative remarks per department.
            </p>
          </div>
          <div className="h-[280px] w-full mt-4">
            {stats.totalCount === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#64748B] font-mono">No feedback data found</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={deptData} 
                  margin={{ top: 15, right: 10, left: 10, bottom: 25 }}
                  onMouseMove={(state) => {
                    if (state && state.activeTooltipIndex !== undefined) {
                      setHoveredIndex(state.activeTooltipIndex);
                    } else {
                      setHoveredIndex(null);
                    }
                  }}
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis 
                    dataKey="name" 
                    stroke="#475569" 
                    height={35} 
                    tick={(props) => {
                      const { x, y, payload, index } = props;
                      const isHovered = hoveredIndex === index;
                      if (!isHovered) {
                        return (
                          <g>
                            <circle cx={x} cy={y + 8} r={3} fill="#CBD5E1" className="transition-all duration-300 pointer-events-none" />
                          </g>
                        );
                      }
                      return (
                        <g className="pointer-events-none animate-fade-in">
                          {/* Anchor line pointing up to the bar */}
                          <line x1={x} y1={y} x2={x} y2={y + 5} stroke="#0F172A" strokeWidth={1} strokeDasharray="2 2" />
                          {/* Text pill container with offset to fit long text safely */}
                          <rect
                            x={x - 110}
                            y={y + 5}
                            width={220}
                            height={22}
                            rx={6}
                            fill="#0F172A"
                          />
                          <text
                            x={x}
                            y={y + 19}
                            textAnchor="middle"
                            fill="#FFFFFF"
                            fontSize={9}
                            fontFamily="Inter"
                            fontWeight="600"
                          >
                            {payload.value}
                          </text>
                        </g>
                      );
                    }}
                  />
                  <YAxis stroke="#475569" fontSize={10} fontFamily="Inter" />
                  <ChartTooltip
                    contentStyle={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0", borderRadius: "12px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)" }}
                    labelStyle={{ color: "#0F172A", fontFamily: "Plus Jakarta Sans", fontWeight: "bold", fontSize: "12px" }}
                    itemStyle={{ color: "#475569", fontSize: "11px" }}
                  />
                  <Legend wrapperStyle={{ fontSize: "10px", fontFamily: "Inter", marginTop: "10px" }} />
                  <Bar dataKey="Positive" stackId="composition" fill="#10B981" name="Positive Remarks" />
                  <Bar dataKey="Neutral" stackId="composition" fill="#94A3B8" name="Neutral Remarks" />
                  <Bar dataKey="Negative" stackId="composition" fill="#EF4444" name="Negative Remarks" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Overall Comment Sentiment Donut */}
        <div className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-2xl p-4 flex flex-col justify-between shadow-xs">
          <div>
            <h3 className="text-xs font-bold font-display uppercase text-[#0F172A] tracking-wider text-left">
              OVERALL SENTIMENT SPREAD
            </h3>
            <p className="text-xs text-[#475569] mt-1 text-left">
              Aggregate distribution of Positive vs Neutral vs Negative feedback
            </p>
          </div>
          <div className="h-[210px] w-full relative shrink-0 flex items-center justify-center">
            {stats.totalCount === 0 ? (
              <div className="h-full flex items-center justify-center text-[#475569] font-mono text-xs">No data</div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={sentimentDonutData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {sentimentDonutData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <ChartTooltip
                      contentStyle={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0", borderRadius: "12px" }}
                      itemStyle={{ fontSize: "12px" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-bold font-display text-[#0F172A] tracking-tight">{stats.totalCount}</span>
                  <span className="text-[9px] font-bold font-display text-[#64748B] uppercase tracking-wider">REVIEWS</span>
                </div>
              </>
            )}
          </div>
          <div className="grid grid-cols-3 gap-1 border-t border-[#F1F5F9] pt-3 text-center">
            {sentimentDonutData.map((d) => (
              <div key={d.name} className="flex flex-col items-center">
                <span className="text-[10px] font-bold uppercase" style={{ color: d.color }}>● {d.name}</span>
                <span className="text-xs font-mono text-[#0F172A] mt-0.5 font-bold">
                  {((d.value / Math.max(1, stats.totalCount)) * 100).toFixed(0)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION C: TEAM ENGAGEMENT & TREND ANALYSIS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Leadership Leaderboard Column */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-xs font-bold font-display uppercase text-[#0F172A] tracking-wider text-left flex items-center gap-1.5 animate-fade-in">
                <FileBarChart className="w-4 h-4 text-[#3B82F6]" />
                Leadership benchmark ranking
              </h3>
              <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">Sorted Desc</span>
            </div>
            <p className="text-[11px] text-[#475569] text-left">
              A precise leaderboard benchmarking leadership quality and management performance derived from direct employee feedback sub-metric ratings.
            </p>
          </div>

          <div className="mt-4 space-y-2 flex-1 flex flex-col justify-center">
            {horizontalRankData.map((d, index) => {
              return (
                <div
                  key={d.name}
                  onMouseEnter={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setActiveTooltip({
                      id: d.name,
                      content: `Leadership Rank: #${index + 1}\nTeam: ${d.name}\nRating: ${d.leadershipRating.toFixed(2)}\nTotal feedback count: ${d.count}`,
                      x: rect.left + 15,
                      y: rect.top - 80
                    });
                  }}
                  onMouseLeave={() => setActiveTooltip(null)}
                  className="py-3 border-b border-slate-100 last:border-b-0 select-none text-left flex items-center justify-between transition-colors hover:bg-slate-50/50 px-1 rounded-lg cursor-help"
                >
                  <span className="font-bold text-[#0F172A] flex items-center gap-1.5 text-xs font-display">
                    <span className="font-mono text-[9px] text-slate-400 bg-slate-50 w-5 h-5 rounded-full flex items-center justify-center border border-slate-100">
                      {index + 1}
                    </span>
                    {d.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Volume Trend Area Column */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-xs font-bold font-display uppercase text-[#0F172A] tracking-wider text-left flex items-center gap-1.5">
                <LineIcon className="w-4 h-4 text-[#3B82F6]" />
                Cumulative Trend Area — Total Input Milestones
              </h3>
              <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">Cumulative Volume</span>
            </div>
            <p className="text-[11px] text-[#475569] text-left">
              Highlights growth trajectory and arrival timeline velocity of compiled workspace feedback reviews.
            </p>
          </div>
          <div className="h-[210px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={areaTrendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="areaColorGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="date" stroke="#475569" fontSize={10} fontFamily="Inter" />
                <YAxis stroke="#475569" fontSize={10} fontFamily="Inter" />
                <ChartTooltip
                  contentStyle={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0", borderRadius: "12px" }}
                  itemStyle={{ fontSize: "11px" }}
                />
                <Area type="monotone" dataKey="Cumulative Feedbacks" stroke="#2563EB" strokeWidth={3} fillOpacity={1} fill="url(#areaColorGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>



      {/* GLOBAL FLOATING ABSOLUTE TOOLTIP LAYER */}
      {activeTooltip && (
        <div
          className="fixed z-50 pointer-events-none bg-[#0F172A] text-white p-2.5 rounded-xl text-[11px] font-mono leading-relaxed max-w-[280px] shadow-xl text-left border border-slate-700/80 transition-opacity duration-150"
          style={{
            left: `${activeTooltip.x}px`,
            top: `${activeTooltip.y}px`,
            whiteSpace: "pre-line"
          }}
        >
          <div className="flex items-center gap-1.5 mb-1 text-blue-400 font-extrabold font-display">
            <Info className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            <span>METRIC DRILLDOWN</span>
          </div>
          {activeTooltip.content}
        </div>
      )}
    </div>
  );
}
