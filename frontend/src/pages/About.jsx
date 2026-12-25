import { Car, Shield, Users, Award } from 'lucide-react';
import './About.css';

const About = () => {
  return (
    <div className="about-page">
      <div className="container">
        <div className="page-header">
          <h1>About Abel Car Corner</h1>
          <p>Your trusted partner in finding the perfect vehicle</p>
        </div>

        <div className="about-content">
          <div className="about-intro">
            <div className="about-logo">
              <Car size={64} />
            </div>
            <h2>Abel Car Corner</h2>
            <p className="tagline">Car Selling</p>
            <p className="intro-text">
              Abel Car Corner is your trusted partner in finding the perfect vehicle in Mekelle, Tigray, Ethiopia. 
              We offer a wide selection of quality cars with transparent pricing and excellent customer service.
            </p>
          </div>

          <div className="values-grid">
            <div className="value-card">
              <div className="value-icon">
                <Shield size={40} />
              </div>
              <h3>Quality Assured</h3>
              <p>
                Every vehicle in our inventory is carefully inspected and verified to ensure quality and reliability. 
                We stand behind every car we sell.
              </p>
            </div>

            <div className="value-card">
              <div className="value-icon">
                <Users size={40} />
              </div>
              <h3>Customer Focused</h3>
              <p>
                Our customers are at the heart of everything we do. We provide personalized service and support 
                throughout your car buying journey.
              </p>
            </div>

            <div className="value-card">
              <div className="value-icon">
                <Award size={40} />
              </div>
              <h3>Trusted Service</h3>
              <p>
                With transparent pricing and honest dealings, we've built a reputation for trustworthiness in 
                the Mekelle automotive community.
              </p>
            </div>
          </div>

          <div className="about-details">
            <div className="detail-section">
              <h3>Our Mission</h3>
              <p>
                To provide quality vehicles and exceptional customer service to the people of Mekelle and surrounding areas. 
                We believe in building long-term relationships with our customers based on trust and satisfaction.
              </p>
            </div>

            <div className="detail-section">
              <h3>Why Choose Us</h3>
              <ul>
                <li>Wide selection of quality vehicles</li>
                <li>Transparent and competitive pricing</li>
                <li>Professional and courteous service</li>
                <li>Thorough vehicle inspections</li>
                <li>Fast response and efficient service</li>
                <li>Local expertise and knowledge</li>
              </ul>
            </div>

            <div className="detail-section">
              <h3>Contact Information</h3>
              <div className="contact-info-box">
                <p><strong>Owner:</strong> Abel Adhanom</p>
                <p><strong>Phone:</strong> <a href="tel:+251900097170">+251 900 097 170</a></p>
                <p><strong>Location:</strong> Mekelle, Tigray, Ethiopia</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
