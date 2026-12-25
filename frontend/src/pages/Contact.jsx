import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Phone, MapPin, MessageSquare, Send } from 'lucide-react';
import { inquiriesAPI, carsAPI } from '../services/api';
import './Contact.css';

const Contact = () => {
  const [searchParams] = useSearchParams();
  const carId = searchParams.get('car');

  const [formData, setFormData] = useState({
    customer_name: '',
    phone: '',
    email: '',
    car_id: carId || '',
    message: ''
  });

  const [carInfo, setCarInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (carId) {
      fetchCarInfo();
      setFormData(prev => ({ ...prev, car_id: carId }));
    }
  }, [carId]);

  const fetchCarInfo = async () => {
    try {
      const response = await carsAPI.getById(carId);
      if (response?.data?.data?.car) {
        setCarInfo(response.data.data.car);
      }
    } catch (err) {
      console.error('Failed to fetch car info:', err);
      setCarInfo(null);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear errors when user starts typing
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.customer_name || !formData.phone || !formData.message) {
      setError('Please fill in all required fields.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      await inquiriesAPI.create(formData);
      
      setSuccess(true);
      setFormData({
        customer_name: '',
        phone: '',
        email: '',
        car_id: carId || '',
        message: ''
      });

      // Scroll to success message
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send inquiry. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const whatsappNumber = '251900097170'; // Remove + and spaces
  const whatsappLink = `https://wa.me/${whatsappNumber}`;

  return (
    <div className="contact-page">
      <div className="container">
        <div className="page-header">
          <h1>Contact Us</h1>
          <p>Get in touch with Abel Car Corner</p>
        </div>

        {success && (
          <div className="alert alert-success">
            <MessageSquare size={20} />
            Your inquiry has been submitted successfully! We will contact you soon.
          </div>
        )}

        <div className="contact-grid">
          {/* Contact Information */}
          <div className="contact-info">
            <h2>Abel Car Corner</h2>
            <p className="contact-tagline">Car Selling</p>

            <div className="contact-details">
              <div className="contact-item">
                <div className="contact-icon">
                  <MapPin size={24} />
                </div>
                <div>
                  <h4>Location</h4>
                  <p>Mekelle, Tigray, Ethiopia</p>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon">
                  <Phone size={24} />
                </div>
                <div>
                  <h4>Phone</h4>
                  <p>
                    <a href="tel:+251900097170">+251 900 097 170</a>
                  </p>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon">
                  <MessageSquare size={24} />
                </div>
                <div>
                  <h4>WhatsApp</h4>
                  <p>
                    <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
                      Chat on WhatsApp
                    </a>
                  </p>
                </div>
              </div>
            </div>

            <div className="contact-owner">
              <h4>Owner</h4>
              <p>Abel Adhanom</p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="contact-form-container">
            <h2>Send us a Message</h2>
            
            {carInfo && (
              <div className="inquiry-car-info">
                <p className="inquiry-label">Inquiring about:</p>
                <p className="inquiry-car">{carInfo.make} {carInfo.model} ({carInfo.year})</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="contact-form">
              {error && (
                <div className="alert alert-error">
                  {error}
                </div>
              )}

              <div className="form-group">
                <label className="form-label">
                  Full Name <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="customer_name"
                  value={formData.customer_name}
                  onChange={handleChange}
                  className="form-input"
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Phone Number <span className="required">*</span>
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="form-input"
                  required
                  disabled={loading}
                  placeholder="+251..."
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="form-input"
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Message <span className="required">*</span>
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  className="form-textarea"
                  rows="6"
                  required
                  disabled={loading}
                  placeholder="Tell us about your inquiry..."
                ></textarea>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary btn-lg" 
                disabled={loading}
                style={{ width: '100%' }}
              >
                {loading ? (
                  <>
                    <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div>
                    Sending...
                  </>
                ) : (
                  <>
                    <Send size={20} />
                    Send Inquiry
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
