import React from 'react';
import { useNavigate } from 'react-router-dom';
import { removeToken } from '../utils/auth';

const Navbar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    removeToken(); // clear JWT
    navigate('/login');
  };

  
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      padding: '10px 20px',
      background: '#f0f0f0',
      borderBottom: '1px solid #ccc',
      marginBottom: '20px'
    }}>
      <h3>Family Tree App</h3>
      <button
        onClick={handleLogout}
        style={{
          padding: '6px 12px',
          background: 'red',
          color: '#fff',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer'
        }}
      >
        Logout
      </button>
    </div>
  );
};

export default Navbar;
