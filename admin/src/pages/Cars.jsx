import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, Eye, Search } from 'lucide-react';
import { carsAPI, getImageUrl } from '../services/api';
import './Cars.css';

const Cars = () => {
  const navigate = useNavigate();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ show: false, car: null });
  
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    availability: ''
  });

  useEffect(() => {
    fetchCars();
  }, [filters]);

  const fetchCars = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.status) params.status = filters.status;
      if (filters.availability) params.availability = filters.availability;

      const response = await carsAPI.getAll(params);
      setCars(response.data.data.cars);
      setError(null);
    } catch (err) {
      setError('Failed to load cars');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.car) return;

    try {
      await carsAPI.delete(deleteModal.car.id);
      setDeleteModal({ show: false, car: null });
      fetchCars();
    } catch (err) {
      setError('Failed to delete car');
      console.error(err);
    }
  };

  const handleAvailabilityChange = async (carId, newAvailability) => {
    try {
      await carsAPI.updateAvailability(carId, newAvailability);
      fetchCars();
    } catch (err) {
      setError('Failed to update availability');
      console.error(err);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 0
    }).format(price);
  };

  return (
    <div className="cars-page">
      <div className="page-header">
        <div>
          <h1>Car Management</h1>
          <p>Manage your vehicle inventory</p>
        </div>
        <Link to="/cars/new" className="btn btn-primary">
          <Plus size={20} />
          Add New Car
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Filters */}
      <div className="filters-bar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by make, model, VIN..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="form-input"
          />
        </div>
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          className="form-select"
        >
          <option value="">All Status</option>
          <option value="Published">Published</option>
          <option value="Draft">Draft</option>
        </select>
        <select
          value={filters.availability}
          onChange={(e) => setFilters({ ...filters, availability: e.target.value })}
          className="form-select"
        >
          <option value="">All Availability</option>
          <option value="Available">Available</option>
          <option value="Reserved">Reserved</option>
          <option value="Sold">Sold</option>
        </select>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
      ) : cars.length === 0 ? (
        <div className="empty-state">
          <p>No cars found. Add your first car to get started.</p>
          <Link to="/cars/new" className="btn btn-primary">
            <Plus size={20} />
            Add New Car
          </Link>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Car Details</th>
                <th>Year</th>
                <th>Price</th>
                <th>Status</th>
                <th>Availability</th>
                <th>Images</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {cars.map((car) => (
                <tr key={car.id}>
                  <td>
                    <img
                      src={getImageUrl(car.primary_image)}
                      alt={`${car.make} ${car.model}`}
                      className="table-image"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/80x60/0B1F3A/D4A64A?text=Car';
                      }}
                    />
                  </td>
                  <td>
                    <strong>{car.make} {car.model}</strong>
                    <br />
                    <small className="text-muted">{car.condition} • {car.transmission}</small>
                  </td>
                  <td>{car.year}</td>
                  <td><strong>{formatPrice(car.price)}</strong></td>
                  <td>
                    <span className={`badge badge-${car.status === 'Published' ? 'success' : 'warning'}`}>
                      {car.status}
                    </span>
                  </td>
                  <td>
                    <select
                      value={car.availability}
                      onChange={(e) => handleAvailabilityChange(car.id, e.target.value)}
                      className="form-select"
                      style={{ fontSize: '0.875rem', padding: '0.5rem' }}
                    >
                      <option value="Available">Available</option>
                      <option value="Reserved">Reserved</option>
                      <option value="Sold">Sold</option>
                    </select>
                  </td>
                  <td>{car.image_count || 0}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        onClick={() => navigate(`/cars/edit/${car.id}`)}
                        className="btn btn-sm btn-outline"
                        title="Edit"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => setDeleteModal({ show: true, car })}
                        className="btn btn-sm btn-danger"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.show && (
        <div className="modal-overlay" onClick={() => setDeleteModal({ show: false, car: null })}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Confirm Delete</h3>
              <button
                className="modal-close"
                onClick={() => setDeleteModal({ show: false, car: null })}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <p>
                Are you sure you want to delete <strong>{deleteModal.car.make} {deleteModal.car.model}</strong>?
              </p>
              <p className="text-muted">This action cannot be undone. All images will also be deleted.</p>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-outline"
                onClick={() => setDeleteModal({ show: false, car: null })}
              >
                Cancel
              </button>
              <button className="btn btn-danger" onClick={handleDelete}>
                Delete Car
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cars;
