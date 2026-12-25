import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Gauge, Fuel, Cog, Palette, Phone, MessageSquare, ChevronLeft, ChevronRight, Car } from 'lucide-react';
import CarCard from '../components/CarCard';
import BookingModal from '../components/BookingModal';
import { carsAPI, getImageUrl } from '../services/api';
import './CarDetails.css';

const CarDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [car, setCar] = useState(null);
  const [relatedCars, setRelatedCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showLightbox, setShowLightbox] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);

  useEffect(() => {
    fetchCarDetails();
    fetchRelatedCars();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  const fetchCarDetails = async () => {
    try {
      setLoading(true);
      const response = await carsAPI.getById(id);
      if (response?.data?.data?.car) {
        setCar(response.data.data.car);
        setError(null);
      } else {
        setError('Car not found.');
        setCar(null);
      }
    } catch (err) {
      setError('Car not found or failed to load.');
      setCar(null);
      console.error('Error fetching car details:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRelatedCars = async () => {
    try {
      const response = await carsAPI.getRelated(id, 4);
      if (response?.data?.data?.cars) {
        setRelatedCars(response.data.data.cars);
      } else {
        setRelatedCars([]);
      }
    } catch (err) {
      console.error('Failed to fetch related cars:', err);
      setRelatedCars([]);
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

  const images = car?.images || [];
  const hasImages = images.length > 0;

  const nextImage = () => {
    setSelectedImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setSelectedImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  if (error || !car) {
    return (
      <div className="container">
        <div className="empty-state" style={{ padding: '4rem 1.5rem' }}>
          <h2>Car Not Found</h2>
          <p>{error || 'The car you are looking for does not exist.'}</p>
          <Link to="/cars" className="btn btn-primary">
            <ArrowLeft size={20} />
            Back to Cars
          </Link>
        </div>
      </div>
    );
  }

  const selectedImage = hasImages ? images[selectedImageIndex] : null;

  return (
    <div className="car-details-page">
      <div className="container">
        <button onClick={() => navigate('/cars')} className="back-btn">
          <ArrowLeft size={20} />
          Back to Cars
        </button>

        <div className="car-details-grid">
          {/* Image Gallery */}
          <div className="image-section">
            <div className="main-image-container">
              <img
                src={getImageUrl(selectedImage?.image_path)}
                alt={`${car.make} ${car.model}`}
                className="main-image"
                onClick={() => setShowLightbox(true)}
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/800x600/0B1F3A/D4A64A?text=Car+Image';
                }}
              />
              {hasImages && images.length > 1 && (
                <>
                  <button className="image-nav prev" onClick={prevImage}>
                    <ChevronLeft size={24} />
                  </button>
                  <button className="image-nav next" onClick={nextImage}>
                    <ChevronRight size={24} />
                  </button>
                </>
              )}
            </div>

            {hasImages && images.length > 1 && (
              <div className="image-thumbnails">
                {images.map((img, index) => (
                  <img
                    key={img.id}
                    src={getImageUrl(img.image_path)}
                    alt={`Thumbnail ${index + 1}`}
                    className={`thumbnail ${index === selectedImageIndex ? 'active' : ''}`}
                    onClick={() => setSelectedImageIndex(index)}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/150x100/0B1F3A/D4A64A?text=Image';
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Car Information */}
          <div className="info-section">
            <div className="car-header">
              <h1>{car.make} {car.model}</h1>
              <p className="car-price">{formatPrice(car.price)}</p>
            </div>

            <div className="car-badges">
              {car.condition === 'New' && (
                <span className="badge badge-success">New</span>
              )}
              <span className={`badge badge-${car.availability === 'Available' ? 'success' : 'warning'}`}>
                {car.availability}
              </span>
              {car.is_featured && (
                <span className="badge badge-accent">Featured</span>
              )}
            </div>

            <div className="car-specs-grid">
              <div className="spec-item">
                <Calendar className="spec-icon" size={20} />
                <div>
                  <p className="spec-label">Year</p>
                  <p className="spec-value">{car.year}</p>
                </div>
              </div>

              {car.mileage && (
                <div className="spec-item">
                  <Gauge className="spec-icon" size={20} />
                  <div>
                    <p className="spec-label">Mileage</p>
                    <p className="spec-value">{car.mileage.toLocaleString()} km</p>
                  </div>
                </div>
              )}

              <div className="spec-item">
                <Fuel className="spec-icon" size={20} />
                <div>
                  <p className="spec-label">Fuel Type</p>
                  <p className="spec-value">{car.fuel_type}</p>
                </div>
              </div>

              <div className="spec-item">
                <Cog className="spec-icon" size={20} />
                <div>
                  <p className="spec-label">Transmission</p>
                  <p className="spec-value">{car.transmission}</p>
                </div>
              </div>

              {car.color && (
                <div className="spec-item">
                  <Palette className="spec-icon" size={20} />
                  <div>
                    <p className="spec-label">Color</p>
                    <p className="spec-value">{car.color}</p>
                  </div>
                </div>
              )}

              {car.engine_size && (
                <div className="spec-item">
                  <Cog className="spec-icon" size={20} />
                  <div>
                    <p className="spec-label">Engine</p>
                    <p className="spec-value">{car.engine_size}</p>
                  </div>
                </div>
              )}
            </div>

            {car.description && (
              <div className="car-description">
                <h3>Description</h3>
                <p>{car.description}</p>
              </div>
            )}

            <div className="contact-actions">
              {car.availability !== 'Sold' && (
                <button onClick={() => setShowBookingModal(true)} className="btn btn-primary btn-lg">
                  <Car size={20} />
                  Book This Car
                </button>
              )}
              <Link to={`/contact?car=${car.id}`} className="btn btn-secondary btn-lg">
                <MessageSquare size={20} />
                Contact Seller
              </Link>
              <a href="tel:+251900097170" className="btn btn-outline btn-lg">
                <Phone size={20} />
                Call Now
              </a>
            </div>
          </div>
        </div>

        {/* Related Cars */}
        {relatedCars.length > 0 && (
          <div className="related-cars">
            <h2>Similar Cars</h2>
            <div className="cars-grid">
              {relatedCars.map(relatedCar => (
                <CarCard key={relatedCar.id} car={relatedCar} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {showLightbox && hasImages && (
        <div className="lightbox" onClick={() => setShowLightbox(false)}>
          <button className="lightbox-close" onClick={() => setShowLightbox(false)}>×</button>
          <img
            src={getImageUrl(selectedImage?.image_path)}
            alt={`${car.make} ${car.model}`}
            onClick={(e) => e.stopPropagation()}
          />
          {images.length > 1 && (
            <>
              <button className="lightbox-nav prev" onClick={(e) => { e.stopPropagation(); prevImage(); }}>
                <ChevronLeft size={32} />
              </button>
              <button className="lightbox-nav next" onClick={(e) => { e.stopPropagation(); nextImage(); }}>
                <ChevronRight size={32} />
              </button>
            </>
          )}
        </div>
      )}

      {/* Booking Modal */}
      {showBookingModal && car && (
        <BookingModal
          car={car}
          onClose={() => setShowBookingModal(false)}
          onSuccess={() => {
            // Optionally refresh car data or show additional message
          }}
        />
      )}
    </div>
  );
};

export default CarDetails;
