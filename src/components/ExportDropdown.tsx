import { useState, useRef, useEffect } from "react";
import { Download, ChevronDown, FileSpreadsheet, FileJson } from "lucide-react";

interface ExportDropdownProps {
  onExportCSV: () => void;
  onExportJSON: () => void;
}

export default function ExportDropdown({ onExportCSV, onExportJSON }: ExportDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close when clicked outside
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
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-[#0C1A2E] hover:bg-[#1E90FF]/20 border border-[#132340] hover:border-[#1E90FF] text-white hover:text-white px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all duration-200 cursor-pointer select-none tracking-wider uppercase"
      >
        <Download className="w-4 h-4 text-[#1E90FF]" />
        <span>Download Export</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div id="export-options-menu" className="absolute right-0 mt-2 w-64 bg-[#070F1C] border border-[#132340] rounded-2xl shadow-2xl z-40 p-1.5 focus:outline-none select-none">
          <button
            id="export-csv-opt"
            onClick={() => {
              onExportCSV();
              setIsOpen(false);
            }}
            className="w-full flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#1E90FF]/10 text-left cursor-pointer group transition-colors"
          >
            <div className="p-1.5 bg-[#00E5A0]/10 border border-[#00E5A0]/20 rounded-lg group-hover:border-[#00E5A0]/60 transition-colors shrink-0">
              <FileSpreadsheet className="w-4 h-4 text-[#00E5A0]" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-white group-hover:text-[#1E90FF] transition-colors leading-normal">
                Export Raw CSV Data
              </span>
              <span className="text-[10px] text-[#6B8CAE]">
                Flat table format with RoBERTa sentiments and cluster keywords.
              </span>
            </div>
          </button>

          <button
            id="export-json-opt"
            onClick={() => {
              onExportJSON();
              setIsOpen(false);
            }}
            className="w-full flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#1E90FF]/10 text-left cursor-pointer group transition-colors"
          >
            <div className="p-1.5 bg-[#4FACFE]/10 border border-[#4FACFE]/20 rounded-lg group-hover:border-[#4FACFE]/60 transition-colors shrink-0">
              <FileJson className="w-4 h-4 text-[#4FACFE]" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-white group-hover:text-[#1E90FF] transition-colors leading-normal">
                Export Full JSON Nest
              </span>
              <span className="text-[10px] text-[#6B8CAE]">
                Hierarchical formats including BERTopic themes mapping.
              </span>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
