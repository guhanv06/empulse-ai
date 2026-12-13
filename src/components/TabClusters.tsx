import { useState, useMemo, useEffect } from "react";
import { EmployeeReview, ClusterTfidf, TopicItem } from "../types";
import { AlertCircle } from "lucide-react";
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
  tfidfData,
  bertopicData,
  metaClusters,
  onExportCSV,
  onExportJSON
}: TabClustersProps) {
  const [selectedCluster, setSelectedCluster] = useState<string>(metaClusters[0] || "Cluster 0");

  useEffect(() => {
    if (metaClusters.length > 0 && !metaClusters.includes(selectedCluster)) {
      setSelectedCluster(metaClusters[0]);
    }
  }, [metaClusters, selectedCluster]);

  const clusterRows = useMemo(() => {
    return filteredRows.filter((r) => r.cluster === selectedCluster);
  }, [filteredRows, selectedCluster]);

  const clusterTotalCount = clusterRows.length;

  // 1. Radar Chart for Selected Cluster
  const radarData = useMemo(() => {
    const metrics = [
      { key: "work_life_balance", label: "Work-Life Balance" },
      { key: "compensation", label: "Compensation" },
      { key: "management", label: "Management" },
      { key: "growth_opportunities", label: "Growth" },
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

  // 2. Top Locations in Cluster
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

  // 3. Keyword calculations from TF-IDF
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

  const getProportionalFontSize = (score: number, maxScore: number, minScore: number) => {
    const minFont = 12;
    const maxFont = 19;
    if (maxScore === minScore) return "13px";
    const size = minFont + ((score - minScore) / (maxScore - minScore)) * (maxFont - minFont);
    return `${Math.round(size)}px`;
  };

  const likesFontSizesMetrics = useMemo(() => {
    const scores = likesKeywords.map((k) => k.score);
    return {
      max: Math.max(...scores, 1),
      min: Math.min(...scores, 0)
    };
  }, [likesKeywords]);

  const dislikesFontSizesMetrics = useMemo(() => {
    const scores = dislikesKeywords.map((k) => k.score);
    return {
      max: Math.max(...scores, 1),
      min: Math.min(...scores, 0)
    };
  }, [dislikesKeywords]);

  // 4. Topic matching for BERTopic insights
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

  const maxTopicCount = useMemo(() => {
    const all = [...(bertopicData.likes_topics || []), ...(bertopicData.dislikes_topics || [])];
    return Math.max(...all.map((t) => t.count), 1);
  }, [bertopicData]);

  const formatClusterName = (cluster: string) => {
    if (cluster === "Cluster 0" || cluster === "cluster_0") return "Remote & Schedule Balance";
    if (cluster === "Cluster 1" || cluster === "cluster_1") return "Benefits & Welfare";
    if (cluster === "Cluster 2" || cluster === "cluster_2") return "Careers & Structural Silos";
    if (cluster === "Cluster 3" || cluster === "cluster_3") return "Management & Culture";
    return cluster;
  };

  return (
    <div className="flex flex-col gap-6" id="tab-clusters-content">
      {/* Cluster Selector Ribbon */}
      <div
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        id="cluster-selector-ribbon"
      >
        <div className="flex items-center gap-2 flex-wrap">
          {metaClusters.map((cluster) => {
            const isSelected = selectedCluster === cluster;
            return (
              <button
                key={cluster}
                type="button"
                onClick={() => setSelectedCluster(cluster)}
                className={`text-sm font-medium px-4 py-2 rounded-lg border transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? "bg-[#EFF6FF] text-[#2563EB] border-[#3B82F6] font-semibold"
                    : "bg-white text-[#475569] border-[#E2E8F0] hover:text-[#0F172A] hover:border-[#CBD5E1]"
                }`}
              >
                {formatClusterName(cluster)}
              </button>
            );
          })}
        </div>

        <ExportDropdown onExportCSV={onExportCSV} onExportJSON={onExportJSON} />
      </div>

      {clusterTotalCount === 0 ? (
        <div className="p-12 border border-dashed border-[#CBD5E1] bg-white rounded-xl text-center">
          <AlertCircle className="w-7 h-7 text-[#64748B] mx-auto mb-3" />
          <p className="text-sm font-medium text-[#0F172A]">No reviews in this cluster</p>
          <p className="text-xs text-[#64748B] mt-1">
            No feedback matches {formatClusterName(selectedCluster)} under the current active filters.
          </p>
        </div>
      ) : (
        <>
          {/* ROW 1: SNAPSHOT (2 Columns) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Radar metrics */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col justify-between shadow-2xs">
              <div>
                <h4 className="text-[15px] font-semibold font-display text-[#0F172A] text-left">
                  Satisfaction Dimensions
                </h4>
                <p className="text-xs text-[#64748B] mt-1 text-left">
                  Average sub-metric ratings (1–5) for this thematic cluster
                </p>
              </div>
              <div className="h-[220px] w-full mt-3">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="74%" data={radarData}>
                    <PolarGrid stroke="#E2E8F0" strokeWidth={1} />
                    <PolarAngleAxis
                      dataKey="subject"
                      stroke="#475569"
                      tick={{ fill: "#475569", fontSize: 11, fontFamily: "DM Sans, sans-serif" }}
                    />
                    <PolarRadiusAxis
                      angle={30}
                      domain={[0, 5]}
                      tickCount={6}
                      stroke="#CBD5E1"
                      tick={{ fill: "#64748B", fontSize: 10, fontFamily: "IBM Plex Mono, monospace" }}
                    />
                    <Radar
                      name="Cluster Average"
                      dataKey="A"
                      stroke="#3B82F6"
                      strokeWidth={2}
                      fill="#3B82F6"
                      fillOpacity={0.14}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top Geographies */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col justify-between shadow-2xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-[15px] font-semibold font-display text-[#0F172A] text-left">
                    Top Locations
                  </h4>
                  <p className="text-xs text-[#64748B] mt-1 text-left">
                    Office distribution represented in this group ({clusterTotalCount} reviews)
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-4 mt-5 grow justify-center">
                {topLocations.map(({ place, count, ratio }) => (
                  <div key={place} className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#0F172A] font-medium">{place}</span>
                      <span className="font-mono text-[#64748B] tabular-nums">
                        {count} {count === 1 ? "review" : "reviews"}
                      </span>
                    </div>
                    <div className="w-full bg-[#F1F5F9] h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-[#10B981] h-full rounded-full transition-all duration-300"
                        style={{ width: `${ratio}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ROW 2: KEYWORD PANELS (TF-IDF Clouds) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Likes Keywords */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col justify-between shadow-2xs">
              <div>
                <h4 className="text-[15px] font-semibold font-display text-[#0F172A] text-left flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#10B981] shrink-0" />
                  Positive Key Drivers
                </h4>
                <p className="text-xs text-[#64748B] mt-1 text-left">
                  High-specificity TF-IDF terms extracted from employee likes
                </p>
              </div>
              <div className="flex flex-wrap gap-2 p-5 bg-[#F8FAFC] rounded-lg my-4 justify-center items-center min-h-[180px] max-h-56 overflow-y-auto select-none border border-[#F1F5F9]">
                {likesKeywords.length === 0 ? (
                  <span className="text-xs text-[#64748B]">Insufficient keyword text</span>
                ) : (
                  likesKeywords.map((k) => {
                    const size = getProportionalFontSize(
                      k.score,
                      likesFontSizesMetrics.max,
                      likesFontSizesMetrics.min
                    );
                    return (
                      <span
                        key={k.term}
                        className="bg-[#ECFDF5] border border-[#A7F3D0]/80 text-[#047857] px-2.5 py-1 rounded-md cursor-default hover:border-[#34D399] transition-colors font-medium"
                        style={{ fontSize: size }}
                        title={`TF-IDF Weight: ${k.score.toFixed(4)}`}
                      >
                        {k.term}
                      </span>
                    );
                  })
                )}
              </div>
              <p className="text-xs text-[#64748B] text-left">
                Text size scales with TF-IDF term prominence within this cluster.
              </p>
            </div>

            {/* Dislikes Keywords */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col justify-between shadow-2xs">
              <div>
                <h4 className="text-[15px] font-semibold font-display text-[#0F172A] text-left flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#EF4444] shrink-0" />
                  Recurring Friction Terms
                </h4>
                <p className="text-xs text-[#64748B] mt-1 text-left">
                  High-specificity TF-IDF terms surfaced from employee dislikes
                </p>
              </div>
              <div className="flex flex-wrap gap-2 p-5 bg-[#F8FAFC] rounded-lg my-4 justify-center items-center min-h-[180px] max-h-56 overflow-y-auto select-none border border-[#F1F5F9]">
                {dislikesKeywords.length === 0 ? (
                  <span className="text-xs text-[#64748B]">Insufficient keyword text</span>
                ) : (
                  dislikesKeywords.map((k) => {
                    const size = getProportionalFontSize(
                      k.score,
                      dislikesFontSizesMetrics.max,
                      dislikesFontSizesMetrics.min
                    );
                    return (
                      <span
                        key={k.term}
                        className="bg-[#FEF2F2] border border-[#FCA5A5]/80 text-[#DC2626] px-2.5 py-1 rounded-md cursor-default hover:border-[#F87171] transition-colors font-medium"
                        style={{ fontSize: size }}
                        title={`TF-IDF Weight: ${k.score.toFixed(4)}`}
                      >
                        {k.term}
                      </span>
                    );
                  })
                )}
              </div>
              <p className="text-xs text-[#64748B] text-left">
                Text size scales with TF-IDF term prominence across reported pain points.
              </p>
            </div>
          </div>

          {/* ROW 3: BERTOPIC DISCOVERED THEMES */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-2xs">
            <div className="border-b border-[#F1F5F9] pb-4 mb-5">
              <h3 className="text-[15px] font-semibold font-display text-[#0F172A] text-left">
                Discovered Topics (BERTopic)
              </h3>
              <p className="text-xs text-[#64748B] mt-1 text-left">
                Coherent thematic clusters automatically extracted from open-ended feedback
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Likes Topics Column */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2 pb-2 border-b border-[#ECFDF5]">
                  <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                  <h4 className="text-sm font-semibold text-[#059669]">Strengths & Positive Themes</h4>
                </div>
                {filteredLikesTopics.length === 0 ? (
                  <p className="text-xs text-[#64748B] py-8 text-center">
                    Insufficient text volume for topic modeling in this cluster.
                  </p>
                ) : (
                  <div className="divide-y divide-[#F1F5F9]">
                    {filteredLikesTopics.map((topic) => (
                      <div key={topic.topic_id} className="py-3.5 first:pt-0 last:pb-0 flex flex-col gap-3">
                        <div className="flex items-baseline justify-between gap-4">
                          <span className="text-sm font-semibold text-[#0F172A] text-left">{topic.name}</span>
                          <span className="text-xs font-mono text-[#64748B] tabular-nums shrink-0">
                            {topic.count} reviews
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {topic.words.map((w) => (
                            <span
                              key={w.word}
                              className="bg-[#F8FAFC] border border-[#E2E8F0] text-[#334155] text-xs font-mono px-2 py-0.5 rounded-md"
                              title={`Word Weight: ${w.weight.toFixed(3)}`}
                            >
                              {w.word}
                            </span>
                          ))}
                        </div>
                        <div className="bg-[#F1F5F9] h-1.5 rounded-full w-full overflow-hidden">
                          <div
                            className="bg-[#3B82F6] h-full rounded-full"
                            style={{ width: `${(topic.count / maxTopicCount) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Dislikes Topics Column */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2 pb-2 border-b border-[#FEF2F2]">
                  <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
                  <h4 className="text-sm font-semibold text-[#DC2626]">Pain Points & Risk Themes</h4>
                </div>
                {filteredDislikesTopics.length === 0 ? (
                  <p className="text-xs text-[#64748B] py-8 text-center">
                    Insufficient text volume for topic modeling in this cluster.
                  </p>
                ) : (
                  <div className="divide-y divide-[#F1F5F9]">
                    {filteredDislikesTopics.map((topic) => (
                      <div key={topic.topic_id} className="py-3.5 first:pt-0 last:pb-0 flex flex-col gap-3">
                        <div className="flex items-baseline justify-between gap-4">
                          <span className="text-sm font-semibold text-[#0F172A] text-left">{topic.name}</span>
                          <span className="text-xs font-mono text-[#64748B] tabular-nums shrink-0">
                            {topic.count} reviews
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {topic.words.map((w) => (
                            <span
                              key={w.word}
                              className="bg-[#F8FAFC] border border-[#E2E8F0] text-[#334155] text-xs font-mono px-2 py-0.5 rounded-md"
                              title={`Word Weight: ${w.weight.toFixed(3)}`}
                            >
                              {w.word}
                            </span>
                          ))}
                        </div>
                        <div className="bg-[#F1F5F9] h-1.5 rounded-full w-full overflow-hidden">
                          <div
                            className="bg-[#EF4444] h-full rounded-full"
                            style={{ width: `${(topic.count / maxTopicCount) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
