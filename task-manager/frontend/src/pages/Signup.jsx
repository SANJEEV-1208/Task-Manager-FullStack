import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { User, Mail, Lock, UserPlus } from "lucide-react";

const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("employee");
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/api/auth/register", {
        name,
        email,
        password,
        role,
      });
      alert("User registered successfully!");
      navigate("/login");
    } catch (err) {
      console.error(err.response?.data?.message || err.message);
      alert(err.response?.data?.message || "Signup failed");
    }
  };

  return (
    <div className="login-container">
      <form className="login-card" onSubmit={submit}>
        <h2 className="login-title">Create Account</h2>
        <p className="text-center" style={{ color: "var(--color-text-secondary)", marginBottom: "var(--spacing-lg)" }}>
          Join our task management system
        </p>

        <div className="input-group">
          <div className="input-wrapper">
            <User className="input-icon" size={20} />
            <input
              className="input"
              type="text"
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
        </div>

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
          <UserPlus size={20} />
          Create Account
        </button>

        <Link to="/login" className="auth-link">
          Already have an account? Sign in
        </Link>
      </form>
    </div>
  );
};

export default Signup;
