"use client";

import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps } from "recharts";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";

export type ShareBarDatum = {
  id: string;
  label: string;
  value: number;
  /** Shown in the hover tooltip. */
  description?: string;
};

type ShareBarChartProps = {
  data: ShareBarDatum[];
  /** Accessible name of the chart and caption of its table view. */
  title: string;
  /** Upper end of the scale (100 for shares). */
  max?: number;
  /** Width reserved for the category labels, in pixels. */
  labelWidth?: number;
};

const ROW_HEIGHT = 34;
const formatShare = (value: number) => `${value.toFixed(1)}%`;

/**
 * Horizontal bars for a handful of percentage shares (Recharts).
 *
 * One series, so one hue (the `data` token) and no legend: each bar is named
 * on the axis and its value is written at the bar's end. Hovering a bar shows
 * its definition. A visually hidden table carries the same numbers for screen
 * readers.
 */
export function ShareBarChart({ data, title, max = 100, labelWidth = 170 }: ShareBarChartProps) {
  return (
    <figure>
      <div style={{ height: data.length * ROW_HEIGHT + 8 }} role="img" aria-label={title}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 56, bottom: 4, left: 0 }} barCategoryGap={10}>
            <XAxis type="number" domain={[0, max]} hide />
            <YAxis
              type="category"
              dataKey="label"
              width={labelWidth}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "var(--color-ink-muted)", fontSize: 12 }}
            />
            <Tooltip cursor={{ fill: "rgb(232 228 218 / 0.04)" }} content={ShareTooltip} isAnimationActive={false} />
            <Bar dataKey="value" fill="var(--color-data)" radius={[0, 4, 4, 0]} maxBarSize={14} isAnimationActive={false}>
              <LabelList
                dataKey="value"
                position="right"
                formatter={(value) => (typeof value === "number" ? formatShare(value) : "")}
                style={{ fill: "var(--color-ink)", fontSize: 12, fontVariantNumeric: "tabular-nums" }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>{title}</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.id}>
              <th scope="row">{d.label}</th>
              <td>{formatShare(d.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

function ShareTooltip({ active, payload }: TooltipContentProps<ValueType, NameType>) {
  const datum = payload?.[0]?.payload as ShareBarDatum | undefined;
  if (!active || !datum) return null;
  return (
    <div className="max-w-64 rounded-sm border border-line-strong bg-surface-raised px-3 py-2 shadow-lg shadow-black/40">
      <p className="flex items-baseline justify-between gap-4 text-xs text-ink">
        <span>{datum.label}</span>
        <span className="tabular">{formatShare(datum.value)}</span>
      </p>
      {datum.description && <p className="mt-1 text-[11px] leading-snug text-ink-muted">{datum.description}</p>}
    </div>
  );
}
