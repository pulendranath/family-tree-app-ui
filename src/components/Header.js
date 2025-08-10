import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Header.css';

const Header = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="header-top">
        <div className="project-name">👨‍👩‍👧‍👦 Family Tree</div>
        <button className="logout-button" onClick={handleLogout}>🔓 Logout</button>
      </div>
    </header>
  );
};

export default Header;
