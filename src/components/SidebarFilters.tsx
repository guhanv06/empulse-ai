import { FiltersState } from "../types";
import { SlidersHorizontal, RefreshCw, X } from "lucide-react";

interface SidebarFiltersProps {
  filters: FiltersState;
  setFilters: (update: Partial<FiltersState>) => void;
  meta: {
    departments: string[];
    clusters: string[];
    places: string[];
    job_types: string[];
    date_range: { min: string; max: string };
  };
  onReset: () => void;
  activeCount: number;
  onClose?: () => void;
}

export default function SidebarFilters({
  filters,
  setFilters,
  meta,
  onReset,
  activeCount,
  onClose
}: SidebarFiltersProps) {
  
  const toggleMultiSelect = (key: "departments" | "clusters" | "jobTypes", value: string) => {
    const list = filters[key];
    if (list.includes(value)) {
      setFilters({ [key]: list.filter(v => v !== value) });
    } else {
      setFilters({ [key]: [...list, value] });
    }
  };

  return (
    <aside className="w-64 border-r border-[#E2E8F0] bg-[#FFFFFF] p-5 flex flex-col gap-5 overflow-y-auto h-full select-none shrink-0" id="empulse-sidebar">
      {/* Sidebar Header */}
      <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#3B82F6]" />
          <h2 className="text-xs font-bold font-display tracking-widest uppercase text-[#0F172A]">Filter Dashboard</h2>
        </div>
        <div className="flex items-center gap-1.5">
          {activeCount > 0 && (
            <span className="bg-[#3B82F6] text-white text-[10px] font-mono px-2 py-0.5 rounded-full font-bold">
              {activeCount}
            </span>
          )}
          {onClose && (
            <button
              onClick={onClose}
              className="p-1 hover:bg-slate-100 rounded-lg text-[#64748B] hover:text-[#0F172A] transition-all cursor-pointer"
              title="Close filter panel"
              type="button"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Sentiment Filter Toggle Chips */}
      <div className="flex flex-col gap-2">
        <label className="text-[11px] font-bold font-display uppercase tracking-wider text-[#475569]">By Sentiment</label>
        <div className="grid grid-cols-2 gap-1.5">
          {(["All", "Positive", "Neutral", "Negative"] as const).map((sent) => {
            const isActive = filters.sentiment === sent;
            return (
              <button
                key={sent}
                id={`chip-sent-${sent}`}
                onClick={() => setFilters({ sentiment: sent })}
                className={`py-2 px-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all duration-150 border text-center ${
                  isActive
                    ? "bg-[#3B82F6] text-white border-[#3B82F6] shadow-sm font-bold"
                    : "bg-[#F8FAFC] text-[#475569] border-[#E2E8F0] hover:border-[#CBD5E1] hover:text-[#0F172A]"
                }`}
              >
                {sent}
              </button>
            );
          })}
        </div>
      </div>

      {/* Departments Filter (Multi-select) */}
      <div className="flex flex-col gap-2">
        <label className="text-[11px] font-bold font-display uppercase tracking-wider text-[#475569]">By Department</label>
        <div className="max-h-40 overflow-y-auto border border-[#E2E8F0] rounded-xl bg-[#F8FAFC] p-1.5 flex flex-col gap-1 scrollbar-thin">
          {meta.departments.map((dept) => {
            const isSelected = filters.departments.includes(dept);
            return (
              <button
                key={dept}
                onClick={() => toggleMultiSelect("departments", dept)}
                className={`flex items-center justify-between text-left text-xs px-2.5 py-2 rounded-lg transition-all cursor-pointer ${
                  isSelected 
                    ? "bg-[#3B82F6]/10 text-[#2563EB] border border-[#3B82F6]/30 font-semibold" 
                    : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                }`}
              >
                <span className="truncate pr-1">{dept}</span>
                {isSelected && <span className="text-[10px] font-mono text-[#3B82F6] font-bold">✓</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Cluster Filter (Multi-select) */}
      <div className="flex flex-col gap-2">
        <label className="text-[11px] font-bold font-display uppercase tracking-wider text-[#475569]">By Cluster Theme</label>
        <div className="max-h-36 overflow-y-auto border border-[#E2E8F0] rounded-xl bg-[#F8FAFC] p-1.5 flex flex-col gap-1 scrollbar-thin">
          {meta.clusters.map((clust) => {
            const isSelected = filters.clusters.includes(clust);
            return (
              <button
                key={clust}
                onClick={() => toggleMultiSelect("clusters", clust)}
                className={`flex items-center justify-between text-left text-xs px-2.5 py-2 rounded-lg transition-all cursor-pointer ${
                  isSelected 
                    ? "bg-[#6366F1]/10 text-[#4F46E5] border border-[#6366F1]/30 font-semibold" 
                    : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                }`}
              >
                <span className="truncate pr-1">{clust}</span>
                {isSelected && <span className="text-[10px] font-mono text-[#4F46E5] font-bold">✓</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Reset Section */}
      <div className="mt-auto border-t border-[#F1F5F9] pt-4">
        <button
          onClick={onReset}
          className="w-full flex items-center justify-center gap-2 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] hover:text-[#0F172A] border border-[#E2E8F0] py-2.5 rounded-xl text-xs font-semibold font-display transition-all duration-200 cursor-pointer text-center uppercase tracking-wider"
        >
          <RefreshCw className="w-3.5 h-3.5 text-[#475569]" />
          RESET FILTERS
        </button>
      </div>
    </aside>
  );
}
