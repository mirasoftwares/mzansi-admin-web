"use client";

import { useEffect, useState } from "react";
import { Settings as SettingsIcon, Save } from "lucide-react";

interface Setting {
  key: string;
  value: unknown;
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const token = localStorage.getItem("admin_token");
    if (!token) return;

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_ADMIN_API_URL}/api/settings`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await response.json();
      setSettings(data.data);
    } catch (error) {
      console.error("Failed to load settings:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-slate-600">Loading...</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-8">System Settings</h1>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-200">
        {settings.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            <SettingsIcon className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p>No settings configured yet.</p>
          </div>
        ) : (
          settings.map((setting) => (
            <div key={setting.key} className="p-6">
              <h3 className="font-medium text-slate-900 mb-2">{setting.key}</h3>
              <pre className="p-4 bg-slate-50 rounded-xl text-sm text-slate-600 overflow-auto">
                {JSON.stringify(setting.value, null, 2)}
              </pre>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
