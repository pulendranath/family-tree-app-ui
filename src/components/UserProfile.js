import React from 'react';

function UserProfile({ profile }) {
  return (
    <div className="user-profile">
      <h3>First Name: {profile.firstName}</h3>
      <h3>Last Name: {profile.lastName}</h3>
      <h3>Gender: {profile.gender}</h3>
      <h3>Date of Birth: {profile.dob}</h3>
      <h3>Date of Death: {profile.dod}</h3>
      <h3>Mobile Number: {profile.mobileNumber}</h3>
      <h3>Address1: {profile.address1}</h3>
      <h3>Village: {profile.village}</h3>
      <h3>State: {profile.state}</h3>
      <h3>District: {profile.district}</h3>
      <h3>Nationality: {profile.nationality}</h3>
      <h4>Email: {profile.email}</h4>
    </div>
  );
}

export default UserProfile;