import { useState, useEffect } from 'react';
import { Search, Trash2, Eye } from 'lucide-react';
import { inquiriesAPI } from '../services/api';
import './Inquiries.css';

const Inquiries = () => {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ show: false, inquiry: null });
  
  const [filters, setFilters] = useState({
    search: '',
    status: ''
  });

  useEffect(() => {
    fetchInquiries();
  }, [filters]);

  const fetchInquiries = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.status) params.status = filters.status;

      const response = await inquiriesAPI.getAll(params);
      setInquiries(response.data.data.inquiries);
      setError(null);
    } catch (err) {
      setError('Failed to load inquiries');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (inquiryId, newStatus) => {
    try {
      await inquiriesAPI.updateStatus(inquiryId, newStatus);
      fetchInquiries();
    } catch (err) {
      setError('Failed to update status');
      console.error(err);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.inquiry) return;

    try {
      await inquiriesAPI.delete(deleteModal.inquiry.id);
      setDeleteModal({ show: false, inquiry: null });
      fetchInquiries();
    } catch (err) {
      setError('Failed to delete inquiry');
      console.error(err);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'New': return 'info';
      case 'Contacted': return 'warning';
      case 'Closed': return 'success';
      default: return 'info';
    }
  };

  return (
    <div className="inquiries-page">
      <div className="page-header">
        <div>
          <h1>Customer Inquiries</h1>
          <p>Manage customer contacts and inquiries</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Filters */}
      <div className="filters-bar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by name, phone, email..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="form-input"
          />
        </div>
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          className="form-select"
        >
          <option value="">All Status</option>
          <option value="New">New</option>
          <option value="Contacted">Contacted</option>
          <option value="Closed">Closed</option>
        </select>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
      ) : inquiries.length === 0 ? (
        <div className="empty-state">
          <p>No inquiries found.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Contact</th>
                <th>Car</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {inquiries.map((inquiry) => (
                <tr key={inquiry.id}>
                  <td><strong>{inquiry.customer_name}</strong></td>
                  <td>
                    <div>{inquiry.phone}</div>
                    {inquiry.email && (
                      <div className="text-muted" style={{ fontSize: '0.875rem' }}>
                        {inquiry.email}
                      </div>
                    )}
                  </td>
                  <td>
                    {inquiry.make && inquiry.model ? (
                      <span>{inquiry.make} {inquiry.model} ({inquiry.year})</span>
                    ) : (
                      <span className="text-muted">General Inquiry</span>
                    )}
                  </td>
                  <td>
                    <select
                      value={inquiry.status}
                      onChange={(e) => handleStatusChange(inquiry.id, e.target.value)}
                      className={`form-select badge badge-${getStatusColor(inquiry.status)}`}
                      style={{ 
                        fontSize: '0.875rem', 
                        padding: '0.5rem',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </td>
                  <td>{new Date(inquiry.created_at).toLocaleDateString()}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        onClick={() => setSelectedInquiry(inquiry)}
                        className="btn btn-sm btn-outline"
                        title="View details"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => setDeleteModal({ show: true, inquiry })}
                        className="btn btn-sm btn-danger"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* View Details Modal */}
      {selectedInquiry && (
        <div className="modal-overlay" onClick={() => setSelectedInquiry(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Inquiry Details</h3>
              <button className="modal-close" onClick={() => setSelectedInquiry(null)}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="inquiry-details">
                <div className="detail-row">
                  <strong>Customer:</strong>
                  <span>{selectedInquiry.customer_name}</span>
                </div>
                <div className="detail-row">
                  <strong>Phone:</strong>
                  <span>
                    <a href={`tel:${selectedInquiry.phone}`}>{selectedInquiry.phone}</a>
                  </span>
                </div>
                {selectedInquiry.email && (
                  <div className="detail-row">
                    <strong>Email:</strong>
                    <span>
                      <a href={`mailto:${selectedInquiry.email}`}>{selectedInquiry.email}</a>
                    </span>
                  </div>
                )}
                {selectedInquiry.make && selectedInquiry.model && (
                  <div className="detail-row">
                    <strong>Car:</strong>
                    <span>{selectedInquiry.make} {selectedInquiry.model} ({selectedInquiry.year})</span>
                  </div>
                )}
                <div className="detail-row">
                  <strong>Status:</strong>
                  <span className={`badge badge-${getStatusColor(selectedInquiry.status)}`}>
                    {selectedInquiry.status}
                  </span>
                </div>
                <div className="detail-row">
                  <strong>Date:</strong>
                  <span>{new Date(selectedInquiry.created_at).toLocaleString()}</span>
                </div>
                <div className="detail-row full-width">
                  <strong>Message:</strong>
                  <p className="inquiry-message">{selectedInquiry.message}</p>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-outline"
                onClick={() => setSelectedInquiry(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.show && (
        <div className="modal-overlay" onClick={() => setDeleteModal({ show: false, inquiry: null })}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Confirm Delete</h3>
              <button
                className="modal-close"
                onClick={() => setDeleteModal({ show: false, inquiry: null })}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <p>
                Are you sure you want to delete the inquiry from{' '}
                <strong>{deleteModal.inquiry.customer_name}</strong>?
              </p>
              <p className="text-muted">This action cannot be undone.</p>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-outline"
                onClick={() => setDeleteModal({ show: false, inquiry: null })}
              >
                Cancel
              </button>
              <button className="btn btn-danger" onClick={handleDelete}>
                Delete Inquiry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inquiries;
