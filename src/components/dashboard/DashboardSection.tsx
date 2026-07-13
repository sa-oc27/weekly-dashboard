import { useMemo } from "react";
import { useStore } from "../../store/useStore";
import { weekBlocks } from "../../lib/stats";
import { ProductivityBarChart, CategoryPieChart, MoodTrendChart, CategoryLegend } from "./Charts";
import Heatmap from "./Heatmap";
import { BarChart3, PieChart, TrendingUp, Grid3x3 } from "lucide-react";

export default function DashboardSection({ weekDates }: { weekDates: string[] }) {
  const blocks = useStore((s) => s.blocks);
  const categories = useStore((s) => s.categories);
  const wb = useMemo(() => weekBlocks(blocks, weekDates), [blocks, weekDates]);

  return (
    <section className="space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-hull-600 bg-hull-800/60 p-5">
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 size={16} className="text-brass-400" />
            <h3 className="font-display text-sm font-semibold text-fog-100">Daily productivity</h3>
          </div>
          <ProductivityBarChart blocks={wb} weekDates={weekDates} />
        </div>
        <div className="rounded-2xl border border-hull-600 bg-hull-800/60 p-5">
          <div className="flex items-center gap-2 mb-1">
            <PieChart size={16} className="text-teal-400" />
            <h3 className="font-display text-sm font-semibold text-fog-100">Category distribution</h3>
          </div>
          <CategoryPieChart blocks={wb} categories={categories} />
          <CategoryLegend blocks={wb} categories={categories} />
        </div>
        <div className="rounded-2xl border border-hull-600 bg-hull-800/60 p-5">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp size={16} className="text-foam-500" />
            <h3 className="font-display text-sm font-semibold text-fog-100">Mood trend</h3>
          </div>
          <MoodTrendChart blocks={wb} weekDates={weekDates} />
        </div>
        <div className="rounded-2xl border border-hull-600 bg-hull-800/60 p-5">
          <div className="flex items-center gap-2 mb-3">
            <Grid3x3 size={16} className="text-brass-400" />
            <h3 className="font-display text-sm font-semibold text-fog-100">Activity heatmap · last 14 weeks</h3>
          </div>
          <Heatmap blocks={blocks} />
        </div>
      </div>
    </section>
  );
}
