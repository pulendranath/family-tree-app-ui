import React, { useState, useRef, useEffect } from 'react';
import API from '../services/api';
import { setToken } from '../utils/auth';
import { useNavigate, Link } from 'react-router-dom';
import './Login.css';


function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();
  const emailRef = useRef(null);

  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await API.post('/login', form);
      setToken(res.data.token);
      navigate('/view-profile');
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

return (
  <div className="login-wrapper">
    <div className="login-card">
      <h2 className="login-title">Login</h2>

      {errorMsg && <div className="login-error">{errorMsg}</div>}

      <form onSubmit={handleSubmit}>
        <div className="login-group">
          <label className="login-label">Email</label>
          <input
            ref={emailRef}
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            required
            className="login-input"
          />
        </div>

        <div className="login-group">
          <label className="login-label">Password</label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            required
            className="login-input"
          />
        </div>

        <button type="submit" disabled={loading} className="login-btn">
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>

      <div className="login-footer">
        <Link to="/forgot-password" className="login-link">Forgot Password?</Link>
        <div style={{ marginTop: 10 }}>
          Don't have an account? <Link to="/register" className="login-link">Register</Link>
        </div>
      </div>
    </div>
  </div>
);
}

// ✅ Styles using JS for mobile-friendliness
const styles = {
  wrapper: {
    minHeight: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '20px',
    backgroundColor: '#f9f9f9',
  },
  card: {
    width: '100%',
    maxWidth: '420px',
    background: '#fff',
    padding: '30px',
    borderRadius: '10px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
  },
  title: {
    textAlign: 'center',
    marginBottom: '25px',
  },
  inputGroup: {
    marginBottom: '15px',
  },
  label: {
    fontWeight: 'bold',
    marginBottom: '6px',
    display: 'block',
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    fontSize: '16px',
    border: '1px solid #ccc',
    borderRadius: '6px',
  },
  submitBtn: {
    width: '100%',
    padding: '12px',
    fontSize: '16px',
    backgroundColor: '#007bff',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    marginTop: '10px',
    cursor: 'pointer',
  },
  errorBox: {
    backgroundColor: '#f8d7da',
    color: '#721c24',
    padding: '10px',
    borderRadius: '5px',
    textAlign: 'center',
    marginBottom: '15px',
  },
  footer: {
    textAlign: 'center',
    marginTop: '20px',
    fontSize: '14px',
  },
  link: {
    color: '#007bff',
    textDecoration: 'none',
  },
};

export default Login;
