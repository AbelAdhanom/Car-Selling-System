import { Link } from 'react-router-dom';
import { Calendar, Gauge, Fuel, Cog, Eye, Phone } from 'lucide-react';
import { getImageUrl } from '../services/api';
import './CarCard.css';

const CarCard = ({ car }) => {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  const imageUrl = getImageUrl(car.primary_image);

  return (
    <div className="car-card">
      <div className="car-card-image-container">
        <img 
          src={imageUrl} 
          alt={`${car.make} ${car.model}`}
          className="car-card-image"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/400x300/0B1F3A/D4A64A?text=Car+Image';
          }}
        />
        <div className="car-card-badges">
          {car.is_featured && (
            <span className="badge badge-accent">Featured</span>
          )}
          {car.condition === 'New' && (
            <span className="badge badge-success">New</span>
          )}
          <span className={`badge badge-${car.availability === 'Available' ? 'success' : 'warning'}`}>
            {car.availability}
          </span>
        </div>
      </div>

      <div className="car-card-content">
        <h3 className="car-card-title">
          {car.make} {car.model}
        </h3>
        <p className="car-card-price">{formatPrice(car.price)}</p>

        <div className="car-card-specs">
          <div className="car-spec">
            <Calendar size={16} />
            <span>{car.year}</span>
          </div>
          {car.mileage && (
            <div className="car-spec">
              <Gauge size={16} />
              <span>{car.mileage.toLocaleString()} km</span>
            </div>
          )}
          <div className="car-spec">
            <Fuel size={16} />
            <span>{car.fuel_type}</span>
          </div>
          <div className="car-spec">
            <Cog size={16} />
            <span>{car.transmission}</span>
          </div>
        </div>

        {car.short_description && (
          <p className="car-card-description">{car.short_description}</p>
        )}

        <div className="car-card-actions">
          <Link to={`/cars/${car.id}`} className="btn btn-primary btn-sm">
            <Eye size={18} />
            View Details
          </Link>
          <Link to={`/contact?car=${car.id}`} className="btn btn-outline btn-sm">
            <Phone size={18} />
            Contact
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CarCard;
