import { useEffect, useState } from "react";
import api from "../services/api";

function Reports() {

    const [reports, setReports] = useState([]);

    useEffect(() => {
        loadReports();
    }, []);

    async function loadReports() {
        try {

            const response = await api.get("/reports");

            // Debug - check what the backend returns
            console.log(response.data);

            setReports(response.data);

        } catch (error) {

            console.log(error);

        }
    }

    return (

        <div className="p-4">

            <h2>Reports</h2>

            <hr />

            <table className="table table-bordered table-hover">

                <thead>

                    <tr>
                        <th>Patient</th>
                        <th>Filename</th>
                        <th>Uploaded</th>
                        <th>AI Analysis</th>
                    </tr>

                </thead>

                <tbody>

                    {reports.map((report) => (

                        <tr key={report._id}>
                            <td>{report.patient_name}</td>

                            <td>{report.filename}</td>

                            <td>
                                {report.uploaded_at
                                    ? new Date(report.uploaded_at).toLocaleString()
                                    : "N/A"}
                            </td>

                            <td>

                                <div
                                    style={{
                                        whiteSpace: "pre-wrap",
                                        border: "1px solid #ccc",
                                        padding: "10px",
                                        borderRadius: "8px",
                                        background: "#f8f9fa",
                                        maxHeight: "300px",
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

        </div>

    );
}

export default Reports;