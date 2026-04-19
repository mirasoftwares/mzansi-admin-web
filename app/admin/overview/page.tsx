"use client";

import { useEffect, useState } from "react";

interface OverviewData {
  totals: {
    cards: number;
    messages: number;
    contributions: number;
    shareEvents: number;
    newUsers: number;
  };
}

async function fetchOverview(): Promise<OverviewData | null> {
  const token = localStorage.getItem("admin_token");
  if (!token) return null;

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_ADMIN_API_URL}/api/analytics/overview`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const data = await response.json();
    return data.data;
  } catch {
    return null;
  }
}

export default function OverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOverview().then((result) => {
      setData(result);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return <div className="text-slate-600">Loading...</div>;
  }

  const stats = [
    { label: "Total Cards", value: data?.totals.cards || 0, color: "bg-blue-500" },
    { label: "Messages", value: data?.totals.messages || 0, color: "bg-green-500" },
    { label: "Contributions", value: `R${((data?.totals.contributions || 0) / 100).toFixed(2)}`, color: "bg-yellow-500" },
    { label: "Share Events", value: data?.totals.shareEvents || 0, color: "bg-purple-500" },
    { label: "New Users", value: data?.totals.newUsers || 0, color: "bg-pink-500" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-8">Dashboard Overview</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className={`w-12 h-12 ${stat.color} rounded-xl mb-4`} />
            <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
            <p className="text-sm text-slate-600 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
