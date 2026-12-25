import { useState, useEffect } from 'react';
import { Search, Filter, SlidersHorizontal, X } from 'lucide-react';
import CarCard from '../components/CarCard';
import { carsAPI } from '../services/api';
import './Cars.css';

const Cars = () => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  
  // Pagination
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0
  });

  // Filters
  const [filters, setFilters] = useState({
    search: '',
    make: '',
    model: '',
    minPrice: '',
    maxPrice: '',
    year: '',
    condition: '',
    fuelType: '',
    transmission: '',
    sort: 'created_at',
    order: 'DESC'
  });

  useEffect(() => {
    fetchCars();
  }, [pagination.page, filters]);

  const fetchCars = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters
      };
      
      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (params[key] === '') delete params[key];
      });

      const response = await carsAPI.getAll(params);
      if (response?.data?.data?.cars) {
        setCars(response.data.data.cars);
        setPagination(prev => ({
          ...prev,
          ...response.data.data.pagination
        }));
      } else {
        setCars([]);
      }
      setError(null);
    } catch (err) {
      setError('Failed to load cars. Please try again.');
      setCars([]);
      console.error('Error fetching cars:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to first page
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCars();
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      make: '',
      model: '',
      minPrice: '',
      maxPrice: '',
      year: '',
      condition: '',
      fuelType: '',
      transmission: '',
      sort: 'created_at',
      order: 'DESC'
    });
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="cars-page">
      <div className="container">
        <div className="page-header">
          <div>
            <h1>Browse Our Cars</h1>
            <p>Find your perfect vehicle from our selection</p>
            {!loading && !error && (
              <p className="car-count">
                Showing {cars.length} of {pagination.total} {pagination.total === 1 ? 'vehicle' : 'vehicles'}
              </p>
            )}
          </div>
          <button 
            className="btn btn-primary mobile-filter-btn"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal size={20} />
            Filters
          </button>
        </div>

        <div className="cars-layout">
          {/* Filters Sidebar */}
          <aside className={`filters-sidebar ${showFilters ? 'show' : ''}`}>
            <div className="filters-header">
              <h3><Filter size={20} /> Filters</h3>
              <button 
                className="close-filters-btn"
                onClick={() => setShowFilters(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="filters-form">
              {/* Search */}
              <div className="form-group">
                <label className="form-label">Search</label>
                <div className="search-input">
                  <Search size={18} />
                  <input
                    type="text"
                    name="search"
                    value={filters.search}
                    onChange={handleFilterChange}
                    placeholder="Search by make, model..."
                    className="form-input"
                  />
                </div>
              </div>

              {/* Make */}
              <div className="form-group">
                <label className="form-label">Make</label>
                <input
                  type="text"
                  name="make"
                  value={filters.make}
                  onChange={handleFilterChange}
                  placeholder="e.g. Toyota"
                  className="form-input"
                />
              </div>

              {/* Model */}
              <div className="form-group">
                <label className="form-label">Model</label>
                <input
                  type="text"
                  name="model"
                  value={filters.model}
                  onChange={handleFilterChange}
                  placeholder="e.g. Corolla"
                  className="form-input"
                />
              </div>

              {/* Price Range */}
              <div className="form-group">
                <label className="form-label">Price Range (ETB)</label>
                <div className="price-inputs">
                  <input
                    type="number"
                    name="minPrice"
                    value={filters.minPrice}
                    onChange={handleFilterChange}
                    placeholder="Min"
                    className="form-input"
                  />
                  <span>to</span>
                  <input
                    type="number"
                    name="maxPrice"
                    value={filters.maxPrice}
                    onChange={handleFilterChange}
                    placeholder="Max"
                    className="form-input"
                  />
                </div>
              </div>

              {/* Year */}
              <div className="form-group">
                <label className="form-label">Year</label>
                <input
                  type="number"
                  name="year"
                  value={filters.year}
                  onChange={handleFilterChange}
                  placeholder="e.g. 2020"
                  className="form-input"
                />
              </div>

              {/* Condition */}
              <div className="form-group">
                <label className="form-label">Condition</label>
                <select
                  name="condition"
                  value={filters.condition}
                  onChange={handleFilterChange}
                  className="form-select"
                >
                  <option value="">All</option>
                  <option value="New">New</option>
                  <option value="Used">Used</option>
                  <option value="Certified Pre-Owned">Certified Pre-Owned</option>
                </select>
              </div>

              {/* Fuel Type */}
              <div className="form-group">
                <label className="form-label">Fuel Type</label>
                <select
                  name="fuelType"
                  value={filters.fuelType}
                  onChange={handleFilterChange}
                  className="form-select"
                >
                  <option value="">All</option>
                  <option value="Petrol">Petrol</option>
                  <option value="Diesel">Diesel</option>
                  <option value="Electric">Electric</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="CNG">CNG</option>
                  <option value="LPG">LPG</option>
                </select>
              </div>

              {/* Transmission */}
              <div className="form-group">
                <label className="form-label">Transmission</label>
                <select
                  name="transmission"
                  value={filters.transmission}
                  onChange={handleFilterChange}
                  className="form-select"
                >
                  <option value="">All</option>
                  <option value="Manual">Manual</option>
                  <option value="Automatic">Automatic</option>
                  <option value="Semi-Automatic">Semi-Automatic</option>
                  <option value="CVT">CVT</option>
                </select>
              </div>

              {/* Sort */}
              <div className="form-group">
                <label className="form-label">Sort By</label>
                <select
                  name="sort"
                  value={filters.sort}
                  onChange={handleFilterChange}
                  className="form-select"
                >
                  <option value="created_at">Newest First</option>
                  <option value="price">Price: Low to High</option>
                  <option value="year">Year</option>
                  <option value="make">Make</option>
                </select>
                <select
                  name="order"
                  value={filters.order}
                  onChange={handleFilterChange}
                  className="form-select"
                  style={{ marginTop: '0.5rem' }}
                >
                  <option value="ASC">Ascending</option>
                  <option value="DESC">Descending</option>
                </select>
              </div>

              <button type="button" onClick={clearFilters} className="btn btn-outline" style={{ width: '100%' }}>
                Clear Filters
              </button>
            </form>
          </aside>

          {/* Cars Grid */}
          <div className="cars-content">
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

            {!loading && !error && (
              <>
                {cars.length === 0 ? (
                  <div className="empty-state">
                    <p>No cars match your search criteria.</p>
                    <button onClick={clearFilters} className="btn btn-primary">
                      Clear Filters
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="cars-grid">
                      {cars.map(car => (
                        <CarCard key={car.id} car={car} />
                      ))}
                    </div>

                    {/* Pagination */}
                    {pagination.pages > 1 && (
                      <div className="pagination">
                        <button
                          onClick={() => handlePageChange(pagination.page - 1)}
                          disabled={pagination.page === 1}
                          className="btn btn-outline"
                        >
                          Previous
                        </button>
                        
                        <div className="pagination-info">
                          Page {pagination.page} of {pagination.pages}
                        </div>

                        <button
                          onClick={() => handlePageChange(pagination.page + 1)}
                          disabled={pagination.page === pagination.pages}
                          className="btn btn-outline"
                        >
                          Next
                        </button>
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cars;
