// RelationList.js
import React from 'react';

function RelationList({ relations, onEdit, onDelete, onUserClick }) {
  return (
    <div className="relation-list">
      {relations.map((rel, idx) => (
        <div key={idx} className="relation-item">
          <span className="relation-name" onClick={() => onUserClick(rel.targetId)}>
            {rel.targetName}
          </span>
          <span className="relation-type">{rel.relationType}</span>
          <span className="relation-ancestor" onClick={() => onUserClick(rel.sourceId)}>
            {rel.sourceName}
          </span>
          <button onClick={() => onEdit(rel)}>Edit</button>
          <button onClick={() => onDelete(rel)} className="delete-btn">Delete</button>
        </div>
      ))}
    </div>
  );
}

export default RelationList;