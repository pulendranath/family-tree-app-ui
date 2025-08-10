import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import './ForgotPassword.css'; // optional if you want to separate CSS

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const navigate = useNavigate();
  const emailRef = useRef(null);

  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/forgot-password', { email });
      setMessage(`Password reset link sent to ${email}`);
      setIsError(false);
      setTimeout(() => navigate('/'), 2000);
    } catch (err) {
      setMessage('Failed to send reset link. Please try again.');
      setIsError(true);
    }
  };

  const handleCancel = () => {
    navigate('/login');
  };

  return (
    <div className="forgot-wrapper">
      <div className="forgot-card">
        <h2 className="forgot-title">Forgot Password</h2>

        {message && (
          <div
            className={`forgot-message ${isError ? 'error' : 'success'}`}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label className="forgot-label">Registered Email</label>
          <input
            ref={emailRef}
            type="email"
            name="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setMessage('');
            }}
            required
            className="forgot-input"
            placeholder="Enter your email"
          />

          <button type="submit" className="forgot-btn primary">
            Send Reset Link
          </button>

          <button
            type="button"
            onClick={handleCancel}
            className="forgot-btn secondary"
          >
            Cancel
          </button>
        </form>
      </div>
    </div>
  );
}

export default ForgotPassword;
