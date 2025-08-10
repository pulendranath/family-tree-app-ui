import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './RelationTable.css';

function RelationTable({
  userId,
  relative = [],
  onEdit,
  onDelete,
  onRefresh,
  onHandleGoBack,
  isBackDisabled,
  onShowTree,
  onUserClick,
}) {
  const hasRelations = relative.length > 0;

  return (
    <div className="relation-table">
      <div className="relation-actions">
  <button className="unified-button" onClick={onRefresh}>
    🔄 <span>Refresh</span>
  </button>
  <button className="unified-button" onClick={onShowTree}>
    🌳 <span>View Tree</span>
  </button>
  <button className="unified-button" onClick={onHandleGoBack} disabled={isBackDisabled}>
    ⬅️ <span>Back</span>
  </button>
</div>


      {hasRelations ? (
        <>
          <h2>Family Relationships</h2>
          <table>
            <thead>
              <tr>
                <th>Source</th>
                <th>Relation Type</th>
                <th>Target</th>
                <th>Actions</th>
              </tr>
            </thead>
            <motion.tbody
              key={relative.length}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <AnimatePresence>
                {relative.map((rel, index) => (
                  <motion.tr
                    key={`${rel.sourceId}-${rel.targetId}-${rel.relationType}-${index}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <td
                      onClick={() => rel.targetId && onUserClick(rel.targetId)}
                      style={{ cursor: 'pointer', color: 'blue' }}
                      title={rel.targetName || 'View profile'}
                    >
                      {rel.targetName || 'Unknown'}
                    </td>
                    <td>{rel.relationType || 'N/A'}</td>
                    <td
                      onClick={() => rel.sourceId && onUserClick(rel.sourceId)}
                      style={{ cursor: 'pointer', color: 'blue' }}
                      title={rel.sourceName || 'View profile'}
                    >
                      {rel.sourceName || 'Unknown'}
                    </td>
                    <td>
  <button className="unified-button small" onClick={() => onEdit(rel)}>✏️ Edit</button>
  <button className="unified-button small danger" onClick={() => onDelete(rel)} style={{ marginLeft: '5px' }}>
    🗑️ Delete
  </button>
</td>

                  </motion.tr>
                ))}
              </AnimatePresence>
            </motion.tbody>
          </table>
        </>
      ) : (
        <div className="empty-message">No relations found.</div>
      )}
    </div>
  );
}

export default RelationTable;
