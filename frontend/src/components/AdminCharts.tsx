import {
  Area,
  AreaChart,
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
} from 'recharts';
import type { AdminDashboardStats } from '../types';

const CHART_COLORS = ['#C45333', '#B8892D', '#4F392A', '#8B341E', '#9B7B5F', '#D2A648'];

export function AdminCharts({ stats }: { stats: AdminDashboardStats }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* 1. Heritage Sites by Category */}
      <div className="rounded-2xl border border-ivory-300 bg-white p-5 shadow-sm">
        <h3 className="font-display text-xl font-bold text-espresso-950">
          Heritage Sites by Category
        </h3>
        <p className="text-xs text-espresso-500">Distribution of registered monuments</p>
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={stats.sites_by_category}
              margin={{ top: 10, right: 16, left: -12, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#EFE4D3" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#4F392A' }}
                interval={0}
                angle={-15}
                textAnchor="end"
                height={50}
              />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#4F392A' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FCF9F4',
                  borderColor: '#E2D0B6',
                  borderRadius: 10,
                  fontSize: 12,
                }}
              />
              <Bar dataKey="count" name="Heritage Sites" fill="#C45333" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Cultural Events by Month */}
      <div className="rounded-2xl border border-ivory-300 bg-white p-5 shadow-sm">
        <h3 className="font-display text-xl font-bold text-espresso-950">
          Cultural Events by Month
        </h3>
        <p className="text-xs text-espresso-500">Annual calendar distribution of festivals &amp; programs</p>
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={stats.events_by_month}
              margin={{ top: 10, right: 16, left: -12, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#EFE4D3" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#4F392A' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#4F392A' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FCF9F4',
                  borderColor: '#E2D0B6',
                  borderRadius: 10,
                  fontSize: 12,
                }}
              />
              <Area
                type="monotone"
                dataKey="count"
                name="Events"
                stroke="#A84226"
                fill="#F4C5B5"
                strokeWidth={2.5}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 3. Community Contribution Statistics */}
      <div className="rounded-2xl border border-ivory-300 bg-white p-5 shadow-sm">
        <h3 className="font-display text-xl font-bold text-espresso-950">
          Community Contribution Statistics
        </h3>
        <p className="text-xs text-espresso-500">Moderation status breakdown across submissions</p>
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={stats.submissions_by_status}
                dataKey="count"
                nameKey="label"
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={88}
                paddingAngle={4}
              >
                {stats.submissions_by_status.map((entry, idx) => {
                  const statusColors: Record<string, string> = {
                    Pending: '#D2A648',
                    Approved: '#2E7D32',
                    Rejected: '#A84226',
                  };
                  return (
                    <Cell
                      key={entry.label}
                      fill={statusColors[entry.label] || CHART_COLORS[idx % CHART_COLORS.length]}
                    />
                  );
                })}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FCF9F4',
                  borderColor: '#E2D0B6',
                  borderRadius: 10,
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4. Archive Collection Distribution */}
      <div className="rounded-2xl border border-ivory-300 bg-white p-5 shadow-sm">
        <h3 className="font-display text-xl font-bold text-espresso-950">
          Archive Collection Distribution
        </h3>
        <p className="text-xs text-espresso-500">Digitized records grouped by archive category</p>
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={stats.archives_by_category}
              layout="vertical"
              margin={{ top: 6, right: 18, left: 10, bottom: 6 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#EFE4D3" />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#4F392A' }} />
              <YAxis
                dataKey="label"
                type="category"
                width={145}
                tick={{ fontSize: 10, fill: '#4F392A' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FCF9F4',
                  borderColor: '#E2D0B6',
                  borderRadius: 10,
                  fontSize: 12,
                }}
              />
              <Bar dataKey="count" name="Archive Items" fill="#B8892D" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
