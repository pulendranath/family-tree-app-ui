// src/components/FamilyTreePage.js
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import FamilyTreeComponent from './FamilyTreeComponent';

 function FamilyTreePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const relations = location.state?.relative;

  const handleBack = () => {
    navigate(-1);
  };

  if (!Array.isArray(relations) || relations.length === 0) {
    return <p>No family data to display.</p>;
  }

  return (
    <div style={{ padding: '20px' }}>
      <FamilyTreeComponent data={relations} />
    </div>
  );
} 


  /** 

const FamilyTreePage = ({ data }) => {
  
  return (
    <div>
      <h2>Family Tree</h2>
      <FamilyTreeComponent data={data} />
    </div>
  ); };*/

  
  


export default FamilyTreePage;
