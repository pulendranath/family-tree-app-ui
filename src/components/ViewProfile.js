import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { getUserId } from '../utils/auth';
import Header from '../components/Header';
import RelationForm from './RelationForm';
import RelationTable from './RelationTable';
import './ViewProfile.css';
import { useNavigate } from 'react-router-dom';

function ViewProfile() {
  const [profile, setProfile] = useState(null);
  const [relative, setRelative] = useState([]);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [editingRelation, setEditingRelation] = useState(null);
  const [relationTypes, setRelationTypes] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [historyStack, setHistoryStack] = useState([]);
  const navigate = useNavigate();

  const handleApiError = (error, fallback = 'Something went wrong.') => {
    const errorMsg = error?.response?.data?.error || error?.message || fallback;
    setMessage(errorMsg);
    setMessageType('error');
  };

  const fetchProfileAndRelations = async (id) => {
    try {
      const userRes = await API.get(`/getUser?id=${id}`);
      const relRes = await API.get(`/getAncestors?id=${id}`);
      setProfile(userRes.data);
      setRelative(relRes.data);
    } catch (error) {
      handleApiError(error, 'Failed to load profile or relations.');
    }
  };

  const fetchInitialData = async () => {
    try {
      const id = getUserId();
      const relTypes = await API.get(`/getRelationTypes`);
      setRelationTypes(relTypes.data);
      await fetchProfileAndRelations(id);
    } catch (error) {
      handleApiError(error);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const refreshMyFamily = async () => {
    try {
      const loggedInUserId = getUserId();
      const [userRes, relRes] = await Promise.all([
        API.get(`/getUser?id=${loggedInUserId}`),
        API.get(`/getAncestors?id=${loggedInUserId}`)
      ]);
      setProfile(userRes.data);
      setRelative(relRes.data);
      setMessage('Profile refreshed successfully.');
      setMessageType('success');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      handleApiError(error, 'Failed to refresh profile or relations.');
    }
  };

  const handleDeleteRelation = async (relation) => {
    const [actualSourceId, actualTargetId] =
      relation.direction === 'REVERSE'
        ? [relation.targetId, relation.sourceId]
        : [relation.sourceId, relation.targetId];

    try {
      let relationId = relationTypes.find(rel => rel.name === relation.relationType)?.id;
      if (!relationId) {
        const res = await API.get('/getRelationTypes');
        setRelationTypes(res.data);
        relationId = res.data.find(rel => rel.name === relation.relationType)?.id;
      }

      await API.delete('/deleteAncestor', {
        data: {
          oldSourceId: actualSourceId,
          oldTargetId: actualTargetId,
          oldRelationId: relationId,
          newSourceId: actualSourceId,
          newTargetId: actualTargetId,
          newRelationId: relationId,
        },
      });

      setRelative(prev =>
        prev.filter(
          (rel) =>
            !(
              (rel.sourceId === actualSourceId && rel.targetId === actualTargetId) ||
              (rel.sourceId === actualTargetId && rel.targetId === actualSourceId)
            )
        )
      );

      setMessage('Relation deleted successfully.');
      setMessageType('success');
    } catch (error) {
      handleApiError(error, 'Failed to delete relation.');
    }
  };

  const handleUserClick = async (id) => {
    if (profile?.id === id) {
      setMessage('Already viewing this profile.');
      setMessageType('info');
      setTimeout(() => setMessage(''), 3000);
      return;
    }
    try {
      setHistoryStack((prev) => [...prev, profile]);
      await fetchProfileAndRelations(id);
    } catch (error) {
      handleApiError(error, 'Failed to load profile.');
    }
  };

  const handleGoBack = async () => {
    if (historyStack.length === 0) return;
    const prevProfile = historyStack[historyStack.length - 1];
    setHistoryStack(historyStack.slice(0, -1));
    setProfile(prevProfile);
    await fetchProfileAndRelations(prevProfile.id);
  };

  const navigateToTree = async () => {
    try {
      const res = await API.get(`/getAllUserRelations`);
      localStorage.setItem('userId', profile?.id);
      navigate('/family-tree', { state: { relative: res.data } });
    } catch (error) {
      handleApiError(error, 'Failed to load family tree.');
    }
  };

  const handleRelationSuccess = async (msg) => {
    setMessage(msg);
    setMessageType('success');
    if (editingRelation) {
      setRelative(prev =>
        prev.map(rel =>
          rel.id === editingRelation.id ? { ...rel, ...editingRelation } : rel
        )
      );
    } else {
      const updatedList = await API.get(`/getAncestors?id=${profile.id}`);
      setRelative(updatedList.data);
    }
    setEditingRelation(null);
    setShowSearch(false);
  };

  const handleEdit = (relation) => {
    setEditingRelation(relation);
    setShowSearch(true);
  };

  return profile ? (
    <div>
      <Header />
      <div className="container">
        {message && (
          <div
            style={{
              background: messageType === 'success' ? '#d4edda' : '#f8d7da',
              color: messageType === 'success' ? '#155724' : '#721c24',
              padding: '10px',
              borderRadius: '5px',
              marginBottom: '15px',
            }}
          >
            {message}
          </div>
        )}

        <div className="profile-page">
          <div className="left-panel" title={`Viewing profile of ${profile.firstName} ${profile.lastName}`}>
            <h3>{profile.firstName} {profile.lastName}</h3>

            {historyStack.length > 0 && (
              <div className="breadcrumb-trail">
                <strong>History: </strong>
                {historyStack.map((item, idx) => (
                  <span key={idx}>
                    {item.firstName} {item.lastName}{idx < historyStack.length - 1 ? ' > ' : ''}
                  </span>
                ))}
              </div>
            )}

            {editingProfile ? (
              <form
                className="edit-profile-form"
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await API.put('/updateUser', profile);
                    setMessage('Profile updated successfully!');
                    setMessageType('success');
                    setEditingProfile(false);
                  } catch (error) {
                    handleApiError(error, 'Failed to update profile.');
                  }
                }}
              >
                {[
                  'firstName', 'lastName', 'dob', 'dod', 'mobileNumber',
                  'gender', 'address1', 'village', 'state',
                  'district', 'nationality', 'pinCode', 'aadhar'
                ].map((field) => (
                  <div key={field}>
                    <label>{field.replace(/([A-Z])/g, ' $1')}:</label>
                    {field === 'gender' ? (
                      <select
                        value={profile.gender || ''}
                        onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
                      >
                        <option value="">Select</option>
                        <option value="MALE">Male</option>
                        <option value="FEMALE">Female</option>
                        <option value="OTHER">Other</option>
                      </select>
                    ) : (
                      <input
                        type={field.includes('date') ? 'date' : 'text'}
                        value={profile[field] || ''}
                        onChange={(e) => setProfile({ ...profile, [field]: e.target.value })}
                      />
                    )}
                  </div>
                ))}
                <div style={{ marginTop: '15px', display: 'flex', gap: '10px' }}>
                  <button type="submit" className="unified-button">💾 Save Profile</button>
                  <button
                    type="button"
                    className="unified-button cancel-button"
                    onClick={() => setEditingProfile(false)}
                  >
                    ❌ Cancel
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="profile-info">
                  {[
                    'id', 'email', 'firstName', 'lastName', 'gender',
                    'dob', 'mobileNumber', 'address1', 'village', 'state',
                    'district', 'nationality', 'pinCode', 'aadhar'
                  ].map((key) => {
                    const value = profile[key];
                    if (value === null || value === undefined || value === '') return null;
                    return (
                      <React.Fragment key={key}>
                        <b>{key.replace(/([A-Z])/g, ' $1')}:</b>
                        <span>{value}</span>
                      </React.Fragment>
                    );
                  })}
                </div>

                <button className="unified-button" onClick={() => setEditingProfile(true)}>
                  ✏️ Edit Profile
                </button>
              </>
            )}

            <button className="unified-button" onClick={() => setShowSearch(true)}>
              ➕ Add Your Relationships
            </button>

            {showSearch && (
              <RelationForm
                relative={relative}
                setMessage={setMessage}
                setMessageType={setMessageType}
                editingRelation={editingRelation}
                setEditingRelation={setEditingRelation}
                relationTypes={relationTypes}
                onCancel={() => setShowSearch(false)}
                onSuccess={() =>
                  handleRelationSuccess(editingRelation ? 'Relation updated successfully.' : 'Relation added successfully.')
                }
              />
            )}
          </div>

          <div className="right-panel">
            <RelationTable
              userId={getUserId()}
              relative={relative}
              onEdit={handleEdit}
              onDelete={handleDeleteRelation}
              onRefresh={refreshMyFamily}
              onHandleGoBack={handleGoBack}
              isBackDisabled={historyStack.length === 0}
              onShowTree={navigateToTree}
              onUserClick={handleUserClick}
              setMessage={setMessage}
              setMessageType={setMessageType}
            />
          </div>
        </div>
      </div>
    </div>
  ) : (
    <p>Please login again.</p>
  );
}

export default ViewProfile;
