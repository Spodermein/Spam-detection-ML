import { useEffect, useState } from "react";
import AnalyticsChart from "./AnalyticsChart";
import "../styles.css";

const API_URL = "http://127.0.0.1:8000";

export default function Analytics({ refreshKey }) {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const res = await fetch(`${API_URL}/analytics`);
        if (!res.ok) throw new Error("Failed request");
        const data = await res.json();
        setStats(data);
      } catch (err) {
        setError("Analytics unavailable");
      }
    }

    loadAnalytics();
  }, [refreshKey]);

  if (error) return <p className="error">{error}</p>;
  if (!stats) return <p>Loading analytics...</p>;

  return (
    <div className="card" style={{ marginTop: "20px" }}>
      <h3>Analytics</h3>

    <div className="analytics-metric">
      <span>Total predictions</span>
      <strong>{stats.total_predictions}</strong>
    </div>

    <div className="analytics-metric">
      <span>Spam</span>
      <strong>{stats.spam_count}</strong>
    </div>

    <div className="analytics-metric">
      <span>Ham</span>
      <strong>{stats.ham_count}</strong>
    </div>

    <div className="analytics-metric">
      <span>Spam rate</span>
      <strong>{(stats.spam_rate * 100).toFixed(1)}%</strong>
    </div>


      {/* 🔥 CHART IS HERE */}
      <div style={{ marginTop: "12px" }}>
        <AnalyticsChart
          spam={stats.spam_count}
          ham={stats.ham_count}
        />
      </div>

    </div>
  );
}
