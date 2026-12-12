import { useState, useRef, useEffect } from "react";
import { Download, ChevronDown, FileSpreadsheet, FileJson } from "lucide-react";

interface ExportDropdownProps {
  onExportCSV: () => void;
  onExportJSON: () => void;
}

export default function ExportDropdown({ onExportCSV, onExportJSON }: ExportDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative inline-block text-left" ref={containerRef} id="export-dropdown-wrapper">
      <button
        id="export-trigger-btn"
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5E1] text-[#0F172A] px-3.5 py-2 rounded-lg text-sm font-medium transition-colors duration-150 cursor-pointer select-none whitespace-nowrap shrink-0 shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]/30"
      >
        <Download className="w-4 h-4 text-[#3B82F6]" />
        <span>Export</span>
        <ChevronDown className={`w-3.5 h-3.5 text-[#64748B] transition-transform duration-150 ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div
          id="export-options-menu"
          className="absolute right-0 mt-2 w-68 bg-white border border-[#E2E8F0] rounded-xl shadow-lg z-40 p-1.5 focus:outline-none select-none animate-fade-in"
        >
          <button
            id="export-csv-opt"
            type="button"
            onClick={() => {
              onExportCSV();
              setIsOpen(false);
            }}
            className="w-full flex items-start gap-3 p-2.5 rounded-lg hover:bg-[#F8FAFC] text-left cursor-pointer group transition-colors"
          >
            <div className="p-2 bg-[#ECFDF5] rounded-lg shrink-0">
              <FileSpreadsheet className="w-4 h-4 text-[#10B981]" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-[#0F172A] group-hover:text-[#3B82F6] transition-colors">
                Export CSV
              </span>
              <span className="text-xs text-[#64748B] leading-snug mt-0.5">
                Tabular dataset with sentiment labels and cluster tags.
              </span>
            </div>
          </button>

          <button
            id="export-json-opt"
            type="button"
            onClick={() => {
              onExportJSON();
              setIsOpen(false);
            }}
            className="w-full flex items-start gap-3 p-2.5 rounded-lg hover:bg-[#F8FAFC] text-left cursor-pointer group transition-colors"
          >
            <div className="p-2 bg-[#EFF6FF] rounded-lg shrink-0">
              <FileJson className="w-4 h-4 text-[#3B82F6]" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-[#0F172A] group-hover:text-[#3B82F6] transition-colors">
                Export JSON
              </span>
              <span className="text-xs text-[#64748B] leading-snug mt-0.5">
                Structured output including TF-IDF and BERTopic themes.
              </span>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
