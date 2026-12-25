import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Shield, DollarSign, Clock, ArrowRight } from 'lucide-react';
import './Home.css';

const Home = () => {
  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-overlay"></div>
        <div className="container hero-content">
          <h1 className="hero-title">Find Your Perfect Car at Abel Car Corner</h1>
          <p className="hero-subtitle">
            Quality vehicles with transparent pricing and excellent customer service in Mekelle, Ethiopia
          </p>
          <div className="hero-actions">
            <Link to="/cars" className="btn btn-primary btn-lg">
              <Search size={20} />
              Browse Cars
            </Link>
            <Link to="/contact" className="btn btn-secondary btn-lg">
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Cars Section */}
      <section className="featured-section">
        <div className="container">
          <div className="section-header">
            <h2>Featured Vehicles</h2>
            <p>Discover our handpicked selection of quality cars</p>
          </div>

          <div className="empty-state">
            <p>No cars available at the moment. Please check back soon!</p>
            <Link to="/contact" className="btn btn-primary">
              Contact Us
            </Link>
          </div>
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
