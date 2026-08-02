import { Link } from "react-router-dom";

function Sidebar() {

    return (

        <div className="list-group">

            <Link
                className="list-group-item list-group-item-action"
                to="/"
            >
                🏠 Dashboard
            </Link>

            <Link
                className="list-group-item list-group-item-action"
                to="/patients"
            >
                👤 Patients
            </Link>

            <Link
                className="list-group-item list-group-item-action"
                to="/upload"
            >
                📄 Upload Report
            </Link>

            <Link
                className="list-group-item list-group-item-action"
                to="/reports"
            >
                📋 Reports
            </Link>

        </div>

    );
}

export default Sidebar;
