import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../services/api";

function Patients() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);

  const [form, setForm] = useState({
    name: "",
    age: "",
    gender: ""
  });

  useEffect(() => {
    loadPatients();
  }, []);

  async function loadPatients() {
    try {
      const response = await api.get("/patients");
      setPatients(response.data);
    } catch (error) {
      console.log(error);
    }
  }

  async function addPatient(e) {
    e.preventDefault();

    try {
      await api.post("/patient", {
        name: form.name,
        age: Number(form.age),
        gender: form.gender
      });

      setForm({
        name: "",
        age: "",
        gender: ""
      });

      loadPatients();

    } catch (error) {
      console.log(error);
    }
  }

  return (
    <div className="p-4">

      <h2>Patients</h2>

      <hr />

      <form onSubmit={addPatient} className="mb-4">

        <div className="row">

          <div className="col-md-4">
            <input
              className="form-control"
              placeholder="Name"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
            />
          </div>

          <div className="col-md-2">
            <input
              type="number"
              className="form-control"
              placeholder="Age"
              value={form.age}
              onChange={(e) =>
                setForm({ ...form, age: e.target.value })
              }
            />
          </div>

          <div className="col-md-3">
            <select
              className="form-control"
              value={form.gender}
              onChange={(e) =>
                setForm({ ...form, gender: e.target.value })
              }
            >
              <option value="">Select Gender</option>
              <option>Male</option>
              <option>Female</option>
            </select>
          </div>

          <div className="col-md-3">
            <button className="btn btn-primary w-100">
              Add Patient
            </button>
          </div>

        </div>

      </form>

      <table className="table table-bordered table-hover">

    <thead>

        <tr>
            <th>Name</th>
            <th>Age</th>
            <th>Gender</th>
            <th>History</th>
        </tr>

    </thead>

    <tbody>

        {patients.map((patient) => (

            <tr key={patient._id}>

                <td>{patient.name}</td>
                <td>{patient.age}</td>
                <td>{patient.gender}</td>

                <td>

                    <button
    className="btn btn-success btn-sm"
    onClick={() => navigate(`/patient/${patient._id}`)}
>
    View Reports
</button>


                </td>

            </tr>

        ))}

    </tbody>

</table>

    </div>
  );
}

export default Patients;
