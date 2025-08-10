// RelationForm.js
import React, { useState, useEffect, useRef } from 'react';
import API from '../services/api';

function RelationForm({
  relative,
  setMessage,
  setMessageType,
  editingRelation,
  setEditingRelation,
  relationTypes,
  onCancel,
  onSuccess
}) {
  
  const [sourceSearch, setSourceSearch] = useState('');
  const [relatedSearch, setRelatedSearch] = useState('');
  const [sourceResults, setSourceResults] = useState([]);
  const [relatedResults, setRelatedResults] = useState([]);
  const [selectedSource, setSelectedSource] = useState(null);
  const [selectedRelated, setSelectedRelated] = useState(null);
  const [selectedRelation, setSelectedRelation] = useState('');
  const inputRef = useRef();

  useEffect(() => {
    if (editingRelation) {
      setSelectedSource({
        id: editingRelation.targetId,
        name: editingRelation.targetName || editingRelation.ancestor || '',
      });
      setSourceSearch(editingRelation.targetName || editingRelation.ancestor || '');

      setSelectedRelated({
        id: editingRelation.sourceId,
        name: editingRelation.sourceName || editingRelation.name || '',
      });
      setRelatedSearch(editingRelation.sourceName || editingRelation.name || '');

      const relId = relationTypes.find((r) => r.name === editingRelation.relationType)?.id;
      setSelectedRelation(relId || '');
    }
  }, [editingRelation, relationTypes]);

  const handleApiError = (error, fallback = 'Something went wrong.') => {
    const errorMsg = error?.response?.data?.error || error?.message || fallback;
    if (setMessage && setMessageType) {
      setMessage(errorMsg);
      setMessageType('error');
    } else {
      console.error('Message:', errorMsg);
    }
  };

  const searchUsers = async (query, setter) => {
    if (!query) {
      setter([]);
      return;
    }
    try {
      const res = await API.get(`/search?name=${query}&page=0&size=5`);
      const users = res.data.content || res.data;
      const formatted = users.map((u) => ({
        id: u.id,
        name: `${u.firstName || ''} ${u.lastName || ''}`.trim(),
      }));
      setter(formatted);
    } catch {
      setter([]);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => searchUsers(sourceSearch, setSourceResults), 300);
    return () => clearTimeout(timeout);
  }, [sourceSearch]);

  useEffect(() => {
    const timeout = setTimeout(() => searchUsers(relatedSearch, setRelatedResults), 300);
    return () => clearTimeout(timeout);
  }, [relatedSearch]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedSource || !selectedRelated || !selectedRelation) {
      setMessage('Please fill in all fields.');
      setMessageType('error');
      return;
    }

    const payload = {
      oldSourceId: editingRelation?.sourceId,
      oldTargetId: editingRelation?.targetId,
      oldRelationId: relationTypes.find(r => r.name === editingRelation?.relationType)?.id,
      newSourceId: selectedRelated.id,
      newTargetId: selectedSource.id,
      newRelationId: selectedRelation,
    };

    try {
      if (editingRelation) {
        await API.put('/updateAncestor', payload);
        setMessage('Relation updated successfully.');
        setMessageType('success');
      } else {
        await API.post('/addAncestor', payload);
        setMessage('Relation added successfully.');
        setMessageType('success');
      }

      if (onSuccess) await onSuccess();
      resetForm();
    } catch (error) {
      handleApiError(error, 'Failed to save relation.');
    }
  };

  const resetForm = () => {
    setSourceSearch('');
    setRelatedSearch('');
    setSelectedSource(null);
    setSelectedRelated(null);
    setSelectedRelation('');
    setSourceResults([]);
    setRelatedResults([]);
    setEditingRelation(null);
    inputRef.current?.focus();
  };

  return (
    <form onSubmit={handleSubmit} className="relation-form">
      <div className="autocomplete-wrapper">
        <input
          ref={inputRef}
          type="text"
          placeholder="Search source user..."
          value={selectedSource?.name || sourceSearch}
          onChange={(e) => {
            setSelectedSource(null);
            setSourceSearch(e.target.value);
          }}
        />
        {sourceResults.length > 0 && !selectedSource && (
          <ul className="autocomplete-list">
            {sourceResults.map(user => (
              <li key={user.id} onClick={() => {
                setSelectedSource(user);
                setSourceSearch(user.name);
                setSourceResults([]);
              }}>
                {user.name}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="autocomplete-wrapper">
        <input
          type="text"
          placeholder="Search related user..."
          value={selectedRelated?.name || relatedSearch}
          onChange={(e) => {
            setSelectedRelated(null);
            setRelatedSearch(e.target.value);
          }}
        />
        {relatedResults.length > 0 && !selectedRelated && (
          <ul className="autocomplete-list">
            {relatedResults.map(user => (
              <li key={user.id} onClick={() => {
                setSelectedRelated(user);
                setRelatedSearch(user.name);
                setRelatedResults([]);
              }}>
                {user.name}
              </li>
            ))}
          </ul>
        )}
      </div>

      <select
        value={selectedRelation}
        onChange={(e) => setSelectedRelation(e.target.value)}
        required
      >
        <option value="">Select Relation</option>
        {relationTypes.map(rel => (
          <option key={rel.id} value={rel.id}>{rel.name}</option>
        ))}
      </select>

      <div className="form-buttons">
        <button type="submit">{editingRelation ? 'Update Relation' : 'Add Relation'}</button>
        <button
          type="button"
          onClick={() => {
            resetForm();
            onCancel?.();
          }}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default RelationForm;
