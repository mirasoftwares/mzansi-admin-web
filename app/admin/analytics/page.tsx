"use client";

import { useEffect, useState } from "react";

interface TimeseriesData {
  date: string;
  value: number;
}

export default function AnalyticsPage() {
  const [data, setData] = useState<TimeseriesData[]>([]);
  const [metric, setMetric] = useState("cards");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [metric]);

  const loadData = async () => {
    const token = localStorage.getItem("admin_token");
    if (!token) return;

    setLoading(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_ADMIN_API_URL}/api/analytics/timeseries?days=30&metric=${metric}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const result = await response.json();
      setData(result.data);
    } catch (error) {
      console.error("Failed to load analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  const metrics = [
    { value: "cards", label: "Cards" },
    { value: "messages", label: "Messages" },
    { value: "contributions", label: "Contributions" },
    { value: "shareEvents", label: "Shares" },
    { value: "newUsers", label: "New Users" },
  ];

  const maxValue = Math.max(...data.map((d) => d.value), 1);
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const avg = Math.round(total / (data.length || 1));

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-8">Analytics</h1>

      <div className="mb-6 flex gap-2">
        {metrics.map((m) => (
          <button
            key={m.value}
            onClick={() => setMetric(m.value)}
            className={`px-4 py-2 text-sm font-medium rounded-xl transition-colors ${
              metric === m.value
                ? "bg-slate-900 text-white"
                : "bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-sm text-slate-600 mb-1">Total (30 days)</p>
          <p className="text-3xl font-bold text-slate-900">{total}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-sm text-slate-600 mb-1">Daily Average</p>
          <p className="text-3xl font-bold text-slate-900">{avg}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-sm text-slate-600 mb-1">Peak Day</p>
          <p className="text-3xl font-bold text-slate-900">
            {data.length > 0 ? Math.max(...data.map((d) => d.value)) : 0}
          </p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900 mb-6">Daily Trend</h2>
        {loading ? (
          <div className="text-slate-600">Loading...</div>
        ) : (
          <div className="flex items-end gap-1 h-64">
            {data.map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center">
                <div
                  className="w-full bg-slate-300 rounded-t transition-all hover:bg-slate-400"
                  style={{ height: `${(d.value / maxValue) * 100}%` }}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
