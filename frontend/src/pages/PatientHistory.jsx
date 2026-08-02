import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";

function PatientHistory() {

    const { id } = useParams();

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

    return (

        <div className="container mt-4">

            <h2>Patient History</h2>

            <hr />

            {reports.length === 0 ? (

                <h5>No reports found.</h5>

            ) : (

                <table className="table table-bordered table-hover">

                    <thead>

                        <tr>
                            <th>Filename</th>
                            <th>Uploaded</th>
                            <th>AI Analysis</th>
                        </tr>

                    </thead>

                    <tbody>

                        {reports.map((report) => (

                            <tr key={report._id}>

                                <td>{report.filename}</td>

                                <td>
                                    {new Date(report.uploaded_at).toLocaleString()}
                                </td>

                                <td>

                                    <div
                                        style={{
                                            whiteSpace: "pre-wrap",
                                            border: "1px solid #ccc",
                                            padding: "10px",
                                            borderRadius: "8px",
                                            background: "#f8f9fa",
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
