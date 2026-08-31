import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";

function PatientHistory() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [reports, setReports] = useState([]);

    useEffect(() => {
        loadReports();
    }, []);

    async function loadReports() {

        try {

            const response = await api.get(`/patient/${id}/reports`);

            setReports(response.data);

        } catch (error) {

            console.log(error);

        }

    }

    async function deleteReport(reportId) {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this report?"
        );

        if (!confirmDelete) return;

        try {

            await api.delete(`/report/${reportId}`);

            alert("Report deleted successfully!");

            loadReports();

        } catch (error) {

            console.log(error);

            alert("Unable to delete report.");

        }

    }

    function downloadReport(reportId) {

        window.open(
            `http://127.0.0.1:8000/report/${reportId}/download`,
            "_blank"
        );

    }

    return (

        <div className="container mt-4">

            <h2>📋 Patient History</h2>

            <hr />

            {reports.length === 0 ? (

                <div className="alert alert-warning">

                    No reports found for this patient.

                </div>

            ) : (

                <table className="table table-bordered table-hover align-middle">

                    <thead className="table-primary">

                        <tr>
                            <th>Filename</th>
                            <th>Uploaded On</th>
                            <th>Actions</th>
                            <th>AI Analysis</th>
                        </tr>

                    </thead>

                    <tbody>

                        {reports.map((report) => (

                            <tr key={report._id}>

                                <td>
                                    <strong>{report.filename}</strong>
                                </td>

                                <td>
                                    {new Date(report.uploaded_at).toLocaleString()}
                                </td>

                                <td>

                                    <div className="d-flex flex-column gap-2">

                                        <button
                                            className="btn btn-primary btn-sm"
                                            onClick={() =>
                                                downloadReport(report._id)
                                            }
                                        >
                                            📄 Download
                                        </button>

                                        <button
                                              className="btn btn-warning btn-sm"
                                                  onClick={() => navigate(`/assistant/${id}`)}
                                                            >
                                                             🤖 Talk to AI
                                        
                                    </button>


                                        <button
                                            className="btn btn-danger btn-sm"
                                            onClick={() =>
                                                deleteReport(report._id)
                                            }
                                        >
                                            🗑 Delete
                                        </button>

                                    </div>

                                </td>

                                <td>

                                    <div
                                        style={{
                                            whiteSpace: "pre-wrap",
                                            background: "#f8f9fa",
                                            border: "1px solid #ddd",
                                            padding: "12px",
                                            borderRadius: "8px",
                                            maxHeight: "250px",
                                            overflowY: "auto"
                                        }}
                                    >
                                        {report.ai_analysis}
                                    </div>

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            )}

        </div>

    );

}

export default PatientHistory;
