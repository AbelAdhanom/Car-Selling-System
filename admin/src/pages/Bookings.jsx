import { useState, useEffect } from 'react';
import { Search, Filter, Phone, MessageSquare, Eye, CheckCircle, X } from 'lucide-react';
import { bookingsAPI, dealsAPI } from '../services/api';
import './Bookings.css';

const Bookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    bookingType: ''
  });
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchBookings();
  }, [filters]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.status) params.status = filters.status;
      if (filters.bookingType) params.bookingType = filters.bookingType;

      const response = await bookingsAPI.getAll(params);
      setBookings(response.data.data.bookings || []);
      setError(null);
    } catch (err) {
      setError('Failed to load bookings');
      console.error('Error fetching bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, status, admin_notes = '') => {
    try {
      setActionLoading(true);
      await bookingsAPI.updateStatus(id, { status, admin_notes });
      fetchBookings();
      if (selectedBooking && selectedBooking.id === id) {
        setShowModal(false);
        setSelectedBooking(null);
      }
    } catch (err) {
      alert('Failed to update status: ' + (err.response?.data?.message || err.message));
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateDeal = async (booking) => {
    try {
      setActionLoading(true);
      const dealData = {
        booking_id: booking.id,
        car_id: booking.car_id,
        customer_name: booking.customer_name,
        customer_phone: booking.phone,
        customer_email: booking.email
      };
      
      const response = await dealsAPI.create(dealData);
      alert(`Deal created successfully! Reference: ${response.data.data.deal_reference}`);
      fetchBookings();
      setShowModal(false);
    } catch (err) {
      alert('Failed to create deal: ' + (err.response?.data?.message || err.message));
    } finally {
      setActionLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 0
    }).format(price);
  };

  const getStatusColor = (status) => {
    const colors = {
      'Pending': 'warning',
      'Contacted': 'info',
      'Confirmed': 'success',
      'Reschedule Requested': 'warning',
      'Completed': 'success',
      'Cancelled': 'danger',
      'Rejected': 'danger'
    };
    return colors[status] || 'secondary';
  };

  return (
    <div className="bookings-page">
      <div className="page-header">
        <h1>Customer Bookings</h1>
        <p>Manage test drive requests and purchase inquiries</p>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search by name, phone, or reference..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="search-input"
          />
        </div>

        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          className="filter-select"
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Contacted">Contacted</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Reschedule Requested">Reschedule Requested</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
          <option value="Rejected">Rejected</option>
        </select>

        <select
          value={filters.bookingType}
          onChange={(e) => setFilters({ ...filters, bookingType: e.target.value })}
          className="filter-select"
        >
          <option value="">All Types</option>
          <option value="Test Drive">Test Drive</option>
          <option value="Purchase Inquiry">Purchase Inquiry</option>
          <option value="Inspection">Inspection</option>
          <option value="General">General</option>
        </select>
      </div>

      {/* Bookings Table */}
      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <p>No bookings found</p>
        </div>
      ) : (
        <div className="bookings-table-container">
          <table className="bookings-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Customer</th>
                <th>Vehicle</th>
                <th>Type</th>
                <th>Date & Time</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td>
                    <span className="booking-ref">{booking.booking_reference}</span>
                  </td>
                  <td>
                    <div className="customer-info">
                      <strong>{booking.customer_name}</strong>
                      <span>{booking.phone}</span>
                    </div>
                  </td>
                  <td>
                    <div className="vehicle-info">
                      <strong>{booking.make} {booking.model}</strong>
                      <span>{booking.year} • {formatPrice(booking.price)}</span>
                    </div>
                  </td>
                  <td>
                    <span className="booking-type">{booking.booking_type}</span>
                  </td>
                  <td>
                    <div className="datetime-info">
                      <span>{new Date(booking.preferred_date).toLocaleDateString()}</span>
                      <span>{booking.preferred_time}</span>
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge status-${getStatusColor(booking.status)}`}>
                      {booking.status}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        onClick={() => {
                          setSelectedBooking(booking);
                          setShowModal(true);
                        }}
                        className="btn-icon"
                        title="View Details"
                      >
                        <Eye size={18} />
                      </button>
                      <a
                        href={`tel:${booking.phone}`}
                        className="btn-icon"
                        title="Call Customer"
                      >
                        <Phone size={18} />
                      </a>
                      <a
                        href={`https://wa.me/${booking.phone.replace(/[^0-9]/g, '')}?text=Hello ${booking.customer_name}, regarding booking ${booking.booking_reference}`}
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

      {/* Booking Details Modal */}
      {showModal && selectedBooking && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowModal(false)}>
              <X size={24} />
            </button>

            <h2>Booking Details</h2>
            
            <div className="modal-section">
              <h3>Reference: {selectedBooking.booking_reference}</h3>
              <span className={`status-badge status-${getStatusColor(selectedBooking.status)}`}>
                {selectedBooking.status}
              </span>
            </div>

            <div className="modal-section">
              <h4>Customer Information</h4>
              <p><strong>Name:</strong> {selectedBooking.customer_name}</p>
              <p><strong>Phone:</strong> {selectedBooking.phone}</p>
              {selectedBooking.email && <p><strong>Email:</strong> {selectedBooking.email}</p>}
            </div>

            <div className="modal-section">
              <h4>Vehicle</h4>
              <p><strong>{selectedBooking.make} {selectedBooking.model}</strong> ({selectedBooking.year})</p>
              <p>{formatPrice(selectedBooking.price)}</p>
            </div>

            <div className="modal-section">
              <h4>Appointment</h4>
              <p><strong>Type:</strong> {selectedBooking.booking_type}</p>
              <p><strong>Date:</strong> {new Date(selectedBooking.preferred_date).toLocaleDateString()}</p>
              <p><strong>Time:</strong> {selectedBooking.preferred_time}</p>
            </div>

            {selectedBooking.message && (
              <div className="modal-section">
                <h4>Customer Message</h4>
                <p>{selectedBooking.message}</p>
              </div>
            )}

            {selectedBooking.admin_notes && (
              <div className="modal-section">
                <h4>Admin Notes</h4>
                <p>{selectedBooking.admin_notes}</p>
              </div>
            )}

            <div className="modal-actions">
              {selectedBooking.status === 'Pending' && (
                <>
                  <button
                    onClick={() => handleUpdateStatus(selectedBooking.id, 'Contacted')}
                    disabled={actionLoading}
                    className="btn btn-primary"
                  >
                    Mark as Contacted
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(selectedBooking.id, 'Confirmed')}
                    disabled={actionLoading}
                    className="btn btn-success"
                  >
                    Confirm Appointment
                  </button>
                </>
              )}

              {selectedBooking.status === 'Contacted' && (
                <button
                  onClick={() => handleUpdateStatus(selectedBooking.id, 'Confirmed')}
                  disabled={actionLoading}
                  className="btn btn-success"
                >
                  Confirm Appointment
                </button>
              )}

              {(selectedBooking.status === 'Confirmed' || selectedBooking.status === 'Contacted') && (
                <button
                  onClick={() => handleCreateDeal(selectedBooking)}
                  disabled={actionLoading}
                  className="btn btn-accent"
                >
                  Create Deal
                </button>
              )}

              {selectedBooking.status !== 'Cancelled' && selectedBooking.status !== 'Rejected' && (
                <button
                  onClick={() => handleUpdateStatus(selectedBooking.id, 'Cancelled')}
                  disabled={actionLoading}
                  className="btn btn-danger"
                >
                  Cancel Booking
                </button>
              )}
            </div>

            <div className="customer-note-section">
              <p className="note-tip">
                💡 <strong>Tip:</strong> Customers can track their booking status online. Any notes you add here will be visible to them!
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Bookings;
