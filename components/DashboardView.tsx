"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Concert,
  COST_CATEGORIES,
  calcFunPerHundred,
  calcTotalCost,
  computeDashboardStats,
  formatMoney,
  formatNumber,
  toNumber,
} from "@/lib/metrics";
import { EmptyState } from "@/components/EmptyState";

const CHART_COLORS = [
  "#c084fc",
  "#f472b6",
  "#22d3ee",
  "#a3e635",
  "#fbbf24",
  "#fb7185",
  "#818cf8",
  "#34d399",
];

function StatCard({
  title,
  value,
  subtitle,
}: {
  title: string;
  value: string;
  subtitle?: string;
}) {
  return (
    <div className="stat bg-base-100 shadow-md rounded-box border border-base-content/5">
      <div className="stat-title">{title}</div>
      <div className="stat-value text-2xl sm:text-3xl text-primary break-words">{value}</div>
      {subtitle && <div className="stat-desc">{subtitle}</div>}
    </div>
  );
}

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card bg-base-100 shadow-md">
      <div className="card-body">
        <h3 className="card-title text-base">{title}</h3>
        <div className="h-72 w-full">{children}</div>
      </div>
    </div>
  );
}

export function DashboardView({ concerts }: { concerts: Concert[] }) {
  if (concerts.length === 0) {
    return <EmptyState />;
  }

  const stats = computeDashboardStats(concerts);

  const categoryData = COST_CATEGORIES.map((c, i) => ({
    name: c.label,
    value: concerts.reduce((sum, concert) => sum + toNumber(concert[c.key]), 0),
    fill: CHART_COLORS[i % CHART_COLORS.length],
  })).filter((d) => d.value > 0);

  const byConcert = concerts.map((c) => {
    const total = calcTotalCost(c);
    return {
      name:
        c.concert_name.length > 16
          ? `${c.concert_name.slice(0, 14)}…`
          : c.concert_name,
      fullName: c.concert_name,
      artist: c.artist,
      total,
      fun: toNumber(c.fun_rating),
      funPer100: calcFunPerHundred(c.fun_rating, total) ?? 0,
    };
  });

  const ranking = [...concerts]
    .sort((a, b) => {
      const funDiff = toNumber(b.fun_rating) - toNumber(a.fun_rating);
      if (funDiff !== 0) return funDiff;
      return a.concert_name.localeCompare(b.concert_name);
    })
    .map((c, index) => {
      const labelBase = `${c.concert_name}${c.artist ? ` — ${c.artist}` : ""}`;
      return {
        rank: index + 1,
        name:
          labelBase.length > 28 ? `${labelBase.slice(0, 26)}…` : labelBase,
        fullName: c.concert_name,
        artist: c.artist,
        fun: toNumber(c.fun_rating),
        fill: CHART_COLORS[index % CHART_COLORS.length],
      };
    });

  const rankingChartHeight = Math.max(280, ranking.length * 44);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard title="Total concerts" value={String(stats.totalConcerts)} />
        <StatCard title="Total spent" value={formatMoney(stats.totalSpent)} />
        <StatCard
          title="Avg cost / concert"
          value={stats.avgCost === null ? "—" : formatMoney(stats.avgCost)}
        />
        <StatCard
          title="Average fun rating"
          value={stats.avgFun === null ? "—" : `${formatNumber(stats.avgFun, 1)} / 10`}
        />
        <StatCard
          title="Avg cost per hour"
          value={
            stats.avgCostPerHour === null ? "—" : formatMoney(stats.avgCostPerHour)
          }
        />
        <StatCard
          title="Best value concert"
          value={stats.bestValue?.concert_name ?? "—"}
          subtitle={
            stats.bestValueScore === null
              ? undefined
              : `${formatNumber(stats.bestValueScore, 2)} Fun Points / $100`
          }
        />
        <StatCard
          title="Most expensive"
          value={stats.mostExpensive?.concert_name ?? "—"}
          subtitle={
            stats.mostExpensive
              ? formatMoney(calcTotalCost(stats.mostExpensive))
              : undefined
          }
        />
        <StatCard
          title="Highest fun rating"
          value={stats.highestFun?.concert_name ?? "—"}
          subtitle={
            stats.highestFun ? `${stats.highestFun.fun_rating} / 10` : undefined
          }
        />
      </div>

      <div className="card bg-base-100 shadow-md">
        <div className="card-body gap-4">
          <div>
            <h3 className="card-title text-base">Concert ranking by fun rating</h3>
            <p className="text-sm text-base-content/60">
              Every show ranked from highest to lowest fun score.
            </p>
          </div>

          <ol className="space-y-2">
            {ranking.map((entry) => (
              <li
                key={`${entry.rank}-${entry.fullName}`}
                className="flex items-center gap-3 rounded-box bg-base-200/70 px-3 py-2"
              >
                <span
                  className={`badge badge-lg font-bold ${
                    entry.rank === 1
                      ? "badge-warning"
                      : entry.rank === 2
                        ? "badge-ghost"
                        : entry.rank === 3
                          ? "badge-accent"
                          : "badge-outline"
                  }`}
                >
                  #{entry.rank}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-medium truncate">{entry.fullName}</div>
                  <div className="text-xs text-base-content/60 truncate">
                    {entry.artist}
                  </div>
                </div>
                <div className="font-semibold text-primary whitespace-nowrap">
                  {entry.fun}/10
                </div>
              </li>
            ))}
          </ol>

          <div style={{ height: rankingChartHeight }} className="w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={ranking}
                layout="vertical"
                margin={{ left: 8, right: 16, top: 8, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} horizontal={false} />
                <XAxis type="number" domain={[0, 10]} ticks={[0, 2, 4, 6, 8, 10]} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={140}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip
                  formatter={(v) => [`${v}/10`, "Fun rating"]}
                  labelFormatter={(_, payload) => {
                    const row = payload?.[0]?.payload;
                    if (!row) return "";
                    return `#${row.rank} ${row.fullName}`;
                  }}
                />
                <Bar dataKey="fun" name="Fun rating" radius={[0, 4, 4, 0]}>
                  {ranking.map((entry) => (
                    <Cell key={`rank-bar-${entry.rank}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Spending by cost category">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categoryData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label={({ name, percent }) =>
                  `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                }
              >
                {categoryData.map((entry) => (
                  <Cell key={entry.name} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => formatMoney(Number(v))} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Total cost by concert">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byConcert} margin={{ bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="name" angle={-25} textAnchor="end" interval={0} height={60} />
              <YAxis tickFormatter={(v) => `$${v}`} />
              <Tooltip
                formatter={(v) => formatMoney(Number(v))}
                labelFormatter={(_, payload) =>
                  payload?.[0]?.payload?.fullName ?? ""
                }
              />
              <Bar dataKey="total" name="Total cost" fill="#c084fc" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Fun Points per $100 by concert">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byConcert} margin={{ bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="name" angle={-25} textAnchor="end" interval={0} height={60} />
              <YAxis />
              <Tooltip
                formatter={(v) => formatNumber(Number(v), 2)}
                labelFormatter={(_, payload) =>
                  payload?.[0]?.payload?.fullName ?? ""
                }
              />
              <Bar
                dataKey="funPer100"
                name="Fun Points / $100"
                fill="#22d3ee"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}
