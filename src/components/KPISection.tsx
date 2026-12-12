import { Users, Star, TrendingUp, TrendingDown } from "lucide-react";

interface KPISectionProps {
  totalCount: number;
  unfilteredCount: number;
  avgRating: number;
  positivePercent: number;
  negativePercent: number;
  positiveCount: number;
  negativeCount: number;
}

export default function KPISection({
  totalCount,
  unfilteredCount,
  avgRating,
  positivePercent,
  negativePercent,
  positiveCount,
  negativeCount
}: KPISectionProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="overview-kpi-cards">
      {/* Total Reviews */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between shadow-xs hover:shadow-md transition-all duration-300">
        <div className="flex items-center justify-between border-b border-[#F1F5F9]/80 pb-3">
          <span className="text-[10px] font-bold font-display uppercase tracking-wider text-[#475569]">Total Reviews</span>
          <div className="p-1.5 bg-blue-50 rounded-lg text-blue-600">
            <Users className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-4">
          <div className="text-3xl font-bold font-display text-[#0F172A] tracking-tight">
            {totalCount}{" "}
            {totalCount !== unfilteredCount && (
              <span className="text-sm text-[#64748B] font-sans font-normal">/ {unfilteredCount}</span>
            )}
          </div>
          <p className="text-[11px] text-[#475569] mt-1 font-sans">
            Currently filtered data volume
          </p>
        </div>
      </div>

      {/* Avg Overall Rating */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between shadow-xs hover:shadow-md transition-all duration-300">
        <div className="flex items-center justify-between border-b border-[#F1F5F9]/80 pb-3">
          <span className="text-[10px] font-bold font-display uppercase tracking-wider text-[#475569]">Average Rating</span>
          <div className="p-1.5 bg-amber-50 rounded-lg text-amber-500">
            <Star className="w-4 h-4 fill-amber-500 text-[#F59E0B]" />
          </div>
        </div>
        <div className="mt-4">
          <div className="text-3xl font-bold font-display text-[#0F172A] tracking-tight">
            {avgRating.toFixed(2)} <span className="text-sm text-[#64748B] font-normal">/ 5.0</span>
          </div>
          <div className="flex gap-0.5 mt-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`w-3.5 h-3.5 ${
                  i < Math.round(avgRating) ? "text-[#F59E0B] fill-amber-400" : "text-[#E2E8F0] fill-[#F1F5F9]"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* % Positive Sentiment */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between shadow-xs hover:shadow-md transition-all duration-300">
        <div className="flex items-center justify-between border-b border-[#F1F5F9]/80 pb-3">
          <span className="text-[10px] font-bold font-display uppercase tracking-wider text-[#475569]">Positive Likes Ratio</span>
          <div className="p-1.5 bg-emerald-50 rounded-lg text-[#10B981]">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-4">
          <div className="text-3xl font-bold font-display text-[#10B981] tracking-tight">
            {positivePercent.toFixed(1)}%
          </div>
          <p className="text-[11px] text-[#475569] mt-1 font-sans">
            {positiveCount} reviews indicate constructive success
          </p>
        </div>
      </div>

      {/* % Negative Sentiment */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between shadow-xs hover:shadow-md transition-all duration-300">
        <div className="flex items-center justify-between border-b border-[#F1F5F9]/80 pb-3">
          <span className="text-[10px] font-bold font-display uppercase tracking-wider text-[#475569]">Negative Frustration Ratio</span>
          <div className="p-1.5 bg-rose-50 rounded-lg text-[#EF4444]">
            <TrendingDown className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-4">
          <div className="text-3xl font-bold font-display text-[#EF4444] tracking-tight">
            {negativePercent.toFixed(1)}%
          </div>
          <p className="text-[11px] text-[#475569] mt-1 font-sans">
            {negativeCount} reviews contain potential risk areas
          </p>
        </div>
      </div>
    </div>
  );
}
