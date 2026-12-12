import React, { useState, useEffect } from "react";
import { SlidersHorizontal, AlertCircle, CheckCircle, X, ChevronRight, HelpCircle } from "lucide-react";

interface FieldDefinition {
  label: string;
  key: string;
  required: boolean;
  desc: string;
}

const STANDARD_FIELDS: { required: FieldDefinition[]; metadata: FieldDefinition[]; submetrics: FieldDefinition[] } = {
  required: [
    { label: "Employee Name", key: "name", required: true, desc: "Primary identifier for the employee" },
    { label: "Overall Rating", key: "overall_rating", required: true, desc: "Self-reported satisfaction score (numeric 1–5)" },
    { label: "Positive Feedback (Likes)", key: "likes", required: true, desc: "Comments about pros, likes, or positive aspects" },
    { label: "Negative Feedback (Dislikes)", key: "dislikes", required: true, desc: "Comments about cons, dislikes, or frustrations" }
  ],
  metadata: [
    { label: "Department", key: "department", required: false, desc: "Team, department, or business unit" },
    { label: "Office Location", key: "place", required: false, desc: "City, office, or site location" },
    { label: "Employment Type", key: "job_type", required: false, desc: "Schedule type (e.g., Full-Time, Remote, Contract)" },
    { label: "Review Date", key: "date", required: false, desc: "Date of submission (YYYY-MM-DD)" }
  ],
  submetrics: [
    { label: "Work-Life Balance", key: "work_life_balance", required: false, desc: "Sub-score for work-life balance (1–5)" },
    { label: "Compensation & Benefits", key: "compensation", required: false, desc: "Sub-score for salary and benefits (1–5)" },
    { label: "Management Rating", key: "management", required: false, desc: "Sub-score for direct leadership (1–5)" },
    { label: "Growth Opportunities", key: "growth_opportunities", required: false, desc: "Sub-score for career progression (1–5)" },
    { label: "Workforce Diversity", key: "workforce_diversity", required: false, desc: "Sub-score for DEI efforts (1–5)" },
    { label: "Work Satisfaction", key: "work_satisfaction", required: false, desc: "Sub-score for day-to-day work (1–5)" }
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

  useEffect(() => {
    if (isOpen) {
      const merged: Record<string, string> = {};
      const allFields = [
        ...STANDARD_FIELDS.required,
        ...STANDARD_FIELDS.metadata,
        ...STANDARD_FIELDS.submetrics
      ];
      allFields.forEach((f) => {
        merged[f.key] = initialMapping[f.key] || "";
      });
      setMapping(merged);
    }
  }, [isOpen, initialMapping]);

  if (!isOpen) return null;

  const mappedList = Object.values(mapping).filter(Boolean);
  const duplicates = mappedList.filter((item, index) => mappedList.indexOf(item) !== index);
  const hasDuplicates = duplicates.length > 0;

  const missingRequired = STANDARD_FIELDS.required
    .filter((f) => !mapping[f.key])
    .map((f) => f.label);

  const isFormValid = missingRequired.length === 0 && !hasDuplicates;

  const handleFieldChange = (key: string, value: string) => {
    setMapping((prev) => ({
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
    <div
      className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto animate-fade-in"
      id="column-mapping-modal"
    >
      <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-2xl w-full shadow-2xl flex flex-col my-8 overflow-hidden max-h-[90vh]">
        {/* Modal Header */}
        <div className="border-b border-[#E2E8F0] px-6 py-5 flex items-center justify-between bg-[#F8FAFC]">
          <div className="flex items-center gap-3 text-left">
            <div className="p-2 bg-[#EFF6FF] border border-[#BFDBFE] rounded-lg text-[#3B82F6]">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold font-display text-[#0F172A]">
                Configure Column Mapping
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                Source file: <span className="font-mono text-[#0F172A]">{fileName}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0]/50 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6 text-left">
          {/* Status Banner */}
          {missingRequired.length > 0 ? (
            <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-4 flex gap-3">
              <AlertCircle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
              <div className="text-xs text-[#92400E] space-y-0.5">
                <span className="font-semibold block">Manual mapping required</span>
                <p>
                  Please assign the remaining required columns:{" "}
                  <span className="font-semibold">{missingRequired.join(", ")}</span>.
                </p>
              </div>
            </div>
          ) : hasDuplicates ? (
            <div className="bg-[#FEF2F2] border border-[#FCA5A5] rounded-xl p-4 flex gap-3">
              <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
              <div className="text-xs text-[#991B1B] space-y-0.5">
                <span className="font-semibold block">Duplicate column assignment</span>
                <p>
                  Each CSV header can only be mapped to a single field to prevent parsing conflicts.
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-4 flex gap-3">
              <CheckCircle className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
              <div className="text-xs text-[#065F46] space-y-0.5">
                <span className="font-semibold block">All required columns matched</span>
                <p>Review the automatic mappings below or adjust optional fields before continuing.</p>
              </div>
            </div>
          )}

          {/* Core Required Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold font-display text-[#0F172A]">Required Fields</h4>
              <span className="text-xs text-[#64748B]">All 4 fields required</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {STANDARD_FIELDS.required.map((field) => {
                const currentVal = mapping[field.key] || "";
                const isConflict = currentVal !== "" && duplicates.includes(currentVal);
                return (
                  <div key={field.key} className="bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 rounded-xl">
                    <label className="text-xs font-semibold text-[#0F172A] flex items-center gap-1">
                      {field.label} <span className="text-[#EF4444]">*</span>
                    </label>
                    <p className="text-[11px] text-[#64748B] mt-0.5">{field.desc}</p>

                    <select
                      value={currentVal}
                      onChange={(e) => handleFieldChange(field.key, e.target.value)}
                      className={`mt-2.5 w-full py-2 px-3 border rounded-lg text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 transition-colors cursor-pointer ${
                        !currentVal
                          ? "border-[#F59E0B] text-[#92400E]"
                          : isConflict
                            ? "border-[#EF4444] text-[#DC2626]"
                            : "border-[#E2E8F0] text-[#0F172A]"
                      }`}
                    >
                      <option value="">Select CSV header...</option>
                      {headers.map((h) => (
                        <option key={h} value={h}>
                          {h}
                          {initialMapping[field.key] === h ? " (Auto-matched)" : ""}
                        </option>
                      ))}
                    </select>

                    <div className="mt-1.5 flex justify-end">
                      {!currentVal ? (
                        <span className="text-[11px] font-medium text-[#D97706]">Selection needed</span>
                      ) : isConflict ? (
                        <span className="text-[11px] font-medium text-[#DC2626]">Duplicate header</span>
                      ) : (
                        <span className="text-[11px] font-medium text-[#059669]">Mapped</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Optional Metadata Section */}
          <div className="space-y-3 pt-2 border-t border-[#F1F5F9]">
            <h4 className="text-sm font-semibold font-display text-[#0F172A]">
              Metadata Fields <span className="text-xs font-normal text-[#64748B]">(Optional)</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {STANDARD_FIELDS.metadata.map((field) => {
                const currentVal = mapping[field.key] || "";
                const isConflict = currentVal !== "" && duplicates.includes(currentVal);
                return (
                  <div key={field.key} className="bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 rounded-xl">
                    <label className="text-xs font-semibold text-[#0F172A] block">{field.label}</label>
                    <p className="text-[11px] text-[#64748B] mt-0.5">{field.desc}</p>

                    <select
                      value={currentVal}
                      onChange={(e) => handleFieldChange(field.key, e.target.value)}
                      className={`mt-2.5 w-full py-2 px-3 border rounded-lg text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 transition-colors cursor-pointer ${
                        isConflict ? "border-[#EF4444] text-[#DC2626]" : "border-[#E2E8F0] text-[#0F172A]"
                      }`}
                    >
                      <option value="">Skip (use default)</option>
                      {headers.map((h) => (
                        <option key={h} value={h}>
                          {h}
                          {initialMapping[field.key] === h ? " (Auto-matched)" : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Optional Sub-Metric Scores Accordion */}
          <div className="border-t border-[#F1F5F9] pt-4">
            <button
              type="button"
              onClick={() => setShowSubmetrics(!showSubmetrics)}
              className="flex items-center justify-between w-full hover:bg-[#F8FAFC] px-3 py-2.5 rounded-lg transition-colors cursor-pointer text-sm font-semibold font-display text-[#0F172A]"
            >
              <span>
                Sub-Metric Rating Columns{" "}
                <span className="text-xs font-normal font-sans text-[#64748B]">(Optional · 1–5 scale)</span>
              </span>
              <ChevronRight
                className={`w-4 h-4 text-[#64748B] transition-transform duration-150 ${showSubmetrics ? "rotate-90" : ""}`}
              />
            </button>

            {showSubmetrics && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3 animate-fade-in">
                {STANDARD_FIELDS.submetrics.map((field) => {
                  const currentVal = mapping[field.key] || "";
                  const isConflict = currentVal !== "" && duplicates.includes(currentVal);
                  return (
                    <div key={field.key} className="bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 rounded-xl">
                      <label className="text-xs font-semibold text-[#0F172A] block">{field.label}</label>
                      <p className="text-[11px] text-[#64748B] mt-0.5">{field.desc}</p>

                      <select
                        value={currentVal}
                        onChange={(e) => handleFieldChange(field.key, e.target.value)}
                        className={`mt-2.5 w-full py-2 px-3 border rounded-lg text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 transition-colors cursor-pointer ${
                          isConflict ? "border-[#EF4444] text-[#DC2626]" : "border-[#E2E8F0] text-[#0F172A]"
                        }`}
                      >
                        <option value="">Skip (default to 3.0)</option>
                        {headers.map((h) => (
                          <option key={h} value={h}>
                            {h}
                            {initialMapping[field.key] === h ? " (Auto-matched)" : ""}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </form>

        {/* Modal Footer */}
        <div className="border-t border-[#E2E8F0] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#F8FAFC]">
          <p className="text-xs text-[#64748B] flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-[#3B82F6] shrink-0" />
            Unmapped optional fields use neutral defaults.
          </p>
          <div className="flex items-center gap-2.5 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5E1] text-[#475569] font-medium text-sm px-4 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!isFormValid}
              onClick={() => onConfirm(mapping)}
              className={`font-medium text-sm px-4 py-2 rounded-lg transition-colors whitespace-nowrap ${
                isFormValid
                  ? "bg-[#3B82F6] hover:bg-[#2563EB] text-white cursor-pointer shadow-2xs"
                  : "bg-[#E2E8F0] text-[#94A3B8] cursor-not-allowed"
              }`}
            >
              Confirm & Analyze
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
