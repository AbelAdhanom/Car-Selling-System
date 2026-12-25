import { useState, useEffect } from 'react';
import { Search, DollarSign, Phone, MessageSquare, Eye, CheckCircle, XCircle, Plus, TrendingUp } from 'lucide-react';
import { dealsAPI, bookingsAPI, getImageUrl } from '../services/api';
import './Deals.css';

const Deals = () => {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    deal_status: '',
    payment_status: ''
  });
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [updateData, setUpdateData] = useState({
    proposed_price: '',
    agreed_price: '',
    deal_status: '',
    payment_status: '',
    payment_method: '',
    negotiation_notes: '',
    sale_date: ''
  });

  useEffect(() => {
    fetchDeals();
  }, [filters]);

  const fetchDeals = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.deal_status) params.deal_status = filters.deal_status;
      if (filters.payment_status) params.payment_status = filters.payment_status;

      const response = await dealsAPI.getAll(params);
      setDeals(response.data.data.deals || []);
      setError(null);
    } catch (err) {
      setError('Failed to load deals');
      console.error('Error fetching deals:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDeal = async (deal) => {
    try {
      const response = await dealsAPI.getById(deal.id);
      setSelectedDeal(response.data.data.deal);
      setUpdateData({
        proposed_price: response.data.data.deal.proposed_price || '',
        agreed_price: response.data.data.deal.agreed_price || '',
        deal_status: response.data.data.deal.deal_status,
        payment_status: response.data.data.deal.payment_status,
        payment_method: response.data.data.deal.payment_method || '',
        negotiation_notes: response.data.data.deal.negotiation_notes || '',
        sale_date: response.data.data.deal.sale_date || ''
      });
      setShowModal(true);
    } catch (err) {
      alert('Failed to load deal details');
    }
  };

  const handleUpdateDeal = async () => {
    if (!selectedDeal) return;

    try {
      setActionLoading(true);
      await dealsAPI.update(selectedDeal.id, updateData);
      alert('Deal updated successfully!');
      fetchDeals();
      setShowModal(false);
    } catch (err) {
      alert('Failed to update deal: ' + (err.response?.data?.message || err.message));
    } finally {
      setActionLoading(false);
    }
  };

  const handleCompleteSale = async () => {
    if (!selectedDeal) return;

    if (!updateData.agreed_price) {
      alert('Please enter an agreed price before completing the sale.');
      return;
    }

    if (!window.confirm(`Complete this sale for ${formatPrice(updateData.agreed_price)}? This will mark the vehicle as SOLD and cannot be easily undone.`)) {
      return;
    }

    try {
      setActionLoading(true);
      await dealsAPI.completeSale(selectedDeal.id, {
        sale_date: updateData.sale_date || new Date().toISOString().split('T')[0],
        payment_method: updateData.payment_method
      });
      alert('Sale completed successfully! Vehicle marked as SOLD.');
      fetchDeals();
      setShowModal(false);
    } catch (err) {
      alert('Failed to complete sale: ' + (err.response?.data?.message || err.message));
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelDeal = async () => {
    if (!selectedDeal) return;

    const reason = window.prompt('Please enter cancellation reason:');
    if (!reason) return;

    try {
      setActionLoading(true);
      await dealsAPI.cancel(selectedDeal.id, { cancelled_reason: reason });
      alert('Deal cancelled.');
      fetchDeals();
      setShowModal(false);
    } catch (err) {
      alert('Failed to cancel deal: ' + (err.response?.data?.message || err.message));
    } finally {
      setActionLoading(false);
    }
  };

  const formatPrice = (price) => {
    if (!price) return '-';
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 0
    }).format(price);
  };

  const getDealStatusColor = (status) => {
    const colors = {
      'New': 'info',
      'Contacted': 'info',
      'Negotiating': 'warning',
      'Deal Agreed': 'success',
      'Payment Pending': 'warning',
      'Completed': 'success',
      'Cancelled': 'danger',
      'On Hold': 'secondary'
    };
    return colors[status] || 'secondary';
  };

  const getPaymentStatusColor = (status) => {
    const colors = {
      'Not Started': 'secondary',
      'Pending': 'warning',
      'Partially Paid': 'warning',
      'Paid': 'success',
      'Refunded': 'danger'
    };
    return colors[status] || 'secondary';
  };

  return (
    <div className="deals-page">
      <div className="page-header">
        <div>
          <h1>Sales & Deals</h1>
          <p>Manage negotiations and complete vehicle sales</p>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search by name, phone, or deal reference..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="search-input"
          />
        </div>

        <select
          value={filters.deal_status}
          onChange={(e) => setFilters({ ...filters, deal_status: e.target.value })}
          className="filter-select"
        >
          <option value="">All Deal Statuses</option>
          <option value="New">New</option>
          <option value="Contacted">Contacted</option>
          <option value="Negotiating">Negotiating</option>
          <option value="Deal Agreed">Deal Agreed</option>
          <option value="Payment Pending">Payment Pending</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
          <option value="On Hold">On Hold</option>
        </select>

        <select
          value={filters.payment_status}
          onChange={(e) => setFilters({ ...filters, payment_status: e.target.value })}
          className="filter-select"
        >
          <option value="">All Payment Statuses</option>
          <option value="Not Started">Not Started</option>
          <option value="Pending">Pending</option>
          <option value="Partially Paid">Partially Paid</option>
          <option value="Paid">Paid</option>
        </select>
      </div>

      {/* Summary Cards */}
      <div className="summary-cards">
        <div className="summary-card">
          <div className="card-icon" style={{ backgroundColor: 'rgba(52, 152, 219, 0.2)', color: '#3498db' }}>
            <TrendingUp size={24} />
          </div>
          <div>
            <div className="card-value">{deals.filter(d => ['New', 'Contacted', 'Negotiating', 'Deal Agreed'].includes(d.deal_status)).length}</div>
            <div className="card-label">Active Deals</div>
          </div>
        </div>

        <div className="summary-card">
          <div className="card-icon" style={{ backgroundColor: 'rgba(241, 196, 15, 0.2)', color: '#f1c40f' }}>
            <DollarSign size={24} />
          </div>
          <div>
            <div className="card-value">{deals.filter(d => d.payment_status === 'Pending' || d.payment_status === 'Partially Paid').length}</div>
            <div className="card-label">Awaiting Payment</div>
          </div>
        </div>

        <div className="summary-card">
          <div className="card-icon" style={{ backgroundColor: 'rgba(46, 204, 113, 0.2)', color: '#2ecc71' }}>
            <CheckCircle size={24} />
          </div>
          <div>
            <div className="card-value">{deals.filter(d => d.deal_status === 'Completed').length}</div>
            <div className="card-label">Completed Sales</div>
          </div>
        </div>

        <div className="summary-card">
          <div className="card-icon" style={{ backgroundColor: 'rgba(212, 166, 74, 0.2)', color: '#D4A64A' }}>
            <DollarSign size={24} />
          </div>
          <div>
            <div className="card-value">
              {formatPrice(deals.filter(d => d.deal_status === 'Completed' && d.agreed_price).reduce((sum, d) => sum + parseFloat(d.agreed_price), 0))}
            </div>
            <div className="card-label">Total Sales Value</div>
          </div>
        </div>
      </div>

      {/* Deals Table */}
      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : deals.length === 0 ? (
        <div className="empty-state">
          <p>No deals found</p>
        </div>
      ) : (
        <div className="deals-table-container">
          <table className="deals-table">
            <thead>
              <tr>
                <th>Deal Ref</th>
                <th>Customer</th>
                <th>Vehicle</th>
                <th>Pricing</th>
                <th>Deal Status</th>
                <th>Payment</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {deals.map((deal) => (
                <tr key={deal.id}>
                  <td>
                    <span className="deal-ref">{deal.deal_reference}</span>
                    {deal.booking_reference && (
                      <span className="booking-link">From: {deal.booking_reference}</span>
                    )}
                  </td>
                  <td>
                    <div className="customer-info">
                      <strong>{deal.customer_name}</strong>
                      <span>{deal.customer_phone}</span>
                    </div>
                  </td>
                  <td>
                    <div className="vehicle-info">
                      <strong>{deal.make} {deal.model}</strong>
                      <span>{deal.year}</span>
                    </div>
                  </td>
                  <td>
                    <div className="pricing-info">
                      <div><small>Asking:</small> {formatPrice(deal.asking_price)}</div>
                      {deal.proposed_price && <div><small>Proposed:</small> {formatPrice(deal.proposed_price)}</div>}
                      {deal.agreed_price && <div className="agreed-price"><small>Agreed:</small> {formatPrice(deal.agreed_price)}</div>}
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge status-${getDealStatusColor(deal.deal_status)}`}>
                      {deal.deal_status}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge status-${getPaymentStatusColor(deal.payment_status)}`}>
                      {deal.payment_status}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        onClick={() => handleViewDeal(deal)}
                        className="btn-icon"
                        title="View & Edit"
                      >
                        <Eye size={18} />
                      </button>
                      <a
                        href={`tel:${deal.customer_phone}`}
                        className="btn-icon"
                        title="Call Customer"
                      >
                        <Phone size={18} />
                      </a>
                      <a
                        href={`https://wa.me/${deal.customer_phone.replace(/[^0-9]/g, '')}?text=Hello ${deal.customer_name}, regarding deal ${deal.deal_reference}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-icon"
                        title="WhatsApp"
                      >
                        <MessageSquare size={18} />
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Deal Details Modal */}
      {showModal && selectedDeal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowModal(false)}>×</button>

            <h2>Deal Management</h2>
            
            <div className="deal-header">
              <div>
                <h3>{selectedDeal.deal_reference}</h3>
                <p className="deal-subtitle">{selectedDeal.make} {selectedDeal.model} ({selectedDeal.year})</p>
              </div>
              <div className="deal-badges">
                <span className={`status-badge status-${getDealStatusColor(selectedDeal.deal_status)}`}>
                  {selectedDeal.deal_status}
                </span>
                <span className={`status-badge status-${getPaymentStatusColor(selectedDeal.payment_status)}`}>
                  {selectedDeal.payment_status}
                </span>
              </div>
            </div>

            <div className="modal-grid">
              <div className="modal-section">
                <h4>Customer Information</h4>
                <p><strong>Name:</strong> {selectedDeal.customer_name}</p>
                <p><strong>Phone:</strong> {selectedDeal.customer_phone}</p>
                {selectedDeal.customer_email && <p><strong>Email:</strong> {selectedDeal.customer_email}</p>}
                {selectedDeal.booking_reference && (
                  <p><strong>From Booking:</strong> {selectedDeal.booking_reference}</p>
                )}
              </div>

              <div className="modal-section">
                <h4>Vehicle Details</h4>
                <p><strong>Vehicle:</strong> {selectedDeal.make} {selectedDeal.model} ({selectedDeal.year})</p>
                <p><strong>Current Status:</strong> {selectedDeal.availability}</p>
                <p><strong>Asking Price:</strong> {formatPrice(selectedDeal.asking_price)}</p>
              </div>
            </div>

            <div className="modal-section">
              <h4>Pricing & Negotiation</h4>
              <div className="form-grid">
                <div className="form-group">
                  <label>Proposed Price (ETB)</label>
                  <input
                    type="number"
                    value={updateData.proposed_price}
                    onChange={(e) => setUpdateData({ ...updateData, proposed_price: e.target.value })}
                    className="form-input"
                    placeholder="Customer's offer"
                  />
                </div>

                <div className="form-group">
                  <label>Agreed Price (ETB)</label>
                  <input
                    type="number"
                    value={updateData.agreed_price}
                    onChange={(e) => setUpdateData({ ...updateData, agreed_price: e.target.value })}
                    className="form-input"
                    placeholder="Final agreed price"
                  />
                </div>

                <div className="form-group">
                  <label>Deal Status</label>
                  <select
                    value={updateData.deal_status}
                    onChange={(e) => setUpdateData({ ...updateData, deal_status: e.target.value })}
                    className="form-select"
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Negotiating">Negotiating</option>
                    <option value="Deal Agreed">Deal Agreed</option>
                    <option value="Payment Pending">Payment Pending</option>
                    <option value="On Hold">On Hold</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Payment Status</label>
                  <select
                    value={updateData.payment_status}
                    onChange={(e) => setUpdateData({ ...updateData, payment_status: e.target.value })}
                    className="form-select"
                  >
                    <option value="Not Started">Not Started</option>
                    <option value="Pending">Pending</option>
                    <option value="Partially Paid">Partially Paid</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Payment Method</label>
                  <select
                    value={updateData.payment_method}
                    onChange={(e) => setUpdateData({ ...updateData, payment_method: e.target.value })}
                    className="form-select"
                  >
                    <option value="">Select method</option>
                    <option value="Cash">Cash</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Check">Check</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Sale Date</label>
                  <input
                    type="date"
                    value={updateData.sale_date}
                    onChange={(e) => setUpdateData({ ...updateData, sale_date: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Negotiation Notes</label>
                <textarea
                  value={updateData.negotiation_notes}
                  onChange={(e) => setUpdateData({ ...updateData, negotiation_notes: e.target.value })}
                  className="form-textarea"
                  rows="4"
                  placeholder="Record conversation details, customer concerns, negotiation progress..."
                ></textarea>
              </div>
            </div>

            {selectedDeal.negotiation_notes && (
              <div className="modal-section">
                <h4>Previous Notes</h4>
                <p className="previous-notes">{selectedDeal.negotiation_notes}</p>
              </div>
            )}

            <div className="modal-actions">
              <button
                onClick={handleUpdateDeal}
                disabled={actionLoading}
                className="btn btn-primary"
              >
                Save Changes
              </button>

              {selectedDeal.deal_status !== 'Completed' && selectedDeal.deal_status !== 'Cancelled' && (
                <button
                  onClick={handleCompleteSale}
                  disabled={actionLoading || !updateData.agreed_price}
                  className="btn btn-success"
                  title={!updateData.agreed_price ? 'Enter agreed price first' : ''}
                >
                  <CheckCircle size={18} />
                  Complete Sale
                </button>
              )}

              {selectedDeal.deal_status !== 'Completed' && selectedDeal.deal_status !== 'Cancelled' && (
                <button
                  onClick={handleCancelDeal}
                  disabled={actionLoading}
                  className="btn btn-danger"
                >
                  <XCircle size={18} />
                  Cancel Deal
                </button>
              )}
            </div>

            {selectedDeal.deal_status === 'Completed' && (
              <div className="alert alert-success">
                <CheckCircle size={20} />
                <div>
                  <strong>Sale Completed</strong>
                  <p>This vehicle has been marked as SOLD. Sale date: {selectedDeal.sale_date || 'Not recorded'}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Deals;
