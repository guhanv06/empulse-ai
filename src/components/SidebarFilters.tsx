import { FiltersState } from "../types";
import { SlidersHorizontal, RefreshCw, X, Check } from "lucide-react";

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
      setFilters({ [key]: list.filter((v) => v !== value) });
    } else {
      setFilters({ [key]: [...list, value] });
    }
  };

  return (
    <aside
      className="w-72 border-r border-[#E2E8F0] bg-white p-6 flex flex-col gap-6 overflow-y-auto h-full select-none shrink-0"
      id="empulse-sidebar"
    >
      {/* Sidebar Header */}
      <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#3B82F6]" />
          <h2 className="text-sm font-semibold font-display text-[#0F172A]">Filters</h2>
          {activeCount > 0 && (
            <span className="text-xs font-mono font-medium text-[#3B82F6] tabular-nums">
              ({activeCount})
            </span>
          )}
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-[#F1F5F9] rounded-lg text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
            title="Close filter panel"
            type="button"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Sentiment Filter Segmented Buttons */}
      <div className="flex flex-col gap-2.5">
        <label className="text-xs font-semibold text-[#475569]">Sentiment</label>
        <div className="grid grid-cols-2 gap-2">
          {(["All", "Positive", "Neutral", "Negative"] as const).map((sent) => {
            const isActive = filters.sentiment === sent;
            return (
              <button
                key={sent}
                type="button"
                id={`chip-sent-${sent}`}
                onClick={() => setFilters({ sentiment: sent })}
                className={`py-2 px-3 rounded-lg text-xs font-medium cursor-pointer transition-colors duration-150 border text-center whitespace-nowrap ${
                  isActive
                    ? "bg-[#3B82F6] text-white border-[#3B82F6] font-semibold"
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
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-[#475569]">Department</label>
          {filters.departments.length > 0 && (
            <span className="text-xs text-[#3B82F6] font-mono tabular-nums">
              {filters.departments.length} selected
            </span>
          )}
        </div>
        <div className="max-h-48 overflow-y-auto border border-[#E2E8F0] rounded-lg bg-[#F8FAFC] p-1.5 flex flex-col gap-0.5">
          {meta.departments.map((dept) => {
            const isSelected = filters.departments.includes(dept);
            return (
              <button
                key={dept}
                type="button"
                onClick={() => toggleMultiSelect("departments", dept)}
                className={`flex items-center justify-between text-left text-xs px-2.5 py-2 rounded-md transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-[#EFF6FF] text-[#2563EB] font-semibold"
                    : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                }`}
              >
                <span className="truncate pr-2">{dept}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-[#3B82F6] shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Cluster Filter (Multi-select) */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-[#475569]">Cluster Theme</label>
          {filters.clusters.length > 0 && (
            <span className="text-xs text-[#6366F1] font-mono tabular-nums">
              {filters.clusters.length} selected
            </span>
          )}
        </div>
        <div className="max-h-44 overflow-y-auto border border-[#E2E8F0] rounded-lg bg-[#F8FAFC] p-1.5 flex flex-col gap-0.5">
          {meta.clusters.map((clust) => {
            const isSelected = filters.clusters.includes(clust);
            return (
              <button
                key={clust}
                type="button"
                onClick={() => toggleMultiSelect("clusters", clust)}
                className={`flex items-center justify-between text-left text-xs px-2.5 py-2 rounded-md transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-[#EEF2FF] text-[#4F46E5] font-semibold"
                    : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                }`}
              >
                <span className="truncate pr-2">{clust}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-[#6366F1] shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Reset Section */}
      <div className="mt-auto border-t border-[#F1F5F9] pt-4">
        <button
          type="button"
          onClick={onReset}
          className="w-full flex items-center justify-center gap-2 bg-white hover:bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A] border border-[#E2E8F0] hover:border-[#CBD5E1] py-2.5 px-4 rounded-lg text-sm font-medium transition-colors duration-150 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Reset Filters
        </button>
      </div>
    </aside>
  );
}
