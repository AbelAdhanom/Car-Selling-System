import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Save, X, Upload, Image as ImageIcon, Star } from 'lucide-react';
import { carsAPI, getImageUrl } from '../services/api';
import './CarForm.css';

const CarForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    make: '',
    model: '',
    year: new Date().getFullYear(),
    price: '',
    mileage: '',
    condition: 'Used',
    fuel_type: 'Petrol',
    transmission: 'Manual',
    color: '',
    engine_size: '',
    vin: '',
    short_description: '',
    description: '',
    status: 'Draft',
    availability: 'Available',
    is_featured: false
  });

  const [existingImages, setExistingImages] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previewImages, setPreviewImages] = useState([]);
  const [primaryImageIndex, setPrimaryImageIndex] = useState(0);

  useEffect(() => {
    if (isEdit) {
      fetchCar();
    }
  }, [id]);

  const fetchCar = async () => {
    try {
      setLoading(true);
      const response = await carsAPI.getById(id);
      const car = response.data.data.car;
      
      setFormData({
        make: car.make,
        model: car.model,
        year: car.year,
        price: car.price,
        mileage: car.mileage || '',
        condition: car.condition,
        fuel_type: car.fuel_type,
        transmission: car.transmission,
        color: car.color || '',
        engine_size: car.engine_size || '',
        vin: car.vin || '',
        short_description: car.short_description || '',
        description: car.description || '',
        status: car.status,
        availability: car.availability,
        is_featured: car.is_featured === 1
      });

      setExistingImages(car.images || []);
    } catch (err) {
      setError('Failed to load car details');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (error) setError('');
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    
    // Validate files
    const validFiles = files.filter(file => {
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      const maxSize = 5 * 1024 * 1024; // 5MB

      if (!validTypes.includes(file.type)) {
        setError(`Invalid file type: ${file.name}. Only JPEG, PNG, and WebP are allowed.`);
        return false;
      }

      if (file.size > maxSize) {
        setError(`File too large: ${file.name}. Maximum size is 5MB.`);
        return false;
      }

      return true;
    });

    if (validFiles.length === 0) return;

    // Create previews
    const newPreviews = validFiles.map(file => ({
      file,
      preview: URL.createObjectURL(file)
    }));

    setSelectedFiles(prev => [...prev, ...validFiles]);
    setPreviewImages(prev => [...prev, ...newPreviews]);
    setError('');
  };

  const removePreview = (index) => {
    const newFiles = [...selectedFiles];
    const newPreviews = [...previewImages];
    
    URL.revokeObjectURL(newPreviews[index].preview);
    newFiles.splice(index, 1);
    newPreviews.splice(index, 1);

    setSelectedFiles(newFiles);
    setPreviewImages(newPreviews);

    if (primaryImageIndex === index) {
      setPrimaryImageIndex(0);
    } else if (primaryImageIndex > index) {
      setPrimaryImageIndex(primaryImageIndex - 1);
    }
  };

  const removeExistingImage = async (imageId) => {
    if (!window.confirm('Delete this image?')) return;

    try {
      await carsAPI.deleteImage(id, imageId);
      setExistingImages(existingImages.filter(img => img.id !== imageId));
      setSuccess('Image deleted successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to delete image');
      console.error(err);
    }
  };

  const setPrimaryExisting = async (imageId) => {
    try {
      await carsAPI.setPrimaryImage(id, imageId);
      setExistingImages(existingImages.map(img => ({
        ...img,
        is_primary: img.id === imageId ? 1 : 0
      })));
      setSuccess('Primary image updated');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to set primary image');
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.make || !formData.model || !formData.year || !formData.price) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const submitData = new FormData();

      // Add car data
      Object.keys(formData).forEach(key => {
        submitData.append(key, formData[key]);
      });

      // Add new images
      if (selectedFiles.length > 0) {
        const imageData = selectedFiles.map((file, index) => ({
          index,
          isPrimary: !isEdit && index === primaryImageIndex,
          order: index
        }));

        submitData.append('imageData', JSON.stringify(imageData));
        selectedFiles.forEach(file => {
          submitData.append('images', file);
        });
      }

      if (isEdit) {
        await carsAPI.update(id, formData);
        
        // Upload new images separately if any
        if (selectedFiles.length > 0) {
          const imageFormData = new FormData();
          const imageData = selectedFiles.map((file, index) => ({
            index,
            isPrimary: false,
            order: existingImages.length + index
          }));
          
          imageFormData.append('imageData', JSON.stringify(imageData));
          selectedFiles.forEach(file => {
            imageFormData.append('images', file);
          });

          await carsAPI.uploadImages(id, imageFormData);
        }

        setSuccess('Car updated successfully!');
      } else {
        await carsAPI.create(submitData);
        setSuccess('Car created successfully!');
      }

      setTimeout(() => {
        navigate('/cars');
      }, 1500);
    } catch (err) {
      console.error('Full save error:', err);
      console.error('Response data:', err.response?.data);
      console.error('Response status:', err.response?.status);
      const msg = err.response?.data?.message || err.message || 'Failed to save car';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEdit) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="car-form-page">
      <div className="page-header">
        <h1>{isEdit ? 'Edit Car' : 'Add New Car'}</h1>
        <p>{isEdit ? 'Update vehicle information' : 'Add a new vehicle to your inventory'}</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSubmit} className="car-form">
        <div className="form-section">
          <h3>Basic Information</h3>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Make <span className="required">*</span></label>
              <input
                type="text"
                name="make"
                value={formData.make}
                onChange={handleChange}
                className="form-input"
                placeholder="e.g., Toyota"
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Model <span className="required">*</span></label>
              <input
                type="text"
                name="model"
                value={formData.model}
                onChange={handleChange}
                className="form-input"
                placeholder="e.g., Corolla"
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Year <span className="required">*</span></label>
              <input
                type="number"
                name="year"
                value={formData.year}
                onChange={handleChange}
                className="form-input"
                min="1900"
                max={new Date().getFullYear() + 1}
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Price (ETB) <span className="required">*</span></label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                className="form-input"
                min="0"
                step="1000"
                placeholder="e.g., 500000"
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Mileage (km)</label>
              <input
                type="number"
                name="mileage"
                value={formData.mileage}
                onChange={handleChange}
                className="form-input"
                min="0"
                placeholder="e.g., 45000"
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Condition <span className="required">*</span></label>
              <select
                name="condition"
                value={formData.condition}
                onChange={handleChange}
                className="form-select"
                required
                disabled={loading}
              >
                <option value="New">New</option>
                <option value="Used">Used</option>
                <option value="Certified Pre-Owned">Certified Pre-Owned</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Fuel Type <span className="required">*</span></label>
              <select
                name="fuel_type"
                value={formData.fuel_type}
                onChange={handleChange}
                className="form-select"
                required
                disabled={loading}
              >
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="Electric">Electric</option>
                <option value="Hybrid">Hybrid</option>
                <option value="CNG">CNG</option>
                <option value="LPG">LPG</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Transmission <span className="required">*</span></label>
              <select
                name="transmission"
                value={formData.transmission}
                onChange={handleChange}
                className="form-select"
                required
                disabled={loading}
              >
                <option value="Manual">Manual</option>
                <option value="Automatic">Automatic</option>
                <option value="Semi-Automatic">Semi-Automatic</option>
                <option value="CVT">CVT</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Color</label>
              <input
                type="text"
                name="color"
                value={formData.color}
                onChange={handleChange}
                className="form-input"
                placeholder="e.g., White"
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Engine Size</label>
              <input
                type="text"
                name="engine_size"
                value={formData.engine_size}
                onChange={handleChange}
                className="form-input"
                placeholder="e.g., 2.0L"
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label className="form-label">VIN/Chassis Number</label>
              <input
                type="text"
                name="vin"
                value={formData.vin}
                onChange={handleChange}
                className="form-input"
                placeholder="Optional"
                disabled={loading}
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3>Description</h3>
          <div className="form-group">
            <label className="form-label">Short Description</label>
            <input
              type="text"
              name="short_description"
              value={formData.short_description}
              onChange={handleChange}
              className="form-input"
              placeholder="Brief summary (appears in car cards)"
              maxLength="255"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Full Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="form-textarea"
              rows="6"
              placeholder="Detailed description of the car..."
              disabled={loading}
            ></textarea>
          </div>
        </div>

        <div className="form-section">
          <h3>Car Images</h3>
          
          {/* Existing Images (Edit Mode) */}
          {isEdit && existingImages.length > 0 && (
            <div className="existing-images">
              <h4>Current Images</h4>
              <div className="image-grid">
                {existingImages.map((img) => (
                  <div key={img.id} className="image-preview">
                    <img src={getImageUrl(img.image_path)} alt="Car" />
                    {img.is_primary === 1 && (
                      <div className="primary-badge">
                        <Star size={16} fill="currentColor" />
                        Main
                      </div>
                    )}
                    <div className="image-actions">
                      {img.is_primary !== 1 && (
                        <button
                          type="button"
                          onClick={() => setPrimaryExisting(img.id)}
                          className="btn btn-sm btn-secondary"
                          title="Set as main image"
                        >
                          <Star size={14} />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeExistingImage(img.id)}
                        className="btn btn-sm btn-danger"
                        title="Delete image"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upload New Images */}
          <div className="upload-section">
            <label className="upload-label">
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                multiple
                onChange={handleFileSelect}
                className="upload-input"
                disabled={loading}
              />
              <div className="upload-box">
                <Upload size={48} />
                <p><strong>Click to upload images</strong> or drag and drop</p>
                <p className="upload-hint">JPEG, PNG, or WebP (max 5MB each)</p>
              </div>
            </label>
          </div>

          {/* New Image Previews */}
          {previewImages.length > 0 && (
            <div className="preview-images">
              <h4>New Images ({previewImages.length})</h4>
              {!isEdit && (
                <p className="upload-hint">Click on an image to set it as the main image</p>
              )}
              <div className="image-grid">
                {previewImages.map((preview, index) => (
                  <div
                    key={index}
                    className={`image-preview ${!isEdit && index === primaryImageIndex ? 'primary' : ''}`}
                    onClick={() => !isEdit && setPrimaryImageIndex(index)}
                    style={{ cursor: !isEdit ? 'pointer' : 'default' }}
                  >
                    <img src={preview.preview} alt={`Preview ${index + 1}`} />
                    {!isEdit && index === primaryImageIndex && (
                      <div className="primary-badge">
                        <Star size={16} fill="currentColor" />
                        Main
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removePreview(index);
                      }}
                      className="remove-btn"
                      title="Remove image"
                    >
                      <X size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="form-section">
          <h3>Publishing Options</h3>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="form-select"
                disabled={loading}
              >
                <option value="Draft">Draft</option>
                <option value="Published">Published</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Availability</label>
              <select
                name="availability"
                value={formData.availability}
                onChange={handleChange}
                className="form-select"
                disabled={loading}
              >
                <option value="Available">Available</option>
                <option value="Reserved">Reserved</option>
                <option value="Sold">Sold</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <div className="form-checkbox">
              <input
                type="checkbox"
                name="is_featured"
                id="is_featured"
                checked={formData.is_featured}
                onChange={handleChange}
                disabled={loading}
              />
              <label htmlFor="is_featured">Featured listing (display on homepage)</label>
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate('/cars')}
            className="btn btn-outline"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div>
                {isEdit ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              <>
                <Save size={20} />
                {isEdit ? 'Update Car' : 'Create Car'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CarForm;
