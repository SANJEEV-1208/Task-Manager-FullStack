import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { Mail, Lock, LogIn } from "lucide-react";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("employee");
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password, role);
      navigate("/");
    } catch (err) {
      // Error already handled in context
    }
  };

  return (
    <div className="login-container">
      <form className="login-card" onSubmit={submit}>
        <h2 className="login-title">Welcome Back</h2>
        <p className="text-center" style={{ color: "var(--color-text-secondary)", marginBottom: "var(--spacing-lg)" }}>
          Sign in to your account
        </p>

        <div className="input-group">
          <div className="input-wrapper">
            <Mail className="input-icon" size={20} />
            <input
              className="input"
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="input-group">
          <div className="input-wrapper">
            <Lock className="input-icon" size={20} />
            <input
              className="input"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="role-selection">
          <label>
            <input
              type="radio"
              name="role"
              value="employee"
              checked={role === "employee"}
              onChange={(e) => setRole(e.target.value)}
            />
            Employee
          </label>
          <label>
            <input
              type="radio"
              name="role"
              value="manager"
              checked={role === "manager"}
              onChange={(e) => setRole(e.target.value)}
            />
            Manager
          </label>
        </div>

        <button className="primary-btn" type="submit">
          <LogIn size={20} />
          Sign In
        </button>

        <Link to="/signup" className="auth-link">
          Don't have an account? Sign up
        </Link>
      </form>
    </div>
  );
};

export default Login;
