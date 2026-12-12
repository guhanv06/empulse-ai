export interface SentimentWord {
  word: string;
  weight: number;
}

export interface TopicItem {
  topic_id: number;
  name: string;
  count: number;
  words: SentimentWord[];
}

export interface TfidfKeyword {
  term: string;
  score: number;
}

export interface ClusterTfidf {
  likes: TfidfKeyword[];
  dislikes: TfidfKeyword[];
}

export interface EmployeeReview {
  id: number;
  name: string;
  place: string;
  department: string;
  job_type: string;
  overall_rating: number;
  likes: string;
  dislikes: string;
  cluster: string;
  date: string;
  // Sub-metrics (1-5)
  work_life_balance: number;
  compensation: number;
  management: number;
  growth_opportunities: number;
  workforce_diversity: number;
  work_satisfaction: number;
  // RoBERTa results added by backend
  roberta_likes_label: "Positive" | "Neutral" | "Negative";
  roberta_likes_score: number;
  roberta_dislikes_label: "Positive" | "Neutral" | "Negative";
  roberta_dislikes_score: number;
}

export interface AnalysisResponse {
  rows: EmployeeReview[];
  tfidf: Record<string, ClusterTfidf>;
  bertopic: {
    likes_topics: TopicItem[];
    dislikes_topics: TopicItem[];
  };
  meta: {
    total_rows: number;
    clusters: string[];
    departments: string[];
    places: string[];
    job_types: string[];
    date_range: {
      min: string;
      max: string;
    };
  };
}

export interface FiltersState {
  departments: string[];
  clusters: string[];
  jobTypes: string[];
  places: string[];
  dateFrom: string;
  dateTo: string;
  ratingMin: number;
  ratingMax: number;
  sentiment: "All" | "Positive" | "Neutral" | "Negative";
  searchQuery: string;
  sortBy: "date" | "rating" | "likes_score" | "dislikes_score";
}

export interface DatasetRecord {
  id: string;
  name: string;
  uploadedAt: string;
  rowCount: number;
  data: AnalysisResponse;
}

