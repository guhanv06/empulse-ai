import { useState, useMemo } from "react";
import { EmployeeReview, ClusterTfidf, TopicItem } from "../types";
import { Tag, AlertCircle } from "lucide-react";
import ExportDropdown from "./ExportDropdown";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from "recharts";

interface TabClustersProps {
  filteredRows: EmployeeReview[];
  unfilteredRows: EmployeeReview[];
  tfidfData: Record<string, ClusterTfidf>;
  bertopicData: {
    likes_topics: TopicItem[];
    dislikes_topics: TopicItem[];
  };
  metaClusters: string[];
  onExportCSV: () => void;
  onExportJSON: () => void;
}

export default function TabClusters({
  filteredRows,
  unfilteredRows,
  tfidfData,
  bertopicData,
  metaClusters,
  onExportCSV,
  onExportJSON
}: TabClustersProps) {
  // Local Selected cluster state
  const [selectedCluster, setSelectedCluster] = useState<string>(metaClusters[0] || "Cluster 0");

  // Filter rows belonging to selected cluster
  const clusterRows = useMemo(() => {
    return filteredRows.filter(r => r.cluster === selectedCluster);
  }, [filteredRows, selectedCluster]);

  // Total cluster reviews
  const clusterTotalCount = clusterRows.length;

  // 1. Radar Chart for Selected Cluster
  const radarData = useMemo(() => {
    const metrics = [
      { key: "work_life_balance", label: "Work-Life Balance" },
      { key: "compensation", label: "Compensation" },
      { key: "management", label: "Management" },
      { key: "growth_opportunities", label: "Growth Ops" },
      { key: "workforce_diversity", label: "Diversity" },
      { key: "work_satisfaction", label: "Satisfaction" }
    ];

    return metrics.map((m) => {
      let sum = 0;
      clusterRows.forEach((r) => {
        sum += (r as any)[m.key] || 3;
      });
      const avg = clusterTotalCount > 0 ? sum / clusterTotalCount : 0;
      return {
        subject: m.label,
        A: Number(avg.toFixed(2)),
        fullMark: 5
      };
    });
  }, [clusterRows, clusterTotalCount]);

  // 3. Top Locations in Cluster (Mini counts)
  const topLocations = useMemo(() => {
    const counts: Record<string, number> = {};
    clusterRows.forEach((r) => {
      const loc = r.place || "Unknown";
      counts[loc] = (counts[loc] || 0) + 1;
    });

    const maxVal = Math.max(...Object.values(counts), 1);

    return Object.entries(counts)
      .map(([place, count]) => ({ place, count, ratio: (count / maxVal) * 100 }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [clusterRows]);

  // 4. Monthly average likes score trends inside this cluster
  const monthlyTrends = useMemo(() => {
    const map: Record<string, { month: string; sum: number; count: number }> = {};
    
    clusterRows.forEach((r) => {
      if (!r.date) return;
      const monthStr = r.date.substring(0, 7); // YYYY-MM
      if (!map[monthStr]) {
        map[monthStr] = { month: monthStr, sum: 0, count: 0 };
      }
      map[monthStr].sum += r.roberta_likes_score;
      map[monthStr].count++;
    });

    return Object.values(map)
      .map(m => ({
        month: m.month,
        "Avg Confidence": Number((m.sum / m.count).toFixed(3))
      }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }, [clusterRows]);

  // 5. Keyword calculations from TF-IDF
  const likesKeywords = useMemo(() => {
    const cData = tfidfData[selectedCluster];
    if (cData && Array.isArray(cData.likes)) {
      return [...cData.likes].sort((a, b) => b.score - a.score).slice(0, 20);
    }
    return [];
  }, [tfidfData, selectedCluster]);

  const dislikesKeywords = useMemo(() => {
    const cData = tfidfData[selectedCluster];
    if (cData && Array.isArray(cData.dislikes)) {
      return [...cData.dislikes].sort((a, b) => b.score - a.score).slice(0, 20);
    }
    return [];
  }, [tfidfData, selectedCluster]);

  // Proportional Font Size calculations for Key Word Clouds
  const getProportionalFontSize = (score: number, maxScore: number, minScore: number) => {
    const minFont = 11;
    const maxFont = 20;
    if (maxScore === minScore) return "13px";
    const size = minFont + ((score - minScore) / (maxScore - minScore)) * (maxFont - minFont);
    return `${Math.round(size)}px`;
  };

  const likesFontSizesMetrics = useMemo(() => {
    const scores = likesKeywords.map(k => k.score);
    return {
      max: Math.max(...scores, 1),
      min: Math.min(...scores, 0)
    };
  }, [likesKeywords]);

  const dislikesFontSizesMetrics = useMemo(() => {
    const scores = dislikesKeywords.map(k => k.score);
    return {
      max: Math.max(...scores, 1),
      min: Math.min(...scores, 0)
    };
  }, [dislikesKeywords]);

  // 6. Topic matching for BERTopic insights (filter those matching keywords or related to cluster)
  const filteredLikesTopics = useMemo(() => {
    const list = bertopicData.likes_topics || [];
    const idx = metaClusters.indexOf(selectedCluster);
    if (idx !== -1 && list[idx]) {
      return [list[idx]];
    }
    return list;
  }, [bertopicData, selectedCluster, metaClusters]);

  const filteredDislikesTopics = useMemo(() => {
    const list = bertopicData.dislikes_topics || [];
    const idx = metaClusters.indexOf(selectedCluster);
    if (idx !== -1 && list[idx]) {
      return [list[idx]];
    }
    return list;
  }, [bertopicData, selectedCluster, metaClusters]);

  // Max count of topic item to render counts reasonably
  const maxTopicCount = useMemo(() => {
    const all = [...(bertopicData.likes_topics || []), ...(bertopicData.dislikes_topics || [])];
    return Math.max(...all.map(t => t.count), 1);
  }, [bertopicData]);


  return (
    <div className="flex flex-col gap-6" id="tab-clusters-content">
      {/* Cluster Pill Ribbon Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4" id="cluster-selector-ribbon">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold font-display text-[#475569] uppercase tracking-wider">Thematic Focus:</span>
          <div className="flex gap-2 flex-wrap">
            {metaClusters.map((cluster) => {
              const isSelected = selectedCluster === cluster;
              return (
                <button
                  key={cluster}
                  onClick={() => setSelectedCluster(cluster)}
                  className={`text-xs font-semibold px-4 py-2 rounded-xl border transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? "bg-[#3B82F6]/10 text-[#2563EB] border-[#3B82F6] shadow-xs font-bold"
                      : "bg-[#FFFFFF] text-[#475569] border-[#E2E8F0] hover:text-[#0F172A] hover:border-[#CBD5E1]"
                  }`}
                >
                  {cluster === "Cluster 0" || cluster === "cluster_0" ? "Remote & Schedule Balance" : 
                   cluster === "Cluster 1" || cluster === "cluster_1" ? "Benefits & Welfare Stress" :
                   cluster === "Cluster 2" || cluster === "cluster_2" ? "Careers & Structural Silos" : 
                   cluster === "Cluster 3" || cluster === "cluster_3" ? "Management & Culture Hub" : cluster}
                </button>
              );
            })}
          </div>
        </div>
        
        <ExportDropdown onExportCSV={onExportCSV} onExportJSON={onExportJSON} />
      </div>

      {clusterTotalCount === 0 ? (
        <div className="p-12 border border-dashed border-[#CBD5E1] bg-[#FFFFFF] rounded-2xl text-center text-sm font-sans text-[#475569]">
          <AlertCircle className="w-8 h-8 text-[#EF4444] mx-auto mb-2 animate-bounce" />
          No feedback currently falls under {selectedCluster} based on selected filters.
        </div>
      ) : (
        <>


          {/* ROW 1: SNAPSHOT (2 Columns) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Radar metrics */}
            <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between shadow-xs">
              <div>
                <h4 className="text-[11px] font-bold font-display text-[#0F172A] uppercase tracking-wider text-left">SATISFACTION DEVIATIONS</h4>
                <p className="text-[11px] text-[#475569] mt-0.5 text-left">Performance weights mapped to radar segments</p>
              </div>
              <div className="h-[180px] w-full mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                    <PolarGrid stroke="#E2E8F0" strokeWidth={1} />
                    <PolarAngleAxis dataKey="subject" stroke="#475569" fontSize={8} fontFamily="Inter" />
                    <PolarRadiusAxis
                      angle={30}
                      domain={[0, 5]}
                      tickCount={6}
                      stroke="#94A3B8"
                      tick={{ fill: "#64748B", fontSize: 8, fontFamily: "JetBrains Mono", fontWeight: 500 }}
                    />
                    <Radar name="Cluster Avg" dataKey="A" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.15} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top location mini bars */}
            <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between shadow-xs">
              <div>
                <div className="flex justify-between items-center">
                  <h4 className="text-[11px] font-bold font-display text-[#0F172A] uppercase tracking-wider text-left">TOP GEOGRAPHIES</h4>
                  <span className="text-[9px] font-bold text-[#F59E0B] bg-[#FEF3C7] px-2 py-0.5 rounded-full">SITED DATA</span>
                </div>
                <p className="text-[11px] text-[#475569] mt-0.5 text-left">Office counts present in this thematic group</p>
              </div>
              <div className="flex flex-col gap-3 mt-4 grow justify-center">
                {topLocations.map(({ place, count, ratio }) => (
                  <div key={place} className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-xs text-[#475569]">
                      <span className="text-[#0F172A] font-medium">{place}</span>
                      <span className="font-mono text-[11px]">{count} reviews</span>
                    </div>
                    <div className="w-full bg-[#F1F5F9] h-2 rounded-full overflow-hidden">
                      <div className="bg-[#10B981] h-full rounded-full" style={{ width: `${ratio}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ROW 2: KEYWORD PANELS (TF-IDF Clouds) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Likes Keywords */}
            <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between shadow-xs">
              <div>
                <h4 className="text-xs font-bold font-display text-[#059669] uppercase tracking-wider text-left">▲ LIKES — RECURRENT KEYWORDS</h4>
                <p className="text-xs text-[#475569] mt-1 text-left">Nouns extracted via TF-IDF over positive aspects of employee feedback</p>
              </div>
              <div className="flex flex-wrap gap-2 gap-y-3 p-4 bg-[#F8FAFC] rounded-2xl my-4 justify-center items-center h-48 overflow-y-auto select-none border border-[#F1F5F9]">
                {likesKeywords.length === 0 ? (
                  <span className="text-xs text-[#64748B]">Insufficient keyword text</span>
                ) : (
                  likesKeywords.map((k) => {
                    const size = getProportionalFontSize(k.score, likesFontSizesMetrics.max, likesFontSizesMetrics.min);
                    return (
                      <span
                        key={k.term}
                        className="bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] px-2.5 py-1 rounded-lg cursor-pointer hover:border-[#34D399] hover:bg-[#D1FAE5] transition-all font-sans font-medium hover:scale-[1.03] transform duration-100"
                        style={{ fontSize: size }}
                        title={`TF-IDF Weight: ${k.score.toFixed(4)}`}
                      >
                        {k.term}
                      </span>
                    );
                  })
                )}
              </div>
              <p className="text-[10px] text-[#64748B] text-left italic">
                * Font size represents specific metric density within this theme (TF-IDF Scored)
              </p>
            </div>

            {/* Dislikes Keywords */}
            <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between shadow-xs">
              <div>
                <h4 className="text-xs font-bold font-display text-[#DC2626] uppercase tracking-wider text-left">▼ DISLIKES — THREAT RECURRENT KEYWORDS</h4>
                <p className="text-xs text-[#475569] mt-1 text-left">Negative terms and systemic constraints highlighted in reviews</p>
              </div>
              <div className="flex flex-wrap gap-2 gap-y-3 p-4 bg-[#F8FAFC] rounded-2xl my-4 justify-center items-center h-48 overflow-y-auto select-none border border-[#F1F5F9]">
                {dislikesKeywords.length === 0 ? (
                  <span className="text-xs text-[#64748B]">Insufficient keyword text</span>
                ) : (
                  dislikesKeywords.map((k) => {
                    const size = getProportionalFontSize(k.score, dislikesFontSizesMetrics.max, dislikesFontSizesMetrics.min);
                    return (
                      <span
                        key={k.term}
                        className="bg-[#FEF2F2] border border-[#FCA5A5] text-[#DC2626] px-2.5 py-1 rounded-lg cursor-pointer hover:border-[#F87171] hover:bg-[#FEE2E2] transition-all font-sans font-medium hover:scale-[1.03] transform duration-100"
                        style={{ fontSize: size }}
                        title={`TF-IDF Weight: ${k.score.toFixed(4)}`}
                      >
                        {k.term}
                      </span>
                    );
                  })
                )}
              </div>
              <p className="text-[10px] text-[#64748B] text-left italic">
                * Vocabulary weights of complaint phrases present under this segment
              </p>
            </div>
          </div>

          {/* ROW 3: BERTOPIC INSIGHTS Themes */}
          <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 shadow-xs">
            <div className="border-b border-[#F1F5F9] pb-3 mb-4">
              <h3 className="text-xs font-bold font-display text-[#0F172A] tracking-wider text-left uppercase">BERTOPIC DISCOVERED THEMES</h3>
              <p className="text-xs text-[#475569] mt-0.5 text-left">Automatically clustered topic segments discovered in free-text corpuses using BERTopic</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Likes Topics column */}
              <div className="flex flex-col gap-3">
                <div className="bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] py-2 px-4 rounded-xl text-xs font-bold tracking-wider uppercase text-left">
                  ▲ Clustered Likes Topics (Our Strengths)
                </div>
                {filteredLikesTopics.length === 0 ? (
                  <p className="text-xs text-[#475569] font-sans py-8 text-center bg-[#F8FAFC] rounded-2xl border border-[#F1F5F9]">Insufficient text details for thematic modeling in this segment</p>
                ) : (
                  filteredLikesTopics.map((topic) => (
                    <div key={topic.topic_id} className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] p-4 flex flex-col gap-3 shadow-xs">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Tag className="w-3.5 h-3.5 text-[#10B981]" />
                          <span className="text-xs font-bold text-[#0F172A] text-left">{topic.name}</span>
                        </div>
                        <span className="bg-[#E0F2FE] text-[#0369A1] text-[10px] font-semibold px-2.5 py-0.5 rounded-full">
                          {topic.count} reviews
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 py-1">
                        {topic.words.map((w) => {
                          const wSize = 11 + w.weight * 5;
                          return (
                            <span
                              key={w.word}
                              className="bg-[#F1F5F9] hover:bg-[#E2E8F0] border border-[#E2E8F0] text-[#334155] text-[11px] font-mono px-2 py-0.5 rounded-md cursor-pointer transition-colors"
                              style={{ fontSize: `${wSize}px` }}
                              title={`Word Influence Weight: ${w.weight.toFixed(3)}`}
                            >
                              {w.word}
                            </span>
                          );
                        })}
                      </div>
                      {/* Count filler bar */}
                      <div className="flex flex-col gap-1 mt-1">
                        <div className="bg-[#F1F5F9] h-1.5 rounded-full w-full overflow-hidden">
                          <div className="bg-[#3B82F6] h-full rounded" style={{ width: `${(topic.count / maxTopicCount) * 100}%` }}></div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Dislikes Topics column */}
              <div className="flex flex-col gap-3">
                <div className="bg-[#FEF2F2] border border-[#FCA5A5] text-[#DC2626] py-2 px-4 rounded-xl text-xs font-bold tracking-wider uppercase text-left">
                  ▼ Clustered Dislikes Topics (Employee Struggles)
                </div>
                {filteredDislikesTopics.length === 0 ? (
                  <p className="text-xs text-[#475569] font-sans py-8 text-center bg-[#F8FAFC] rounded-2xl border border-[#F1F5F9]">Insufficient text details for thematic modeling in this segment</p>
                ) : (
                  filteredDislikesTopics.map((topic) => (
                    <div key={topic.topic_id} className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] p-4 flex flex-col gap-3 shadow-xs">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Tag className="w-3.5 h-3.5 text-[#EF4444]" />
                          <span className="text-xs font-bold text-[#0F172A] text-left">{topic.name}</span>
                        </div>
                        <span className="bg-[#E0F2FE] text-[#0369A1] text-[10px] font-semibold px-2.5 py-0.5 rounded-full">
                          {topic.count} reviews
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 py-1">
                        {topic.words.map((w) => {
                          const wSize = 11 + w.weight * 5;
                          return (
                            <span
                              key={w.word}
                              className="bg-[#F1F5F9] hover:bg-[#E2E8F0] border border-[#E2E8F0] text-[#334155] text-[11px] font-mono px-2 py-0.5 rounded-md cursor-pointer transition-colors"
                              style={{ fontSize: `${wSize}px` }}
                              title={`Word Influence Weight: ${w.weight.toFixed(3)}`}
                            >
                              {w.word}
                            </span>
                          );
                        })}
                      </div>
                      {/* Count filler bar */}
                      <div className="flex flex-col gap-1 mt-1">
                        <div className="bg-[#F1F5F9] h-1.5 rounded-full w-full overflow-hidden">
                          <div className="bg-[#EF4444] h-full rounded" style={{ width: `${(topic.count / maxTopicCount) * 100}%` }}></div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

        </>
      )}
    </div>
  );
}
