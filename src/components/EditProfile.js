import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import API from '../services/api';
import Navbar from '../components/Navbar';
import './EditProfile.css';

function EditProfile() {
  const [formData, setFormData] = useState({ firstName: '', lastName: '', email: '' });
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const userId = new URLSearchParams(location.search).get('id');

  useEffect(() => {
    if (userId) {
      API.get(`/getUser?id=${userId}`)
        .then(res => {
          const { firstName, lastName, email } = res.data;
          setFormData({ firstName, lastName, email });
        })
        .catch(err => {
          setMessage('Failed to load user data.');
          setMessageType('error');
        });
    }
  }, [userId]);

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.put('/updateUser', { id: userId, ...formData });
      setMessage('Profile updated successfully!');
      setMessageType('success');
      setTimeout(() => navigate('/view-profile'), 1000);
    } catch (err) {
      setMessage(err.response?.data?.error || 'Failed to update profile.');
      setMessageType('error');
    }
  };

  return (
    <div>
      <Navbar />
      <div className="edit-profile-container">
        <h2>Edit Profile</h2>

        {message && (
          <div className={`message ${messageType}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="edit-profile-form">
          <label>
            First Name:
            <input
              name="firstName"
              type="text"
              value={formData.firstName}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Last Name:
            <input
              name="lastName"
              type="text"
              value={formData.lastName}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Email:
            <input
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </label>

          <div className="form-buttons">
            <button type="submit">Save Changes</button>
            <button type="button" onClick={() => navigate('/view-profile')}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditProfile;
