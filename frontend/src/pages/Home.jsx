import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Shield, DollarSign, Clock, ArrowRight } from 'lucide-react';
import HeroSlider from '../components/HeroSlider';
import CarCard from '../components/CarCard';
import { carsAPI } from '../services/api';
import './Home.css';

const Home = () => {
  const [featuredCars, setFeaturedCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchFeaturedCars = async () => {
      try {
        setLoading(true);
        const response = await carsAPI.getFeatured(6);
        if (response?.data?.data?.cars) {
          setFeaturedCars(response.data.data.cars);
        } else {
          setFeaturedCars([]);
        }
        setError(null);
      } catch (err) {
        console.error('Error fetching featured cars:', err);
        setError('Failed to load featured cars');
        setFeaturedCars([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedCars();
  }, []);

  return (
    <div className="home">
      {/* Hero Slider */}
      <HeroSlider />

      {/* Featured Cars Section */}
      <section className="featured-section">
        <div className="container">
          <div className="section-header">
            <h2>Featured Vehicles</h2>
            <p>Discover our handpicked selection of quality cars</p>
          </div>

          {loading && (
            <div className="loading-container">
              <div className="spinner"></div>
            </div>
          )}

          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}

          {!loading && !error && featuredCars.length === 0 && (
            <div className="empty-state">
              <p>No featured cars available at the moment.</p>
              <Link to="/cars" className="btn btn-primary">
                View All Cars
              </Link>
            </div>
          )}

          {!loading && !error && featuredCars.length > 0 && (
            <>
              <div className="cars-grid">
                {featuredCars.map(car => (
                  <CarCard key={car.id} car={car} />
                ))}
              </div>

              <div className="section-footer">
                <Link to="/cars" className="btn btn-outline">
                  View All Cars
                  <ArrowRight size={20} />
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="why-choose-section">
        <div className="container">
          <div className="section-header">
            <h2>Why Choose Abel Car Corner</h2>
            <p>Your trusted partner in finding the perfect vehicle</p>
          </div>

          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <Shield size={40} />
              </div>
              <h3>Quality Assured</h3>
              <p>Every vehicle is carefully inspected and verified for quality and reliability.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <DollarSign size={40} />
              </div>
              <h3>Transparent Pricing</h3>
              <p>Clear, honest pricing with no hidden fees or surprises.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <Clock size={40} />
              </div>
              <h3>Fast Service</h3>
              <p>Quick response time and efficient service to get you on the road faster.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works-section">
        <div className="container">
          <div className="section-header">
            <h2>How It Works</h2>
            <p>Simple steps to find your dream car</p>
          </div>

          <div className="steps-container">
            <div className="step">
              <div className="step-number">1</div>
              <h3>Browse Cars</h3>
              <p>Explore our selection of quality vehicles and find the one that suits you.</p>
            </div>

            <div className="step">
              <div className="step-number">2</div>
              <h3>Contact Us</h3>
              <p>Get in touch with us about the car you're interested in.</p>
            </div>

            <div className="step">
              <div className="step-number">3</div>
              <h3>Visit & Inspect</h3>
              <p>Schedule a visit to inspect the vehicle and take it for a test drive.</p>
            </div>

            <div className="step">
              <div className="step-number">4</div>
              <h3>Drive Home</h3>
              <p>Complete the paperwork and drive home in your new car.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <h2>Ready to Find Your Perfect Car?</h2>
          <p>Browse our inventory or get in touch with us today</p>
          <div className="cta-actions">
            <Link to="/cars" className="btn btn-primary btn-lg">
              Browse All Cars
            </Link>
            <Link to="/contact" className="btn btn-outline btn-lg">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
