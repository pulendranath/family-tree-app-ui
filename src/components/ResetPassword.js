import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './ResetPassword.css'; // Import the CSS file

const ResetPassword = () => {
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [tokenValid, setTokenValid] = useState(false);
  const [loading, setLoading] = useState(true);
  const [strengthScore, setStrengthScore] = useState(0);
  const navigate = useNavigate();

  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/myFamily';

  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const tokenParam = queryParams.get('token');

    if (!tokenParam) {
      setError('Missing token in URL');
      setLoading(false);
      return;
    }

    setToken(tokenParam);

    const validateToken = async () => {
      try {
        await axios.get(`${API_BASE_URL}/validate-reset-token`, {
          params: { token: tokenParam },
        });
        setTokenValid(true);
      } catch (err) {
        setError(err.response?.data?.message || 'Token is invalid or has expired');
      } finally {
        setLoading(false);
      }
    };

    validateToken();
  }, [API_BASE_URL]);

  const checkPasswordStrength = (password) => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    setStrengthScore(score);
  };

  const getStrengthLabel = (score) => {
    switch (score) {
      case 0:
      case 1:
        return 'Weak';
      case 2:
        return 'Medium';
      case 3:
      case 4:
        return 'Strong';
      default:
        return '';
    }
  };

  const handlePasswordChange = (value) => {
    setNewPassword(value);
    checkPasswordStrength(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      await axios.post(`${API_BASE_URL}/reset-password`, {
        token,
        newPassword,
      });

      setMessage('✅ Password has been reset successfully!');
      setError('');
      setNewPassword('');
      setConfirmPassword('');

      setTimeout(() => {
        navigate('/login', {
          state: { successMessage: 'Password has been reset successfully.' },
        });
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    }
  };

  if (loading) {
    return (
      <div className="reset-password-container">
        <p>🔄 Validating token...</p>
      </div>
    );
  }

  return (
    <div className="reset-password-container">
      <h2>Reset Password</h2>

      {message && <p className="message" style={{ color: 'green' }}>{message}</p>}
      {error && <p className="message">{error}</p>}

      {tokenValid && !message && (
        <form onSubmit={handleSubmit}>
          <input
            type="password"
            placeholder="New Password"
            value={newPassword}
            onChange={(e) => handlePasswordChange(e.target.value)}
            required
          />

          {newPassword && (
            <div className="strength-meter">
              <div
                className={`strength-bar strength-${strengthScore}`}
                style={{ width: `${(strengthScore / 4) * 100}%` }}
              ></div>
              <span className="strength-label">{getStrengthLabel(strengthScore)}</span>
            </div>
          )}

          <input
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          <button type="submit" disabled={strengthScore < 2}>
            Reset Password
          </button>
        </form>
      )}
    </div>
  );
};

export default ResetPassword;
