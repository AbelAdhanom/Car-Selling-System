import { useState } from 'react';
import { X, Calendar, Clock, MessageSquare, User, Phone, Mail, CheckCircle } from 'lucide-react';
import './BookingModal.css';

const BookingModal = ({ car, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    customer_name: '',
    phone: '',
    email: '',
    booking_type: 'Test Drive',
    preferred_date: '',
    preferred_time: '',
    message: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [bookingDetails, setBookingDetails] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          car_id: car.id
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to submit booking');
      }

      // Save customer phone to localStorage for notifications
      localStorage.setItem('customerPhone', formData.phone);

      setSuccess(true);
      setBookingDetails(data.data.booking);
      
      if (onSuccess) {
        onSuccess(data.data.booking);
      }
    } catch (err) {
      setError(err.message);
      console.error('Booking error:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  // Get minimum date (today)
  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  if (success && bookingDetails) {
    return (
      <div className="booking-modal-overlay" onClick={onClose}>
        <div className="booking-modal success-modal" onClick={(e) => e.stopPropagation()}>
          <button className="modal-close" onClick={onClose}>
            <X size={24} />
          </button>

          <div className="success-content">
            <div className="success-icon">
              <CheckCircle size={64} />
            </div>
            <h2>Booking Confirmed!</h2>
            <p className="success-message">
              Your booking request has been successfully submitted.
            </p>

            <div className="booking-reference">
              <strong>Booking Reference:</strong>
              <span className="reference-code">{bookingDetails.booking_reference}</span>
            </div>

            <div className="booking-summary">
              <h3>Booking Details</h3>
              <div className="summary-item">
                <strong>Vehicle:</strong>
                <span>{bookingDetails.make} {bookingDetails.model} ({bookingDetails.year})</span>
              </div>
              <div className="summary-item">
                <strong>Price:</strong>
                <span>{formatPrice(bookingDetails.price)}</span>
              </div>
              <div className="summary-item">
                <strong>Booking Type:</strong>
                <span>{bookingDetails.booking_type}</span>
              </div>
              <div className="summary-item">
                <strong>Preferred Date:</strong>
                <span>{new Date(bookingDetails.preferred_date).toLocaleDateString()}</span>
              </div>
              <div className="summary-item">
                <strong>Preferred Time:</strong>
                <span>{bookingDetails.preferred_time}</span>
              </div>
              <div className="summary-item">
                <strong>Status:</strong>
                <span className="status-badge status-pending">{bookingDetails.status}</span>
              </div>
            </div>

            <div className="success-note">
              <p>
                Our team will review your request and contact you soon to confirm your appointment.
                Please keep your booking reference for future correspondence.
              </p>
              <p style={{ marginTop: '1rem', fontWeight: '600' }}>
                💡 Tip: You can check your booking status anytime at{' '}
                <a href="/booking-status" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>
                  Track My Booking
                </a>
              </p>
            </div>

            <button onClick={onClose} className="btn btn-primary btn-lg">
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-modal-overlay" onClick={onClose}>
      <div className="booking-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          <X size={24} />
        </button>

        <div className="modal-header">
          <h2>Book This Vehicle</h2>
          <div className="modal-car-info">
            <strong>{car.make} {car.model}</strong>
            <span>{car.year} • {formatPrice(car.price)}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="booking-form">
          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label className="form-label required">
                <User size={18} />
                Full Name
              </label>
              <input
                type="text"
                name="customer_name"
                value={formData.customer_name}
                onChange={handleChange}
                className="form-input"
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label required">
                <Phone size={18} />
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="form-input"
                placeholder="+251 900 000 000"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              <Mail size={18} />
              Email Address (Optional)
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="form-input"
              placeholder="your.email@example.com"
            />
          </div>

          <div className="form-group">
            <label className="form-label required">
              Booking Type
            </label>
            <select
              name="booking_type"
              value={formData.booking_type}
              onChange={handleChange}
              className="form-select"
              required
            >
              <option value="Test Drive">Request a Test Drive</option>
              <option value="Purchase Inquiry">Purchase Inquiry</option>
              <option value="Inspection">Vehicle Inspection</option>
              <option value="General">General Inquiry</option>
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label required">
                <Calendar size={18} />
                Preferred Date
              </label>
              <input
                type="date"
                name="preferred_date"
                value={formData.preferred_date}
                onChange={handleChange}
                className="form-input"
                min={getMinDate()}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label required">
                <Clock size={18} />
                Preferred Time
              </label>
              <input
                type="time"
                name="preferred_time"
                value={formData.preferred_time}
                onChange={handleChange}
                className="form-input"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              <MessageSquare size={18} />
              Additional Message (Optional)
            </label>
            <textarea
              name="message"
              value={formData.message}
              onChange={handleChange}
              className="form-textarea"
              rows="4"
              placeholder="Any special requirements or questions..."
            ></textarea>
          </div>

          <div className="form-actions">
            <button type="button" onClick={onClose} className="btn btn-outline">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn btn-primary">
              {loading ? 'Submitting...' : 'Submit Booking Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingModal;
