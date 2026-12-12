import React, { useState, useEffect } from "react";
import { SlidersHorizontal, AlertCircle, CheckCircle, Info, X, ChevronRight, HelpCircle } from "lucide-react";

interface FieldDefinition {
  label: string;
  key: string;
  required: boolean;
  desc: string;
}

const STANDARD_FIELDS: { required: FieldDefinition[]; metadata: FieldDefinition[]; submetrics: FieldDefinition[] } = {
  required: [
    { label: "Employee Name", key: "name", required: true, desc: "Primary identifier for the employee" },
    { label: "Overall Rating", key: "overall_rating", required: true, desc: "Self-reported satisfaction score (numeric 1-5)" },
    { label: "Positive Feedback (Likes)", key: "likes", required: true, desc: "Comments about pros, likes, or positive aspects" },
    { label: "Negative Feedback (Dislikes)", key: "dislikes", required: true, desc: "Comments about cons, dislikes, or frustrations" }
  ],
  metadata: [
    { label: "Department", key: "department", required: false, desc: "Team, department or business unit" },
    { label: "Office Location", key: "place", required: false, desc: "City, office, or physical site location" },
    { label: "Employment Type", key: "job_type", required: false, desc: "Job schedule (e.g., Full-Time, Remote, Contract)" },
    { label: "Reviewed Date", key: "date", required: false, desc: "Date of review entry (YYYY-MM-DD)" }
  ],
  submetrics: [
    { label: "Work-Life Balance", key: "work_life_balance", required: false, desc: "Sub-score for work-life balance (numeric 1-5)" },
    { label: "Compensation & Benefits", key: "compensation", required: false, desc: "Sub-score for salary and benefits (numeric 1-5)" },
    { label: "Management Rating", key: "management", required: false, desc: "Sub-score for direct leadership (numeric 1-5)" },
    { label: "Growth Opportunities", key: "growth_opportunities", required: false, desc: "Sub-score for career progression (numeric 1-5)" },
    { label: "Workforce Diversity", key: "workforce_diversity", required: false, desc: "Sub-score for DEI efforts (numeric 1-5)" },
    { label: "Work Satisfaction", key: "work_satisfaction", required: false, desc: "Sub-score for direct day-to-day work (numeric 1-5)" }
  ]
};

interface ColumnMapperModalProps {
  isOpen: boolean;
  onClose: () => void;
  fileName: string;
  headers: string[];
  initialMapping: Record<string, string>;
  onConfirm: (mapping: Record<string, string>) => void;
}

