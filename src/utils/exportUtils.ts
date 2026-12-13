import { EmployeeReview, ClusterTfidf, TopicItem } from "../types";

// Helper to escape CSV strings
function escapeCSV(val: any): string {
  if (val === null || val === undefined) return '""';
  const str = String(val);
  return `"${str.replace(/"/g, '""')}"`;
}

// 1. Build and download the completed analytical CSV file
export function exportToCSV(
  rows: EmployeeReview[], 
  tfidf: Record<string, ClusterTfidf>,
  datasetName: string = "empulse_analysis"
) {
  const headers = [
    "ID",
    "Employee Name",
    "Geography",
    "Department",
    "Employment Type",
    "Stars Rating",
    "Likes Feedback",
    "Likes Sentiment Label",
    "Likes Sentiment Score",
    "Dislikes Feedback",
    "Dislikes Sentiment Label",
    "Dislikes Sentiment Score",
    "Cluster Assignment",
    "Cluster Top Likes Keywords (TF-IDF)",
    "Cluster Top Dislikes Keywords (TF-IDF)",
    "Feedback Date"
  ];

  const lines = [headers.join(",")];

  rows.forEach((row) => {
    // Lookup TF-IDF keywords for this row's cluster focus
    const clusterKeywords = tfidf[row.cluster];
    const topLikes = clusterKeywords && Array.isArray(clusterKeywords.likes)
      ? clusterKeywords.likes.slice(0, 5).map(k => k.term).join("; ")
      : "";
    const topDislikes = clusterKeywords && Array.isArray(clusterKeywords.dislikes)
      ? clusterKeywords.dislikes.slice(0, 5).map(k => k.term).join("; ")
      : "";

    const line = [
      row.id,
      escapeCSV(row.name),
      escapeCSV(row.place),
      escapeCSV(row.department),
      escapeCSV(row.job_type),
      row.overall_rating,
      escapeCSV(row.likes),
      row.roberta_likes_label,
      row.roberta_likes_score.toFixed(3),
      escapeCSV(row.dislikes),
      row.roberta_dislikes_label,
      row.roberta_dislikes_score.toFixed(3),
      escapeCSV(row.cluster),
      escapeCSV(topLikes),
      escapeCSV(topDislikes),
      row.date
    ];
    lines.push(line.join(","));
  });

  const content = lines.join("\n");
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement("a");
  link.href = url;
  const fileNameClean = datasetName.replace(/\.[^/.]+$/, ""); // strip extension
  link.setAttribute("download", `${fileNameClean}_enriched_${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// 2. Build and download the full analytical JSON schema
export function exportToJSON(
  rows: EmployeeReview[],
  tfidf: Record<string, ClusterTfidf>,
  bertopic: { likes_topics: TopicItem[]; dislikes_topics: TopicItem[] },
  datasetName: string = "empulse_analysis"
) {
  const records = rows.map((row) => {
    const clusterKeywords = tfidf[row.cluster];
    return {
      id: row.id,
      name: row.name,
      place: row.place,
      department: row.department,
      jobType: row.job_type,
      overallRating: row.overall_rating,
      date: row.date,
      likes: {
        text: row.likes,
        sentimentLabel: row.roberta_likes_label,
        sentimentScore: row.roberta_likes_score,
      },
      dislikes: {
        text: row.dislikes,
        sentimentLabel: row.roberta_dislikes_label,
        sentimentScore: row.roberta_dislikes_score,
      },
      subMetrics: {
        workLifeBalance: row.work_life_balance,
        compensation: row.compensation,
        management: row.management,
        growthOpportunities: row.growth_opportunities,
        workforceDiversity: row.workforce_diversity,
        workSatisfaction: row.work_satisfaction,
      },
      cluster: {
        assignment: row.cluster,
        topLikesTfidfKeywords: clusterKeywords && Array.isArray(clusterKeywords.likes)
          ? clusterKeywords.likes.slice(0, 8)
          : [],
        topDislikesTfidfKeywords: clusterKeywords && Array.isArray(clusterKeywords.dislikes)
          ? clusterKeywords.dislikes.slice(0, 8)
          : [],
      }
    };
  });

  const payload = {
    datasetName,
    exportedAt: new Date().toISOString(),
    totalRecords: rows.length,
    bertopicThemes: bertopic,
    records
  };

  const content = JSON.stringify(payload, null, 2);
  const blob = new Blob([content], { type: "application/json;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  const fileNameClean = datasetName.replace(/\.[^/.]+$/, "");
  link.setAttribute("download", `${fileNameClean}_enriched_${Date.now()}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
