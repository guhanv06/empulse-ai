import { useState, useMemo } from "react";
import { EmployeeReview } from "../types";
import { Search, ChevronLeft, ChevronRight, Eye, X, MapPin, Briefcase, Filter } from "lucide-react";
import ExportDropdown from "./ExportDropdown";

interface TabReviewsProps {
  filteredRows: EmployeeReview[];
  onExportCSV: () => void;
  onExportJSON: () => void;
}

export default function TabReviews({ filteredRows, onExportCSV, onExportJSON }: TabReviewsProps) {
  // Search state
  const [search, setSearch] = useState("");
  // Sort state (native contextual sorting on list tab!)
  const [sortBy, setSortBy] = useState<"date" | "rating" | "likes_score" | "dislikes_score">("date");
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 20;

  // Drawer modal details
  const [selectedReview, setSelectedReview] = useState<EmployeeReview | null>(null);

  // Apply Search filter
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

  // Apply Tabular Sort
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

  // Pagination bounds
  const totalPages = Math.ceil(sortedRows.length / rowsPerPage);
  
  const currentTableRows = useMemo(() => {
    // Reset page if bounds violated
    const page = Math.min(currentPage, Math.max(totalPages, 1));
    const start = (page - 1) * rowsPerPage;
    return sortedRows.slice(start, start + rowsPerPage);
  }, [sortedRows, currentPage, totalPages]);

  const handlePageChange = (direction: "prev" | "next") => {
    if (direction === "prev") {
      setCurrentPage((p) => Math.max(p - 1, 1));
    } else {
      setCurrentPage((p) => Math.min(p + 1, totalPages));
    }
  };

  // Colored labels helper
  const getLikesBadgeStyle = (label: string) => {
    if (label === "Positive") return "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]";
    if (label === "Negative") return "bg-[#FEF2F2] text-[#DC2626] border-[#FCA5A5]";
    return "bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]";
  };

  const getLikesBarFill = (label: string) => {
    if (label === "Positive") return "bg-[#10B981]";
    if (label === "Negative") return "bg-[#EF4444]";
    return "bg-[#94A3B8]";
  };

  return (
    <div className="flex flex-col gap-4 relative" id="tab-reviews-content">
      {/* Top Search, Sort, and Export bar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-xs" id="filters-search-bar">
        {/* Search input to let HR find feedback easily */}
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-[#64748B]" />
          <input
            type="text"
            placeholder="Search keywords, names, or locations in reviews..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1); // Reset page on filter
            }}
            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] text-sm text-[#0F172A] rounded-xl pl-10 pr-4 py-2.5 focus:border-[#3B82F6] focus:bg-white focus:outline-none placeholder-[#94A3B8]"
          />
        </div>

        {/* Content Actions: Sorter, Item Count, Export */}
        <div className="flex flex-col sm:flex-row items-center gap-3 justify-end w-full md:w-auto">
          {/* Sorter Selector */}
          <div className="flex items-center gap-2 bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-1.5 rounded-xl w-full sm:w-auto">
            <Filter className="w-3.5 h-3.5 text-[#475569]" />
            <span className="text-xs font-bold font-display text-[#475569] uppercase select-none whitespace-nowrap">Sort:</span>
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="bg-transparent border-none text-xs text-[#0F172A] font-semibold focus:outline-none cursor-pointer"
            >
              <option value="date">Latest entries</option>
              <option value="rating">Overall rating (highest)</option>
              <option value="likes_score">Likes power</option>
              <option value="dislikes_score">Dislikes power</option>
            </select>
          </div>

          <span className="text-xs font-semibold text-[#475569] whitespace-nowrap hidden sm:inline">
            Showing <span className="text-[#0F172A] font-bold">{sortedRows.length}</span> reviews
          </span>
          <ExportDropdown onExportCSV={onExportCSV} onExportJSON={onExportJSON} />
        </div>
      </div>

      {/* Main Table Card wrapper */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/75 border-b border-[#E2E8F0] text-[10px] font-bold text-[#475569] uppercase tracking-wider select-none">
                <th className="py-3 px-4 w-10 text-center">#</th>
                <th className="py-3 px-4">Employee Name</th>
                <th className="py-3 px-4">Geography</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Employment</th>
                <th className="py-3 px-4 text-center">Overall Rating</th>
                <th className="py-3 px-4">Likes Commentary (RoBERTa)</th>
                <th className="py-3 px-4">Dislikes Commentary (RoBERTa)</th>
                <th className="py-3 px-4">Cluster Theme</th>
                <th className="py-3 px-4 text-right">Date</th>
                <th className="py-3 px-4 text-center w-14">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {currentTableRows.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-24 text-center text-sm font-sans text-[#64748B]">
                    No employee reviews match your query. Try broadening your terms.
                  </td>
                </tr>
              ) : (
                currentTableRows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedReview(row)}
                    className="group hover:bg-slate-50/75 text-xs transition-colors cursor-pointer"
                    style={{ borderLeft: `3px solid ${row.roberta_likes_label === "Positive" ? "#10B981" : row.roberta_likes_label === "Negative" ? "#EF4444" : "#94A3B8"}` }}
                  >
                    <td className="py-3 px-4 text-center font-mono text-[#64748B] font-semibold">{row.id}</td>
                    <td className="py-3 px-4 font-sans font-bold text-[#0F172A] group-hover:text-[#3B82F6] transition-colors">{row.name}</td>
                    <td className="py-3 px-4 font-sans text-[#334155]">{row.place}</td>
                    <td className="py-3 px-4 font-sans text-[#475569]/95 font-medium">{row.department}</td>
                    <td className="py-3 px-4 font-sans text-[#475569]">{row.job_type}</td>
                    
                    {/* Overall Rating and mini badge */}
                    <td className="py-3 px-4 text-center">
                      <span className="text-[#0F172A] bg-slate-100 px-2 py-0.5 rounded-md font-mono font-bold text-[11px] border border-[#E2E8F0]">
                        {row.overall_rating}
                      </span>
                    </td>
                    
                    {/* RoBERTa Likes Badge + progress */}
                    <td className="py-3 px-4 max-w-xs">
                      <div className="flex flex-col gap-1.5">
                        <p className="text-[#334155]/95 font-sans italic truncate block max-w-[200px]" title={row.likes}>
                          {row.likes ? `"${row.likes}"` : "—"}
                        </p>
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-md border text-center font-display tracking-wide ${getLikesBadgeStyle(row.roberta_likes_label)}`}>
                            {row.roberta_likes_label}
                          </span>
                          <span className="text-[9px] font-mono font-semibold text-[#64748B]/80">Score: {row.roberta_likes_score.toFixed(2)}</span>
                        </div>
                      </div>
                    </td>

                    {/* RoBERTa Dislikes Badge + progress */}
                    <td className="py-3 px-4 max-w-xs">
                      <div className="flex flex-col gap-1.5">
                        <p className="text-[#334155]/95 font-sans italic truncate block max-w-[200px]" title={row.dislikes}>
                          {row.dislikes ? `"${row.dislikes}"` : "—"}
                        </p>
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-md border text-center font-display tracking-wide ${getLikesBadgeStyle(row.roberta_dislikes_label)}`}>
                            {row.roberta_dislikes_label}
                          </span>
                          <span className="text-[9px] font-mono font-semibold text-[#64748B]/80">Score: {row.roberta_dislikes_score.toFixed(2)}</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4 font-sans text-[#475569] font-medium text-[11px] truncate max-w-[120px]">{row.cluster}</td>
                    <td className="py-3 px-4 font-mono text-right text-[10px] text-[#64748B]">{row.date}</td>
                    
                    {/* Action Eye button */}
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedReview(row);
                        }}
                        className="text-[#64748B] hover:text-[#3B82F6] hover:scale-110 transform transition-all p-1 cursor-pointer"
                        title="View Full details"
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

        {/* Bottom Pagination controls */}
        {totalPages > 1 && (
          <div className="bg-slate-50/50 border-t border-[#E2E8F0] px-4 py-3 flex items-center justify-between select-none">
            <span className="text-xs text-[#475569] font-medium">
              Showing <span className="text-[#0F172A] font-bold">{(currentPage - 1) * rowsPerPage + 1}</span> to{" "}
              <span className="text-[#0F172A] font-bold">{Math.min(sortedRows.length, currentPage * rowsPerPage)}</span> of{" "}
              <span className="text-[#0F172A] font-bold">{sortedRows.length}</span> entries
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => handlePageChange("prev")}
                disabled={currentPage === 1}
                className={`flex items-center p-2 rounded-xl border border-[#E2E8F0] transition-colors cursor-pointer ${
                  currentPage === 1 
                    ? "text-[#94A3B8] bg-slate-50 cursor-not-allowed" 
                    : "text-[#0F172A] bg-white hover:bg-slate-100"
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center text-xs text-[#0F172A] font-semibold px-2.5">
                Page {currentPage} of {totalPages}
              </div>
              <button
                onClick={() => handlePageChange("next")}
                disabled={currentPage === totalPages}
                className={`flex items-center p-2 rounded-xl border border-[#E2E8F0] transition-colors cursor-pointer ${
                  currentPage === totalPages 
                    ? "text-[#94A3B8] bg-slate-50 cursor-not-allowed" 
                    : "text-[#0F172A] bg-white hover:bg-slate-100"
                }`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* DETAILED SIDE SLIDE DRAWER COMPONENT */}
      {selectedReview && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex justify-end select-none">
          {/* Backdrop Clicker */}
          <div className="absolute inset-0" onClick={() => setSelectedReview(null)}></div>
          
          {/* Slider content card */}
          <div className="w-full max-w-lg bg-white border-l border-[#E2E8F0] h-full shadow-2xl relative z-10 flex flex-col justify-between overflow-y-auto p-6 animate-slide-left">
            {/* Header section with details */}
            <div>
              <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-4 mb-5">
                <div className="flex flex-col text-left animate-pulse">
                  <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider font-mono">Employee Log Matrix — #{selectedReview.id}</span>
                  <p className="text-xl font-bold text-[#0F172A] font-display mt-0.5">{selectedReview.name}</p>
                </div>
                <button
                  onClick={() => setSelectedReview(null)}
                  className="rounded-xl p-2 bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#EF4444] text-[#475569] hover:text-[#EF4444] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Meta Tags metrics */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="flex items-center gap-2.5 bg-[#F8FAFC] border border-[#E2E8F0] p-3 rounded-2xl text-left">
                  <Briefcase className="w-4 h-4 text-[#3B82F6]" />
                  <div className="flex flex-col leading-tight">
                    <span className="text-[9px] font-bold text-[#64748B] uppercase">Department / Role</span>
                    <span className="text-[12px] text-[#0F172A] font-bold">{selectedReview.department} • {selectedReview.job_type}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 bg-[#F8FAFC] border border-[#E2E8F0] p-3 rounded-2xl text-left">
                  <MapPin className="w-4 h-4 text-[#10B981]" />
                  <div className="flex flex-col leading-tight">
                    <span className="text-[9px] font-bold text-[#64748B] uppercase">Office Place / Date</span>
                    <span className="text-[12px] text-[#0F172A] font-bold">{selectedReview.place} • {selectedReview.date}</span>
                  </div>
                </div>
              </div>

              {/* Feedback Text Blocks */}
              <div className="flex flex-col gap-4">
                {/* What they liked */}
                <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-2xl p-4 flex flex-col gap-2 relative shadow-xs">
                  <div className="absolute right-3.5 top-3 bg-[#10B981]/15 rounded-full px-2.5 py-0.5 text-[9px] font-mono text-[#059669] font-bold">
                    Likes Confidence: {selectedReview.roberta_likes_score.toFixed(3)}
                  </div>
                  <h5 className="text-[10px] font-bold text-[#059669] uppercase tracking-wider text-left font-display">▲ Employee Appreciated Aspects:</h5>
                  <p className="text-xs text-[#0F172A] leading-relaxed text-left font-sans italic pt-4 mt-2">
                    "{selectedReview.likes || "No feedback text inputs."}"
                  </p>
                </div>

                {/* What they disliked */}
                <div className="bg-[#FEF2F2] border border-[#FCA5A5] rounded-2xl p-4 flex flex-col gap-2 relative shadow-xs">
                  <div className="absolute right-3.5 top-3 bg-[#EF4444]/15 rounded-full px-2.5 py-0.5 text-[9px] font-mono text-[#DC2626] font-bold">
                    Dislikes Confidence: {selectedReview.roberta_dislikes_score.toFixed(3)}
                  </div>
                  <h5 className="text-[10px] font-bold text-[#DC2626] uppercase tracking-wider text-left font-display">▼ Employee Frustrations:</h5>
                  <p className="text-xs text-[#0F172A] leading-relaxed text-left font-sans italic pt-4 mt-2">
                    "{selectedReview.dislikes || "No complaint text inputs."}"
                  </p>
                </div>
              </div>
            </div>
            
            {/* Overall Rating Footer */}
            <div className="mt-6 border-t border-[#F1F5F9] pt-4 flex items-center justify-between">
              <span className="text-xs font-bold text-[#475569]">OVERALL DECLARED RATING:</span>
              <div className="flex items-center gap-1.5 bg-[#EFF6FF] border border-[#BFDBFE] px-4 py-1.5 rounded-xl">
                <span className="text-sm font-bold text-[#2563EB] font-mono">{selectedReview.overall_rating}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