export default function ColumnMapperModal({
  isOpen,
  onClose,
  fileName,
  headers,
  initialMapping,
  onConfirm
}: ColumnMapperModalProps) {
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [showSubmetrics, setShowSubmetrics] = useState(false);

  // Initialize mapping when modal opens or initialMapping props change
  useEffect(() => {
    if (isOpen) {
      const merged: Record<string, string> = {};
      // Fill standard fields from initialMapping
      const allFields = [
        ...STANDARD_FIELDS.required,
        ...STANDARD_FIELDS.metadata,
        ...STANDARD_FIELDS.submetrics
      ];
      allFields.forEach(f => {
        merged[f.key] = initialMapping[f.key] || "";
      });
      setMapping(merged);
    }
  }, [isOpen, initialMapping]);

  if (!isOpen) return null;

  // Track double mapping validation
  // Get all mapped headers (excluding empty)
  const mappedList = Object.values(mapping).filter(Boolean);
  const duplicates = mappedList.filter((item, index) => mappedList.indexOf(item) !== index);
  const hasDuplicates = duplicates.length > 0;

  // Check which mandatory fields are missing
  const missingRequired = STANDARD_FIELDS.required
    .filter(f => !mapping[f.key])
    .map(f => f.label);

  const isFormValid = missingRequired.length === 0 && !hasDuplicates;

  const handleFieldChange = (key: string, value: string) => {
    setMapping(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isFormValid) {
      onConfirm(mapping);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto animate-fade-in" id="column-mapping-modal">
      <div className="bg-white border border-[#E2E8F0] rounded-3xl max-w-2xl w-full shadow-2xl flex flex-col my-8 overflow-hidden max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="border-b border-[#E2E8F0] px-6 py-5 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2 text-left">
            <div className="p-2 bg-blue-50 border border-blue-100 rounded-xl text-blue-600">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold font-display tracking-wider uppercase text-[#0F172A]">Configure Column Mapping</h3>
              <p className="text-[11px] text-[#475569] mt-0.5">
                Mapping file: <span className="font-mono text-blue-600 bg-blue-50/50 px-1.5 py-0.5 rounded border border-blue-100/50 text-[10px]">{fileName}</span>
              </p>
            </div>
          </div>
          <button 
            type="button" 
            onClick={onClose} 
            className="p-1.5 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-400 hover:text-slate-600 transition-all cursor-pointer bg-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5 text-left">
          
          {/* Mapping status alert */}
          {missingRequired.length > 0 ? (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-800 space-y-1">
                <span className="font-bold font-display uppercase tracking-wider text-[10px] text-amber-700 block">Auto-Detection Incomplete</span>
                <p>
                  We couldn't completely auto-match all core columns. Please map the remaining required fields manually: 
                  <span className="font-semibold text-amber-900 ml-1 italic">{missingRequired.join(", ")}</span>.
                </p>
              </div>
            </div>
          ) : hasDuplicates ? (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex gap-3">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="text-xs text-rose-800 space-y-1">
                <span className="font-bold font-display uppercase tracking-wider text-[10px] text-rose-700 block">Column Conflict Warning</span>
                <p>
                  The same CSV header is mapped to multiple fields. Each header column must map to at most one standard field to prevent duplicate parsing conflicts.
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 flex gap-3">
              <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="text-xs text-emerald-800 space-y-1">
                <span className="font-bold font-display uppercase tracking-wider text-[10px] text-emerald-700 block">High Accuracy Auto-Match Success</span>
                <p>
                  All required columns were successfully match-resolved. You can verify and adjust the optional fields or proceed.
                </p>
              </div>
            </div>
          )}

          {/* Core Required Section */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-display flex items-center justify-between">
              <span>Required Core Fields</span>
              <span className="text-[10px] text-rose-500 font-normal">All 4 must be mapped</span>
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {STANDARD_FIELDS.required.map((field) => {
                const currentVal = mapping[field.key] || "";
                const isConflict = currentVal !== "" && duplicates.includes(currentVal);
                return (
                  <div key={field.key} className="bg-slate-50 border border-slate-200/60 p-3.5 rounded-2xl">
                    <div className="flex items-start justify-between">
                      <div className="flex flex-col">
                        <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5 font-display">
                          {field.label} <span className="text-rose-500">*</span>
                        </label>
                        <span className="text-[10px] text-[#64748B] tracking-tight leading-normal mt-0.5 mt-0.5" title={field.desc}>
                          {field.desc}
                        </span>
                      </div>
                    </div>
                    
                    <div className="mt-2.5">
                      <select
                        value={currentVal}
                        onChange={(e) => handleFieldChange(field.key, e.target.value)}
                        className={`w-full py-2 px-3 border rounded-xl text-xs bg-white font-sans focus:outline-none focus:ring-1 focus:ring-blue-500 hover:border-slate-300 transition-colors cursor-pointer ${
                          !currentVal 
                            ? "border-amber-300 ring-2 ring-amber-500/5 text-amber-800" 
                            : isConflict 
                              ? "border-rose-400 focus:ring-rose-500 text-rose-700 bg-rose-50/10" 
                              : "border-slate-200 text-[#0F172A]"
                        }`}
                      >
                        <option value="">-- Dropdown: Pick CSV Header --</option>
                        {headers.map((h) => (
                          <option key={h} value={h}>
                            {h} {initialMapping[field.key] === h ? " (Auto-matched)" : ""}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="mt-1.5 flex justify-end">
                      {!currentVal ? (
                        <span className="text-[9px] font-bold uppercase tracking-wider font-display text-amber-600">Please choose header</span>
                      ) : isConflict ? (
                        <span className="text-[9px] font-bold uppercase tracking-wider font-display text-rose-600">Duplicate assignment</span>
                      ) : (
                        <span className="text-[9px] font-bold uppercase tracking-wider font-display text-emerald-600">Perfect map</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Optional Metadata Section */}
          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-display">
              File Metadata & Classification Fields
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {STANDARD_FIELDS.metadata.map((field) => {
                const currentVal = mapping[field.key] || "";
                const isConflict = currentVal !== "" && duplicates.includes(currentVal);
                return (
                  <div key={field.key} className="bg-slate-50 border border-slate-100 p-3.5 rounded-2xl">
                    <div className="flex flex-col">
                      <label className="text-xs font-bold text-slate-900 font-display">
                        {field.label} <span className="text-slate-400 text-[10px] font-normal font-sans">(Optional)</span>
                      </label>
                      <span className="text-[10px] text-[#64748B] leading-none mt-0.5" title={field.desc}>
                        {field.desc}
                      </span>
                    </div>
                    
                    <div className="mt-2.5">
                      <select
                        value={currentVal}
                        onChange={(e) => handleFieldChange(field.key, e.target.value)}
                        className={`w-full py-2 px-3 border rounded-xl text-xs bg-white font-sans focus:outline-none focus:ring-1 focus:ring-blue-500 hover:border-slate-300 transition-colors cursor-pointer ${
                          isConflict 
                            ? "border-rose-400 focus:ring-rose-500 text-rose-700 bg-rose-50/10" 
                            : "border-slate-200 text-[#0F172A]"
                        }`}
                      >
                        <option value="">-- [Skip / Use Default Value] --</option>
                        {headers.map((h) => (
                          <option key={h} value={h}>
                            {h} {initialMapping[field.key] === h ? " (Auto-matched)" : ""}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Accordion/Toggle for Optional Submetrics ratings */}
          <div className="border-t border-[#E2E8F0] pt-4">
            <button
              type="button"
              onClick={() => setShowSubmetrics(!showSubmetrics)}
              className="flex items-center justify-between w-full hover:bg-slate-50 p-2.5 rounded-xl transition-colors cursor-pointer text-xs font-bold text-[#475569] font-display"
            >
              <div className="flex items-center gap-1.5">
                <Info className="w-4 h-4 text-blue-500 shrink-0" />
                <span>Optional Sub-Metric Scores Mapping</span>
                <span className="font-mono text-[9px] bg-[#E2E8F0] px-2 py-0.5 rounded text-[#475569]">
                  1-5 Star Ratings
                </span>
              </div>
              <ChevronRight className={`w-4 h-4 text-[#475569] transition-transform duration-200 ${showSubmetrics ? "rotate-90" : ""}`} />
            </button>

            {showSubmetrics && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3 animate-fade-in">
                {STANDARD_FIELDS.submetrics.map((field) => {
                  const currentVal = mapping[field.key] || "";
                  const isConflict = currentVal !== "" && duplicates.includes(currentVal);
                  return (
                    <div key={field.key} className="bg-slate-50 border border-slate-100 p-3.5 rounded-2xl">
                      <div className="flex flex-col">
                        <label className="text-xs font-bold text-slate-900 font-display">
                          {field.label}
                        </label>
                        <span className="text-[10px] text-[#64748B] leading-none mt-0.5" title={field.desc}>
                          {field.desc}
                        </span>
                      </div>
                      
                      <div className="mt-2.5">
                        <select
                          value={currentVal}
                          onChange={(e) => handleFieldChange(field.key, e.target.value)}
                          className={`w-full py-2 px-3 border rounded-xl text-xs bg-white font-sans focus:outline-none focus:ring-1 focus:ring-blue-500 hover:border-slate-300 transition-colors cursor-pointer ${
                            isConflict 
                              ? "border-rose-400 focus:ring-rose-500 text-rose-700 bg-rose-50/10" 
                              : "border-slate-200 text-[#0F172A]"
                          }`}
                        >
                          <option value="">-- [Skip / Default to 3.0 Stars] --</option>
                          {headers.map((h) => (
                            <option key={h} value={h}>
                              {h} {initialMapping[field.key] === h ? " (Auto-matched)" : ""}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </form>

        {/* Modal Footer */}
        <div className="border-t border-[#E2E8F0] px-6 py-4 flex items-center justify-between bg-slate-50">
          <p className="text-[10px] text-[#64748B] flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5 text-[#3b82f6]" />
            Unmapped fields fall back to simulated defaults.
          </p>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-[#475569] font-bold font-display text-xs px-4.5 py-2 rounded-xl transition-colors cursor-pointer uppercase tracking-wider"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!isFormValid}
              onClick={() => onConfirm(mapping)}
              className={`font-bold font-display text-xs px-5 py-2.5 rounded-xl shadow-xs uppercase tracking-wider transition-all cursor-pointer ${
                isFormValid
                  ? "bg-blue-600 hover:bg-blue-700 text-white"
                  : "bg-slate-200 text-slate-400 cursor-not-allowed"
              }`}
            >
              Confirm & Analyze Dataset
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
