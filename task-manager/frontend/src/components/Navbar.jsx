import { Link, useLocation } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { Home, CheckSquare, Calendar, FileText, LogOut } from "lucide-react";

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <CheckSquare size={28} />
        CorpManage
      </div>

      <div className="navbar-links">
        <Link to="/" className={isActive("/") ? "active" : ""}>
          <Home size={18} />
          Dashboard
        </Link>
        <Link to="/tasks" className={isActive("/tasks") ? "active" : ""}>
          <CheckSquare size={18} />
          Tasks
        </Link>
        {user?.role === "employee" && (
          <Link to="/attendance" className={isActive("/attendance") ? "active" : ""}>
            <Calendar size={18} />
            Attendance
          </Link>
        )}
        <Link to="/leave" className={isActive("/leave") ? "active" : ""}>
          <FileText size={18} />
          {user?.role === "manager" ? "Leave Requests" : "Leave"}
        </Link>
      </div>

      <div className="navbar-right">
        <span>{user?.name} ({user?.role})</span>
        <button className="logout-btn" onClick={logout}>
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
