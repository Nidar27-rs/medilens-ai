import { useEffect, useState } from "react";
import api from "../services/api";

function Dashboard() {

  const [stats, setStats] = useState({
    patients: 0,
    reports: 0,
    analyses: 0
  });

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    try {
      const response = await api.get("/stats");
      setStats(response.data);
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <div className="p-4">

      <h2>Dashboard</h2>

      <hr />

      <div className="row">

        <div className="col-md-4">
          <div className="card shadow p-3">
            <h5>Total Patients</h5>
            <h2>{stats.patients}</h2>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow p-3">
            <h5>Total Reports</h5>
            <h2>{stats.reports}</h2>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow p-3">
            <h5>AI Analyses</h5>
            <h2>{stats.analyses}</h2>
          </div>
        </div>

      </div>

    </div>
  );
}

export default Dashboard;
