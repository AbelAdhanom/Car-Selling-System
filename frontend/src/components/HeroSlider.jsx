import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import './HeroSlider.css';

const HeroSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      id: 1,
      title: 'Welcome to Abel Car Corner',
      subtitle: 'Your Trusted Partner in Quality Vehicles',
      description: 'Discover premium cars with transparent pricing and excellent service in Mekelle, Ethiopia',
      image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1200&h=600&fit=crop', // BMW
      cta: 'Browse Cars',
      link: '/cars'
    },
    {
      id: 2,
      title: 'Quality You Can Trust',
      subtitle: 'Inspected & Verified Vehicles',
      description: 'Every vehicle undergoes rigorous inspection to ensure reliability, safety, and performance',
      image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&h=600&fit=crop', // Luxury car
      cta: 'View Inventory',
      link: '/cars'
    },
    {
      id: 3,
      title: 'Book Test Drives Online',
      subtitle: 'Experience Before You Buy',
      description: 'Schedule appointments and test drives directly through our website. Your convenience is our priority',
      image: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=1200&h=600&fit=crop', // Car interior/driving
      cta: 'Book Now',
      link: '/cars'
    },
    {
      id: 4,
      title: 'Transparent Pricing, No Surprises',
      subtitle: 'Honest Deals for Every Customer',
      description: 'Clear pricing with no hidden fees. What you see is what you get at Abel Car Corner',
      image: 'https://images.unsplash.com/photo-1542362567-b07e54358753?w=1200&h=600&fit=crop', // Handshake/deal
      cta: 'Contact Us',
      link: '/contact'
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000); // Change slide every 5 seconds

    return () => clearInterval(interval);
  }, [slides.length]);

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  const goToPrevious = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToNext = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  return (
    <div className="hero-slider">
      {/* Slides */}
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`slide ${index === currentSlide ? 'active' : ''} ${
            index === currentSlide - 1 || (currentSlide === 0 && index === slides.length - 1)
              ? 'prev'
              : ''
          } ${
            index === currentSlide + 1 || (currentSlide === slides.length - 1 && index === 0)
              ? 'next'
              : ''
          }`}
          style={{ backgroundImage: `url(${slide.image})` }}
        >
          <div className="slide-overlay"></div>
          <div className="container slide-content">
            <div className="slide-text">
              <h3 className="slide-subtitle">{slide.subtitle}</h3>
              <h1 className="slide-title">{slide.title}</h1>
              <p className="slide-description">{slide.description}</p>
              <Link to={slide.link} className="btn btn-primary btn-lg">
                <Search size={20} />
                {slide.cta}
              </Link>
            </div>
          </div>
        </div>
      ))}

      {/* Navigation Arrows */}
      <button className="slider-nav prev" onClick={goToPrevious} aria-label="Previous slide">
        <ChevronLeft size={32} />
      </button>
      <button className="slider-nav next" onClick={goToNext} aria-label="Next slide">
        <ChevronRight size={32} />
      </button>

      {/* Dots Indicator */}
      <div className="slider-dots">
        {slides.map((_, index) => (
          <button
            key={index}
            className={`dot ${index === currentSlide ? 'active' : ''}`}
            onClick={() => goToSlide(index)}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroSlider;
