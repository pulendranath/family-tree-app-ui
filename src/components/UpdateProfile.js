import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { getUserId } from '../utils/auth';
import Navbar from '../components/Navbar';

const disabledFields = ['email', 'id'];

function EditProfile() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    gender: '',
    dob: '',
    dod: '',
    mobileNumber: '',
    address1: '',
    village: '',
    state: '',
    district: '',
    nationality: '',
    pinCode: '',
    aadhar: '',
    email: ''
  });

  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(''); // 'success' or 'error'

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const id = getUserId();
        const res = await API.get(`/getUser?id=${id}`);
        setForm(res.data);
      } catch (err) {
        console.error('Failed to fetch profile:', err);
        setMessage('Session expired. Please log in again.');
        setMessageType('error');
        navigate('/login');
      }
    };
    fetchProfile();
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.put(`/update`, form);
      setMessage('Profile updated successfully!');
      setMessageType('success');

      setTimeout(() => {
        navigate('/view-profile');
      }, 1500);
    } catch (err) {
      console.error('Update failed:', err);
      setMessage('Failed to update profile.');
      setMessageType('error');
    }
  };

  return (
    <div>
      <Navbar />
      <div style={{ padding: '20px' }}>
        <h2>Edit Profile</h2>

        {/* ✅ Message display */}
        {message && (
          <div
            style={{
              padding: '10px',
              backgroundColor: messageType === 'success' ? '#d4edda' : '#f8d7da',
              color: messageType === 'success' ? '#155724' : '#721c24',
              border: '1px solid',
              borderColor: messageType === 'success' ? '#c3e6cb' : '#f5c6cb',
              borderRadius: '5px',
              marginBottom: '15px',
            }}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {Object.entries(form).map(([key, value]) => {
            if (key === 'id') return null;
            return (
              <div key={key} style={{ marginBottom: '10px' }}>
                <label style={{ textTransform: 'capitalize', fontWeight: 'bold' }}>{key}:</label><br />
                <input
                  type="text"
                  name={key}
                  value={value || ''}
                  onChange={handleChange}
                  disabled={disabledFields.includes(key)}
                  style={{ width: '300px', padding: '6px' }}
                />
              </div>
            );
          })}

          <button type="submit" style={{ padding: '8px 16px', background: 'blue', color: '#fff', border: 'none', marginRight: '10px' }}>
            Update
          </button>

          <button
            type="button"
            onClick={() => navigate('/view-profile')}
            style={{ padding: '8px 16px', background: 'gray', color: '#fff', border: 'none' }}
          >
            Cancel
          </button>
        </form>
      </div>
    </div>
  );
}

export default EditProfile;
