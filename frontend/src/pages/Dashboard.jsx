
import { useEffect, useState } from "react";
import {
  FiUsers,
  FiFileText,
  FiActivity,
  FiHeart,
  FiRefreshCw,
  FiCheckCircle,
} from "react-icons/fi";
import api from "../services/api";

function Dashboard() {
  const [stats, setStats] = useState({
    patients: 0,
    reports: 0,
    analyses: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadStats() {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/stats");
      const data = response.data;

      setStats({
        patients: data.patients ?? 0,
        reports: data.reports ?? 0,
        analyses: data.analyses ?? 0,
      });
    } catch (err) {
      console.error("Unable to load dashboard statistics:", err);
      setError(
        "Unable to load dashboard statistics. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStats();
  }, []);

  const cards = [
    {
      title: "Total Patients",
      value: stats.patients,
      description: "Patients in your records",
      icon: FiUsers,
      color: "teal",
    },
    {
      title: "Medical Reports",
      value: stats.reports,
      description: "Reports available in the system",
      icon: FiFileText,
      color: "blue",
    },
    {
      title: "AI Analyses",
      value: stats.analyses,
      description: "AI analyses recorded",
      icon: FiActivity,
      color: "purple",
    },
  ];

  return (
    <div className="med-dashboard">
      <header className="dashboard-heading">
        <div>
          <div className="dashboard-eyebrow">
            <FiHeart />
            YOUR HEALTHCARE WORKSPACE
          </div>

          <h1>Dashboard</h1>

          <p>
            Welcome to MediLens AI. Manage patient records and
            understand medical reports in one place.
          </p>
        </div>

        <button
          type="button"
          className="dashboard-refresh"
          onClick={loadStats}
          disabled={loading}
        >
          <FiRefreshCw className={loading ? "refresh-spinning" : ""} />
          {loading ? "Loading..." : "Refresh"}
        </button>
      </header>

      <section className="dashboard-stats" aria-label="Dashboard statistics">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <article className="stat-card" key={card.title}>
              <div className="stat-card-top">
                <div className={`stat-icon ${card.color}`}>
                  <Icon />
                </div>

                <span className="stat-label">{card.title}</span>
              </div>

              <div className="stat-value">
                {loading ? "—" : card.value.toLocaleString()}
              </div>

              <p className="stat-description">{card.description}</p>
            </article>
          );
        })}
      </section>

      {error && (
        <div className="dashboard-error" role="alert">
          <p>{error}</p>
          <button type="button" onClick={loadStats}>
            Try again
          </button>
        </div>
      )}

      <section className="dashboard-welcome">
        <div className="welcome-icon">
          <FiCheckCircle />
        </div>

        <div>
          <h2>Your healthcare workspace</h2>
          <p>
            Upload medical reports, review AI-generated explanations,
            and explore saved patient history using the navigation menu.
          </p>
          <span className="welcome-disclaimer">
            AI-generated explanations are for educational purposes and
            do not replace professional medical advice.
          </span>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
