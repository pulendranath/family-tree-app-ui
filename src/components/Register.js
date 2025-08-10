import React, { useState } from 'react';
import API from '../services/api';
import { useNavigate } from 'react-router-dom';

function Register() {
  const [form, setForm] = useState({ firstName: '', email: '', password: '' });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/register', form);
      alert('Registration successful! Please login.');
      navigate('/');
    } catch (err) {
      alert('Registration failed');
    }
  };

  const handleCancel = () => {
    navigate('/login');
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h2 style={styles.title}>Register</h2>
        <form onSubmit={handleSubmit}>
          <div style={styles.inputGroup}>
            <input
              name="firstName"
              placeholder="First Name"
              onChange={handleChange}
              required
              style={styles.input}
            />
          </div>
          <div style={styles.inputGroup}>
            <input
              name="lastName"
              placeholder="Last Name"
              onChange={handleChange}
              required
              style={styles.input}
            />
          </div>
          <div style={styles.inputGroup}>
            <input
              name="email"
              type="email"
              placeholder="Email"
              onChange={handleChange}
              required
              style={styles.input}
            />
          </div>
          <div style={styles.inputGroup}>
            <input
              name="password"
              type="password"
              placeholder="Password"
              onChange={handleChange}
              required
              style={styles.input}
            />
          </div>
          <button type="submit" style={styles.registerBtn}>
            Register
          </button>
        </form>
        <button onClick={handleCancel} style={styles.cancelBtn}>
          Cancel
        </button>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    minHeight: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    padding: '20px',
  },
  card: {
    width: '100%',
    maxWidth: '420px',
    background: '#fff',
    padding: '30px 30px 30px 20px', // more right padding
    borderRadius: '10px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    boxSizing: 'border-box',
  },
  title: {
    textAlign: 'center',
    marginBottom: '25px',
    fontWeight: 'bold',
  },
  inputGroup: {
    marginBottom: '15px',
  },
  input: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '10px 12px',
    fontSize: '16px',
    border: '1px solid #ccc',
    borderRadius: '6px',
  },
  registerBtn: {
    width: '100%',
    padding: '10px',
    fontSize: '16px',
    backgroundColor: '#28a745',
    color: '#fff',
    border: '1px solid #000',
    borderRadius: '6px',
    cursor: 'pointer',
    marginTop: '5px',
  },
  cancelBtn: {
    width: '100%',
    padding: '10px',
    fontSize: '16px',
    backgroundColor: '#6c757d',
    color: '#fff',
    border: '1px solid #000',
    borderRadius: '6px',
    marginTop: '15px',
    cursor: 'pointer',
  },
};

export default Register;
