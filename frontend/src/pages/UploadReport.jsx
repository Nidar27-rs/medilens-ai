import { useEffect, useState } from "react";
import api from "../services/api";

function UploadReport() {

    const [patients, setPatients] = useState([]);
    const [selectedPatient, setSelectedPatient] = useState("");
    const [file, setFile] = useState(null);
    const [message, setMessage] = useState("");

    useEffect(() => {
        loadPatients();
    }, []);

    async function loadPatients() {

    try {

        const response = await api.get("/patients");

        console.log(response.data);   // <-- Add this

        setPatients(response.data);

    } catch (error) {

        console.log(error);

    }



    }

    async function uploadFile(e) {

        e.preventDefault();

        if (!selectedPatient) {
            alert("Please select a patient");
            return;
        }

        if (!file) {
            alert("Please select a PDF");
            return;
        }

        const patient = patients.find(
            (p) => p._id === selectedPatient
        );

        const formData = new FormData();

        formData.append("patient_id", patient._id);
        formData.append("patient_name", patient.name);
        formData.append("file", file);

        try {

            const response = await api.post(
                "/upload",
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data"
                    }
                }
            );

            setMessage(response.data.message);

            setSelectedPatient("");
            setFile(null);

        } catch (error) {

            console.log(error);
            setMessage("Upload Failed");

        }

    }

    return (

        <div className="container mt-4">

            <h2>Upload Medical Report</h2>

            <hr />

            <form onSubmit={uploadFile}>

                <div className="mb-3">

                    <label className="form-label">
                        Select Patient
                    </label>

                    <select
                        className="form-select"
                        value={selectedPatient}
                        onChange={(e) =>
                            setSelectedPatient(e.target.value)
                        }
                    >

                        <option value="">
                            -- Select Patient --
                        </option>

                        {patients.map((patient) => (

                            <option
                                key={patient._id}
                                value={patient._id}
                            >
                                {patient.name}
                            </option>

                        ))}

                    </select>

                </div>

                <div className="mb-3">

                    <label className="form-label">
                        Choose PDF Report
                    </label>

                    <input
                        type="file"
                        className="form-control"
                        accept=".pdf"
                        onChange={(e) =>
                            setFile(e.target.files[0])
                        }
                    />

                </div>

                <button
                    className="btn btn-primary"
                    type="submit"
                >
                    Upload Report
                </button>

            </form>

            <br />

            <h5>{message}</h5>

        </div>

    );

}

export default UploadReport;
