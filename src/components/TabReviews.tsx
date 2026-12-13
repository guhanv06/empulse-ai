import { useState, useMemo, useEffect } from "react";
import { EmployeeReview } from "../types";
import { Search, ChevronLeft, ChevronRight, Eye, X, ArrowUpDown } from "lucide-react";
import ExportDropdown from "./ExportDropdown";

interface TabReviewsProps {
  filteredRows: EmployeeReview[];
  onExportCSV: () => void;
  onExportJSON: () => void;
}

export default function TabReviews({ filteredRows, onExportCSV, onExportJSON }: TabReviewsProps) {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "rating" | "likes_score" | "dislikes_score">("date");
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 20;

  const [selectedReview, setSelectedReview] = useState<EmployeeReview | null>(null);

  const searchedRows = useMemo(() => {
    if (!search.trim()) return filteredRows;
    const s = search.toLowerCase();
    return filteredRows.filter((r) => {
      return (
        (r.name || "").toLowerCase().includes(s) ||
        (r.department || "").toLowerCase().includes(s) ||
        (r.place || "").toLowerCase().includes(s) ||
        (r.likes || "").toLowerCase().includes(s) ||
        (r.dislikes || "").toLowerCase().includes(s) ||
        (r.cluster || "").toLowerCase().includes(s)
      );
    });
  }, [filteredRows, search]);

  const sortedRows = useMemo(() => {
    const list = [...searchedRows];
    if (sortBy === "date") {
      list.sort((a, b) => b.date.localeCompare(a.date));
    } else if (sortBy === "rating") {
      list.sort((a, b) => b.overall_rating - a.overall_rating);
    } else if (sortBy === "likes_score") {
      list.sort((a, b) => b.roberta_likes_score - a.roberta_likes_score);
    } else if (sortBy === "dislikes_score") {
      list.sort((a, b) => b.roberta_dislikes_score - a.roberta_dislikes_score);
    }
    return list;
  }, [searchedRows, sortBy]);

  const totalPages = Math.ceil(sortedRows.length / rowsPerPage);
  const safePage = Math.min(currentPage, Math.max(totalPages, 1));

  useEffect(() => {
    if (currentPage > Math.max(totalPages, 1)) {
      setCurrentPage(Math.max(totalPages, 1));
    }
  }, [currentPage, totalPages]);

  const currentTableRows = useMemo(() => {
    const start = (safePage - 1) * rowsPerPage;
    return sortedRows.slice(start, start + rowsPerPage);
  }, [sortedRows, safePage]);

  const handlePageChange = (direction: "prev" | "next") => {
    if (direction === "prev") {
      setCurrentPage((p) => Math.max(p - 1, 1));
    } else {
      setCurrentPage((p) => Math.min(p + 1, totalPages));
    }
  };

  const getSentimentTextColor = (label: string) => {
    if (label === "Positive") return "text-[#059669]";
    if (label === "Negative") return "text-[#DC2626]";
    return "text-[#64748B]";
  };

  return (
    <div className="flex flex-col gap-5 relative" id="tab-reviews-content">
      {/* Top Search, Sort, and Export Bar */}
      <div
        className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-2xs"
        id="filters-search-bar"
      >
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-[#94A3B8]" />
          <input
            type="text"
            placeholder="Search reviews, employees, departments, or locations..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] text-sm text-[#0F172A] rounded-lg pl-10 pr-4 py-2 focus:border-[#3B82F6] focus:bg-white focus:ring-2 focus:ring-[#3B82F6]/15 focus:outline-none placeholder-[#94A3B8] transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 justify-between md:justify-end">
          <div className="flex items-center gap-2 bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2 rounded-lg">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
            <span className="text-xs text-[#64748B] select-none whitespace-nowrap">Sort by</span>
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="bg-transparent border-none text-xs text-[#0F172A] font-medium focus:outline-none cursor-pointer"
            >
              <option value="date">Latest entries</option>
              <option value="rating">Overall rating (highest)</option>
              <option value="likes_score">Likes confidence</option>
              <option value="dislikes_score">Dislikes confidence</option>
            </select>
          </div>

          <span className="text-xs text-[#64748B] whitespace-nowrap hidden sm:inline tabular-nums">
            <span className="text-[#0F172A] font-semibold">{sortedRows.length.toLocaleString()}</span> reviews
          </span>

          <ExportDropdown onExportCSV={onExportCSV} onExportJSON={onExportJSON} />
        </div>
      </div>

      {/* Main Data Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto min-h-[420px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#475569] select-none">
                <th className="py-3.5 px-4 w-12 text-right font-mono">#</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Employee</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Location</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Department</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Employment</th>
                <th className="py-3.5 px-4 text-right whitespace-nowrap">Overall Rating</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Likes (RoBERTa)</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Dislikes (RoBERTa)</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Cluster</th>
                <th className="py-3.5 px-4 text-right whitespace-nowrap">Date</th>
                <th className="py-3.5 px-4 text-center w-14 whitespace-nowrap">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {currentTableRows.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-20 text-center text-sm text-[#64748B]">
                    No employee reviews match your search query.
                  </td>
                </tr>
              ) : (
                currentTableRows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedReview(row)}
                    className="group hover:bg-[#F8FAFC] text-[13px] transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-4 text-right font-mono text-xs text-[#64748B] tabular-nums">
                      {row.id}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#0F172A] group-hover:text-[#3B82F6] transition-colors whitespace-nowrap">
                      {row.name}
                    </td>
                    <td className="py-3.5 px-4 text-[#475569] whitespace-nowrap">{row.place}</td>
                    <td className="py-3.5 px-4 text-[#334155] font-medium whitespace-nowrap">{row.department}</td>
                    <td className="py-3.5 px-4 text-[#64748B] whitespace-nowrap">{row.job_type}</td>

                    {/* Overall Rating — plain number */}
                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-[#0F172A] tabular-nums">
                      {row.overall_rating}
                    </td>

                    {/* RoBERTa Likes */}
                    <td className="py-3.5 px-4 max-w-[240px]">
                      <div className="flex flex-col gap-1">
                        <p className="text-[#334155] truncate max-w-[220px]" title={row.likes}>
                          {row.likes || "—"}
                        </p>
                        <div className="flex items-center gap-1.5 text-[11px]">
                          <span className={`font-medium ${getSentimentTextColor(row.roberta_likes_label)}`}>
                            {row.roberta_likes_label}
                          </span>
                          <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
                          <span className="font-mono text-[#64748B] tabular-nums">
                            {row.roberta_likes_score.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* RoBERTa Dislikes */}
                    <td className="py-3.5 px-4 max-w-[240px]">
                      <div className="flex flex-col gap-1">
                        <p className="text-[#334155] truncate max-w-[220px]" title={row.dislikes}>
                          {row.dislikes || "—"}
                        </p>
                        <div className="flex items-center gap-1.5 text-[11px]">
                          <span className={`font-medium ${getSentimentTextColor(row.roberta_dislikes_label)}`}>
                            {row.roberta_dislikes_label}
                          </span>
                          <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
                          <span className="font-mono text-[#64748B] tabular-nums">
                            {row.roberta_dislikes_score.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-[#475569] text-xs truncate max-w-[120px] whitespace-nowrap">
                      {row.cluster}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-right text-xs text-[#64748B] tabular-nums whitespace-nowrap">
                      {row.date}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedReview(row);
                        }}
                        className="text-[#64748B] hover:text-[#3B82F6] hover:bg-[#EFF6FF] rounded-md transition-colors p-1.5 cursor-pointer"
                        title="View full review"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="bg-[#F8FAFC] border-t border-[#E2E8F0] px-4 py-3 flex items-center justify-between select-none">
            <span className="text-xs text-[#475569] tabular-nums">
              Showing{" "}
              <span className="text-[#0F172A] font-semibold">
                {((safePage - 1) * rowsPerPage + 1).toLocaleString()}
              </span>{" "}
              to{" "}
              <span className="text-[#0F172A] font-semibold">
                {Math.min(sortedRows.length, safePage * rowsPerPage).toLocaleString()}
              </span>{" "}
              of <span className="text-[#0F172A] font-semibold">{sortedRows.length.toLocaleString()}</span> entries
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handlePageChange("prev")}
                disabled={safePage === 1}
                className={`flex items-center p-1.5 rounded-lg border border-[#E2E8F0] transition-colors ${
                  safePage === 1
                    ? "text-[#94A3B8] bg-[#F8FAFC] cursor-not-allowed"
                    : "text-[#0F172A] bg-white hover:bg-[#F1F5F9] cursor-pointer"
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs text-[#0F172A] font-medium px-2 tabular-nums">
                Page {safePage} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => handlePageChange("next")}
                disabled={safePage === totalPages}
                className={`flex items-center p-1.5 rounded-lg border border-[#E2E8F0] transition-colors ${
                  safePage === totalPages
                    ? "text-[#94A3B8] bg-[#F8FAFC] cursor-not-allowed"
                    : "text-[#0F172A] bg-white hover:bg-[#F1F5F9] cursor-pointer"
                }`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* SLIDE-OVER DETAIL DRAWER */}
      {selectedReview && (
        <div className="fixed inset-0 bg-[#0F172A]/35 backdrop-blur-xs z-50 flex justify-end">
          <div className="absolute inset-0" onClick={() => setSelectedReview(null)} />

          <div className="w-full max-w-lg bg-white border-l border-[#E2E8F0] h-full shadow-2xl relative z-10 flex flex-col justify-between overflow-y-auto p-6 animate-slide-left">
            <div>
              {/* Drawer Header */}
              <div className="flex items-start justify-between border-b border-[#E2E8F0] pb-5 mb-6">
                <div className="flex flex-col text-left">
                  <span className="text-xs font-mono text-[#64748B] tabular-nums">
                    Review #{selectedReview.id} · {selectedReview.cluster}
                  </span>
                  <h2 className="text-xl font-bold text-[#0F172A] font-display mt-1">
                    {selectedReview.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedReview(null)}
                  className="rounded-lg p-1.5 text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
                  title="Close details"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Clean Metadata Summary Grid */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-4 pb-6 mb-6 border-b border-[#F1F5F9] text-left">
                <div>
                  <span className="block text-xs text-[#64748B]">Department</span>
                  <span className="block text-sm font-semibold text-[#0F172A] mt-0.5">
                    {selectedReview.department}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-[#64748B]">Employment Type</span>
                  <span className="block text-sm font-semibold text-[#0F172A] mt-0.5">
                    {selectedReview.job_type}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-[#64748B]">Office Location</span>
                  <span className="block text-sm font-semibold text-[#0F172A] mt-0.5">
                    {selectedReview.place}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-[#64748B]">Review Date</span>
                  <span className="block text-sm font-mono font-medium text-[#0F172A] mt-0.5 tabular-nums">
                    {selectedReview.date}
                  </span>
                </div>
              </div>

              {/* Feedback Text Blocks */}
              <div className="flex flex-col gap-5 text-left">
                {/* Appreciated Aspects */}
                <div className="bg-[#ECFDF5]/60 border border-[#A7F3D0] rounded-xl p-4">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <h5 className="text-xs font-semibold text-[#059669]">
                      Positive Feedback (Likes)
                    </h5>
                    <span className="text-xs font-mono text-[#059669] tabular-nums">
                      {selectedReview.roberta_likes_label} · {selectedReview.roberta_likes_score.toFixed(3)}
                    </span>
                  </div>
                  <p className="text-sm text-[#0F172A] leading-relaxed">
                    {selectedReview.likes || "No positive commentary provided."}
                  </p>
                </div>

                {/* Frustrations */}
                <div className="bg-[#FEF2F2]/60 border border-[#FCA5A5] rounded-xl p-4">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <h5 className="text-xs font-semibold text-[#DC2626]">
                      Reported Frustrations (Dislikes)
                    </h5>
                    <span className="text-xs font-mono text-[#DC2626] tabular-nums">
                      {selectedReview.roberta_dislikes_label} · {selectedReview.roberta_dislikes_score.toFixed(3)}
                    </span>
                  </div>
                  <p className="text-sm text-[#0F172A] leading-relaxed">
                    {selectedReview.dislikes || "No constructive feedback provided."}
                  </p>
                </div>
              </div>
            </div>

            {/* Overall Rating Footer — plain number */}
            <div className="mt-6 border-t border-[#E2E8F0] pt-4 flex items-center justify-between">
              <span className="text-sm font-medium text-[#475569]">Overall Rating</span>
              <span className="text-lg font-bold text-[#2563EB] font-mono tabular-nums bg-[#EFF6FF] border border-[#BFDBFE] px-3.5 py-1 rounded-lg">
                {selectedReview.overall_rating}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
