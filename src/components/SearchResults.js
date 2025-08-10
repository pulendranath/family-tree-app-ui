// components/SearchResults.js
import React from 'react';

function SearchResults({ results, onSelect, direction = 'target' }) {
  return (
    <div className="search-results">
      {results.map((user) => (
        <div
          key={user.id}
          onClick={() => onSelect(user)}
          className="search-result-item"
        >
          {user.firstName} {user.lastName}
        </div>
      ))}
    </div>
  );
}

export default SearchResults;
