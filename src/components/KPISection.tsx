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
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" id="overview-kpi-cards">
      {/* Total Reviews */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between shadow-2xs">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium text-[#475569]">Total Reviews</span>
          <div className="p-2 bg-[#EFF6FF] rounded-lg text-[#3B82F6]">
            <Users className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-4">
          <div className="text-[30px] leading-none font-bold font-display text-[#0F172A] tracking-tight tabular-nums">
            {totalCount.toLocaleString()}
            {totalCount !== unfilteredCount && (
              <span className="text-sm text-[#64748B] font-sans font-normal ml-1.5">
                / {unfilteredCount.toLocaleString()}
              </span>
            )}
          </div>
          <p className="text-xs text-[#64748B] mt-2">
            {totalCount !== unfilteredCount ? "Filtered subset of total dataset" : "Total analyzed feedback records"}
          </p>
        </div>
      </div>

      {/* Avg Overall Rating */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between shadow-2xs">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium text-[#475569]">Average Rating</span>
          <div className="p-2 bg-[#FFFBEB] rounded-lg text-[#F59E0B]">
            <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
          </div>
        </div>
        <div className="mt-4">
          <div className="text-[30px] leading-none font-bold font-display text-[#0F172A] tracking-tight tabular-nums">
            {avgRating.toFixed(2)}
            <span className="text-sm text-[#64748B] font-sans font-normal ml-1">/ 5.0</span>
          </div>
          <div className="flex items-center gap-1 mt-2.5" aria-label={`Average rating ${avgRating.toFixed(2)} out of 5`}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`w-3.5 h-3.5 ${
                  i < Math.round(avgRating) ? "text-[#F59E0B] fill-[#F59E0B]" : "text-[#E2E8F0] fill-[#F1F5F9]"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Positive Likes Ratio */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between shadow-2xs">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium text-[#475569]">Positive Likes Ratio</span>
          <div className="p-2 bg-[#ECFDF5] rounded-lg text-[#10B981]">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-4">
          <div className="text-[30px] leading-none font-bold font-display text-[#10B981] tracking-tight tabular-nums">
            {positivePercent.toFixed(1)}%
          </div>
          <p className="text-xs text-[#64748B] mt-2 tabular-nums">
            {positiveCount.toLocaleString()} reviews with constructive praise
          </p>
        </div>
      </div>

      {/* Negative Frustration Ratio */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between shadow-2xs">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium text-[#475569]">Negative Frustration Ratio</span>
          <div className="p-2 bg-[#FEF2F2] rounded-lg text-[#EF4444]">
            <TrendingDown className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-4">
          <div className="text-[30px] leading-none font-bold font-display text-[#EF4444] tracking-tight tabular-nums">
            {negativePercent.toFixed(1)}%
          </div>
          <p className="text-xs text-[#64748B] mt-2 tabular-nums">
            {negativeCount.toLocaleString()} reviews flagging friction areas
          </p>
        </div>
      </div>
    </div>
  );
}
