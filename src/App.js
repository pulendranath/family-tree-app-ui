import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Register from './components/Register';
import Login from './components/Login';
import ViewProfile from './components/ViewProfile';
import UpdateProfile from './components/UpdateProfile';
import ForgotPassword from './components/ForgotPassword'; 
import FamilyTreePage from './components/FamilyTreePage';
import familyData from './components/familyData';
import EditProfile from './components/EditProfile'; 
import ResetPassword from './components/ResetPassword'; 


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/view-profile" element={<ViewProfile />} />
        <Route path="/update-profile" element={<UpdateProfile />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />         
        <Route path="/family-tree" element={<FamilyTreePage data={familyData} />} />
        <Route path="/edit-profile" element={<EditProfile />} />
        <Route path="/reset-password" element={<ResetPassword />} />

      </Routes>
    </Router>
  );
}

export default App;
