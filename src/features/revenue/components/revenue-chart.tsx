import { useState } from 'react'
import { Bar, BarChart, Rectangle, XAxis, YAxis, type BarShapeProps } from 'recharts'

import { ChartContainer, ChartTooltip, type ChartConfig } from '@/components/ui/chart'
import type { RevenuePoint } from '@/features/revenue/lib/summary'
import { formatCompactMoney, formatMoney } from '@/lib/format'
import { cn } from '@/lib/utils'

const CONFIG = {
  paid: { label: 'Paid', color: 'var(--primary)' },
  billed: { label: 'Billed', color: 'var(--foreground)' },
} satisfies ChartConfig

export function RevenueChart({ label, points }: { label: string; points: RevenuePoint[] }) {
  // The bars grow once; changing the view afterwards redraws them at once.
  const [isDrawn, setDrawn] = useState(false)

  return (
    <ChartContainer config={CONFIG} size="fill">
      <BarChart
        accessibilityLayer
        aria-label={label}
        data={points}
        barCategoryGap="16%"
        margin={{ top: 24, right: 0, bottom: 0, left: 0 }}
      >
        <XAxis
          dataKey="month"
          interval={0}
          tick={{ fill: 'var(--muted-foreground)' }}
          tickLine={false}
          axisLine={{ stroke: 'var(--border)' }}
          tickMargin={10}
        />
        {/* A second, hidden axis draws what was billed over the same column. */}
        <XAxis dataKey="month" xAxisId="billed" hide />
        <YAxis hide domain={[0, 'dataMax']} />
        <ChartTooltip
          isAnimationActive={false}
          cursor={{ fill: 'var(--muted)', stroke: 'none' }}
          content={<PointCard />}
        />
        <Bar
          dataKey="paid"
          shape={PaidBar}
          isAnimationActive={isDrawn ? false : 'auto'}
          onAnimationEnd={() => setDrawn(true)}
        />
        <Bar dataKey="billed" xAxisId="billed" shape={BilledLine} isAnimationActive={false} />
      </BarChart>
    </ChartContainer>
  )
}

function PaidBar({ x, y, width, height, payload }: BarShapeProps) {
  const { paid, isBest } = payload as RevenuePoint
  return (
    <g>
      <Rectangle
        x={x}
        y={y}
        width={width}
        height={height}
        radius={[4, 4, 0, 0]}
        fill="var(--color-paid)"
        fillOpacity={isBest ? 1 : 0.4}
      />
      {/* At the foot of the bar, where the billed line cannot cross it. */}
      {height > 32 ? (
        <text
          x={x + width / 2}
          y={y + height - 12}
          textAnchor="middle"
          fontSize={12}
          className={cn(
            'font-medium tabular-nums max-sm:hidden',
            isBest ? 'fill-primary-foreground' : 'fill-foreground',
          )}
        >
          {formatCompactMoney(paid)}
        </text>
      ) : null}
    </g>
  )
}

function BilledLine({ x, y, width, payload }: BarShapeProps) {
  const { billed, paid, isBest } = payload as RevenuePoint
  if (!billed) return <g />
  return (
    <line
      x1={x}
      x2={x + width}
      y1={y}
      y2={y}
      // On the solid bar the line switches colour to stay visible.
      stroke={isBest && billed < paid ? 'var(--background)' : 'var(--color-billed)'}
      strokeWidth={2}
      strokeDasharray="4 3"
    />
  )
}

// Recharts clones this with the column under the pointer or the keyboard focus.
function PointCard({
  active,
  payload,
}: {
  active?: boolean
  payload?: { payload?: RevenuePoint }[]
}) {
  const point = payload?.[0]?.payload
  if (!active || !point) return null
  return (
    <div className="grid min-w-36 gap-1.5 rounded-lg border bg-background px-2.5 py-1.5 text-xs shadow-xl">
      <p className="font-medium">{point.month}</p>
      {(['paid', 'billed'] as const).map((key) => (
        <p key={key} className="flex justify-between gap-4 text-muted-foreground">
          {CONFIG[key].label}
          <span className="font-medium text-foreground tabular-nums">
            {formatMoney(point[key])}
          </span>
        </p>
      ))}
    </div>
  )
}
