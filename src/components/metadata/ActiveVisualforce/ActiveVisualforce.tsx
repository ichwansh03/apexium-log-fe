import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../../shared/styles/MetadataViews.css';
import LoadingSpinner from '../../common/LoadingSpinner/LoadingSpinner';
import { useActiveVisualforce } from '../../../hooks/useActiveVisualforce';

const ActiveVisualforce: React.FC = () => {
  const {
    pages,
    loading,
    syncing,
    searchTerm,
    page,
    size,
    handleNextPage,
    handlePrevPage,
    handleSearchChange
  } = useActiveVisualforce();
  const navigate = useNavigate();

  if (loading && pages.length === 0) return (
    <LoadingSpinner
      message="Searching Visualforce pages..."
      description="Scanning Salesforce metadata for available Apex pages."
    />
  );

  return (
    <div className="page-container metadata-view-container">
      <div className="metadata-header">
        <h2>Active Visualforce Pages</h2>
      </div>

      <div className="search-container">
        <input
          type="text"
          placeholder="Search pages by name..."
          className="metadata-search-input"
          value={searchTerm}
          onChange={(e) => handleSearchChange(e.target.value)}
        />
      </div>

      <div className="table-wrapper">
        <table className="log-table">
          <thead>
            <tr>
              <th className="col-meta-name">Name</th>
              <th className="col-meta-api">API Version</th>
              <th className="col-meta-date">Last Modified</th>
              <th className="col-meta-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pages.map((apexPage) => (
              <tr key={apexPage.sfdcId}>
                <td className="entity-name">{apexPage.name}</td>
                <td>{apexPage.apiVersion}</td>
                <td>{apexPage.lastModifiedDate ? new Date(apexPage.lastModifiedDate).toLocaleDateString() : 'N/A'}</td>
                <td className="actions-cell">
                  <button
                    className="action-btn"
                    onClick={() => navigate(`/compare/ApexPage/${apexPage.sfdcId}`)}
                  >
                    Compare
                  </button>
                </td>
              </tr>
            ))}
            {pages.length === 0 && (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', padding: '20px' }}>
                  {syncing ? 'Syncing metadata from Salesforce...' : 'No Visualforce pages found'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <button className="pagination-btn" onClick={handlePrevPage} disabled={page === 0 || loading}>
          Previous
        </button>
        <span className="page-info">Page {page + 1}</span>
        <button className="pagination-btn" onClick={handleNextPage} disabled={pages.length < size || loading}>
          Next
        </button>
      </div>
    </div>
  );
};

export default ActiveVisualforce;
