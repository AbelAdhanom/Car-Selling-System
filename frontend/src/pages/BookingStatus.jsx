import { useState } from 'react';
import { Search, CheckCircle, XCircle, Clock, Calendar, Phone, Mail, AlertCircle } from 'lucide-react';
import './BookingStatus.css';

const BookingStatus = () => {
  const [bookingReference, setBookingReference] = useState('');
  const [phone, setPhone] = useState('');
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(true);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      
      // Normalize phone number before sending
      const normalizedPhone = phone.trim();
      
      console.log('Checking booking status:', { 
        reference: bookingReference, 
        phone: normalizedPhone 
      });

      const url = `${API_URL}/bookings/status?reference=${encodeURIComponent(bookingReference)}&phone=${encodeURIComponent(normalizedPhone)}`;
      console.log('API URL:', url);
      
      const response = await fetch(url);
      const data = await response.json();

      console.log('API Response:', data);

      if (!response.ok) {
        throw new Error(data.message || 'Booking not found');
      }

      // Save customer phone to localStorage for notifications
      localStorage.setItem('customerPhone', normalizedPhone);

      setBooking(data.data.booking);
      setShowForm(false);
    } catch (err) {
      console.error('Booking status error:', err);
      setError(err.message);
      setBooking(null);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setBooking(null);
    setShowForm(true);
    setBookingReference('');
    setPhone('');
    setError(null);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 0
    }).format(price);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Confirmed':
        return <CheckCircle size={48} className="status-icon-confirmed" />;
      case 'Rejected':
      case 'Cancelled':
        return <XCircle size={48} className="status-icon-rejected" />;
      case 'Pending':
      case 'Contacted':
        return <Clock size={48} className="status-icon-pending" />;
      default:
        return <AlertCircle size={48} className="status-icon-default" />;
    }
  };

  const getStatusMessage = (status) => {
    switch (status) {
      case 'Pending':
        return {
          title: 'Booking Received',
          message: 'Our team will review your request and contact you soon to confirm your appointment.'
        };
      case 'Contacted':
        return {
          title: 'We Called You',
          message: 'Our team has attempted to contact you. Please check your phone for missed calls or messages.'
        };
      case 'Confirmed':
        return {
          title: 'Appointment Confirmed!',
          message: 'Your appointment has been confirmed. We look forward to seeing you!'
        };
      case 'Reschedule Requested':
        return {
          title: 'Reschedule Requested',
          message: 'We need to reschedule your appointment. Please contact us to arrange a new time.'
        };
      case 'Completed':
        return {
          title: 'Appointment Completed',
          message: 'Thank you for visiting Abel Car Corner! We hope you had a great experience.'
        };
      case 'Rejected':
        return {
          title: 'Booking Declined',
          message: 'Unfortunately, we cannot process your booking at this time. Please contact us for more information.'
        };
      case 'Cancelled':
        return {
          title: 'Booking Cancelled',
          message: 'This booking has been cancelled.'
        };
      default:
        return {
          title: 'Status Unknown',
          message: 'Please contact us for more information about your booking.'
        };
    }
  };

  return (
    <div className="booking-status-page">
      <div className="container">
        <div className="status-header">
          <h1>Check Your Booking Status</h1>
          <p>Enter your booking reference and phone number to check your appointment status</p>
        </div>

        {showForm && (
          <div className="status-form-card">
            <form onSubmit={handleSubmit} className="status-form">
              <div className="form-group">
                <label htmlFor="reference">
                  <Search size={18} />
                  Booking Reference
                </label>
                <input
                  type="text"
                  id="reference"
                  value={bookingReference}
                  onChange={(e) => setBookingReference(e.target.value.toUpperCase())}
                  placeholder="e.g., BK2024123456"
                  className="form-input"
                  required
                />
                <small>You received this when you made your booking</small>
              </div>

              <div className="form-group">
                <label htmlFor="phone">
                  <Phone size={18} />
                  Phone Number
                </label>
                <input
                  type="tel"
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+251900000000"
                  className="form-input"
                  required
                />
                <small>The phone number you used when booking</small>
              </div>

              {error && (
                <div className="alert alert-error">
                  <AlertCircle size={20} />
                  {error}
                </div>
              )}

              <button type="submit" disabled={loading} className="btn btn-primary btn-lg">
                {loading ? (
                  <>
                    <div className="spinner-small"></div>
                    Checking...
                  </>
                ) : (
                  <>
                    <Search size={20} />
                    Check Status
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {booking && !showForm && (
          <div className="status-result">
            <div className="status-card">
              {getStatusIcon(booking.status)}
              
              <div className="status-content">
                <h2>{getStatusMessage(booking.status).title}</h2>
                <p className="status-message">{getStatusMessage(booking.status).message}</p>
                <span className={`status-badge status-${booking.status.toLowerCase().replace(' ', '-')}`}>
                  {booking.status}
                </span>
              </div>
            </div>

            <div className="booking-details-card">
              <h3>Booking Details</h3>
              
              <div className="detail-row">
                <span className="detail-label">Booking Reference:</span>
                <span className="detail-value booking-ref">{booking.booking_reference}</span>
              </div>

              <div className="detail-row">
                <span className="detail-label">Vehicle:</span>
                <span className="detail-value">{booking.make} {booking.model} ({booking.year})</span>
              </div>

              <div className="detail-row">
                <span className="detail-label">Price:</span>
                <span className="detail-value">{formatPrice(booking.price)}</span>
              </div>

              <div className="detail-row">
                <span className="detail-label">Booking Type:</span>
                <span className="detail-value">{booking.booking_type}</span>
              </div>

              <div className="detail-row">
                <span className="detail-label">Preferred Date:</span>
                <span className="detail-value">
                  <Calendar size={16} />
                  {formatDate(booking.preferred_date)}
                </span>
              </div>

              <div className="detail-row">
                <span className="detail-label">Preferred Time:</span>
                <span className="detail-value">
                  <Clock size={16} />
                  {booking.preferred_time}
                </span>
              </div>

              <div className="detail-row">
                <span className="detail-label">Booked On:</span>
                <span className="detail-value">{formatDate(booking.created_at)}</span>
              </div>

              {booking.admin_notes && (
                <div className="admin-notes">
                  <h4>Message from Abel Car Corner:</h4>
                  <p>{booking.admin_notes}</p>
                </div>
              )}
            </div>

            <div className="action-buttons">
              <button onClick={handleReset} className="btn btn-outline">
                Check Another Booking
              </button>
              <a href="tel:+251900097170" className="btn btn-secondary">
                <Phone size={18} />
                Call Us
              </a>
            </div>
          </div>
        )}

        <div className="help-section">
          <div className="help-section-header">
            <h3>Need Assistance?</h3>
            <p>Our customer support team is here to help you with any questions or concerns about your booking</p>
          </div>

          <div className="contact-table">
            <div className="contact-table-row">
              <div className="contact-table-cell label-cell">
                <Phone size={20} />
                <span>Phone Support</span>
              </div>
              <div className="contact-table-cell value-cell">
                <a href="tel:+251900097170" className="contact-value-link">
                  +251 900 097 170
                </a>
                <span className="availability-badge">Mon - Sat, 9 AM - 6 PM</span>
              </div>
            </div>

            <div className="contact-table-row">
              <div className="contact-table-cell label-cell">
                <Mail size={20} />
                <span>Email Support</span>
              </div>
              <div className="contact-table-cell value-cell">
                <a href="/contact" className="contact-value-link">
                  Send us a message
                </a>
                <span className="response-time">Response within 24 hours</span>
              </div>
            </div>

            <div className="contact-table-row">
              <div className="contact-table-cell label-cell">
                <Calendar size={20} />
                <span>Visit Showroom</span>
              </div>
              <div className="contact-table-cell value-cell">
                <span className="showroom-info">Abel Car Corner, Addis Ababa</span>
                <span className="showroom-hours">Open daily, appointments recommended</span>
              </div>
            </div>
          </div>
          
          {/* Debug helper - Remove in production */}
          <div style={{ marginTop: '2rem', padding: '1rem', background: '#f3f4f6', borderRadius: '8px', fontSize: '0.875rem' }}>
            <strong>🔧 Enable Notifications:</strong>
            <p style={{ margin: '0.5rem 0', color: '#6b7280' }}>
              To receive booking updates, check your booking status above. This saves your phone to enable notifications.
            </p>
            <button 
              onClick={() => {
                const phone = prompt('Enter your phone number to enable notifications:\n\nExample: +251994985413');
                if (phone) {
                  localStorage.setItem('customerPhone', phone);
                  alert('✅ Phone saved! Notifications enabled.\n\nRefresh the page and click the bell icon to see your notifications.');
                  window.location.reload();
                }
              }}
              style={{
                marginTop: '0.5rem',
                padding: '0.5rem 1rem',
                background: 'var(--accent)',
                color: 'var(--primary)',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600'
              }}
            >
              Manually Set Phone for Testing
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingStatus;
