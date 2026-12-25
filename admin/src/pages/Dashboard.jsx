import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Car, MessageSquare, TrendingUp, Package, Calendar, DollarSign } from 'lucide-react';
import { dashboardAPI, getImageUrl } from '../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('Fetching dashboard stats...');
      const response = await dashboardAPI.getStats();
      console.log('Dashboard response:', response.data);
      setStats(response.data.data);
    } catch (err) {
      console.error('Dashboard error:', err);
      console.error('Error response:', err.response);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-error">
        {error}
      </div>
    );
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Welcome to Abel Car Corner Admin</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#DBEAFE' }}>
            <Car size={28} color="#1E40AF" />
          </div>
          <div className="stat-content">
            <p className="stat-label">Total Cars</p>
            <p className="stat-value">{stats.statistics.total_cars || 0}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#D1FAE5' }}>
            <TrendingUp size={28} color="#065F46" />
          </div>
          <div className="stat-content">
            <p className="stat-label">Available</p>
            <p className="stat-value">{stats.statistics.available_cars || 0}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#FEF3C7' }}>
            <DollarSign size={28} color="#92400E" />
          </div>
          <div className="stat-content">
            <p className="stat-label">Sold Cars</p>
            <p className="stat-value">{stats.statistics.sold_cars || 0}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#FEE2E2' }}>
            <MessageSquare size={28} color="#991B1B" />
          </div>
          <div className="stat-content">
            <p className="stat-label">New Inquiries</p>
            <p className="stat-value">{stats.statistics.new_inquiries || 0}</p>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        {/* Recent Cars */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Recent Cars</h2>
            <Link to="/cars" className="btn btn-outline btn-sm">View All</Link>
          </div>

          {stats.recentCars.length === 0 ? (
            <div className="empty-state">
              <p>No cars added yet</p>
              <Link to="/cars/new" className="btn btn-primary">Add New Car</Link>
            </div>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Car</th>
                    <th>Year</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Availability</th>
                    <th>Added</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentCars.map(car => (
                    <tr key={car.id}>
                      <td>
                        <img 
                          src={getImageUrl(car.primary_image)} 
                          alt={`${car.make} ${car.model}`}
                          className="table-image"
                          onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/60x40/0B1F3A/D4A64A?text=Car';
                          }}
                        />
                      </td>
                      <td>
                        <strong>{car.make} {car.model}</strong>
                      </td>
                      <td>{car.year}</td>
                      <td>{formatPrice(car.price)}</td>
                      <td>
                        <span className={`badge badge-${car.status === 'Published' ? 'success' : 'warning'}`}>
                          {car.status}
                        </span>
                      </td>
                      <td>
                        <span className={`badge badge-${car.availability === 'Available' ? 'success' : 'warning'}`}>
                          {car.availability}
                        </span>
                      </td>
                      <td>{new Date(car.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Inquiries */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Recent Inquiries</h2>
            <Link to="/inquiries" className="btn btn-outline btn-sm">View All</Link>
          </div>

          {stats.recentInquiries.length === 0 ? (
            <div className="empty-state">
              <p>No inquiries yet</p>
            </div>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Phone</th>
                    <th>Car</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentInquiries.map(inquiry => (
                    <tr key={inquiry.id}>
                      <td><strong>{inquiry.customer_name}</strong></td>
                      <td>{inquiry.phone}</td>
                      <td>
                        {inquiry.make && inquiry.model ? 
                          `${inquiry.make} ${inquiry.model} (${inquiry.year})` : 
                          'General Inquiry'
                        }
                      </td>
                      <td>
                        <span className={`badge badge-${
                          inquiry.status === 'New' ? 'info' : 
                          inquiry.status === 'Contacted' ? 'warning' : 'success'
                        }`}>
                          {inquiry.status}
                        </span>
                      </td>
                      <td>{new Date(inquiry.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
