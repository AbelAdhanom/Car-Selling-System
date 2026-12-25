const { promisePool } = require('../config/database');
const fs = require('fs');
const path = require('path');

// Get all cars (admin)
exports.getAllCars = async (req, res, next) => {
  try {
    const {
      status,
      availability,
      search,
      sort = 'created_at',
      order = 'DESC',
      page = 1,
      limit = 20
    } = req.query;

    let query = `
      SELECT c.*, 
        (SELECT ci.image_path FROM car_images ci 
         WHERE ci.car_id = c.id AND ci.is_primary = 1 LIMIT 1) as primary_image,
        (SELECT COUNT(*) FROM car_images ci WHERE ci.car_id = c.id) as image_count
      FROM cars c
      WHERE 1=1
    `;

    const params = [];

    if (status) {
      query += ' AND c.status = ?';
      params.push(status);
    }

    if (availability) {
      query += ' AND c.availability = ?';
      params.push(availability);
    }

    if (search) {
      query += ' AND (c.make LIKE ? OR c.model LIKE ? OR c.vin LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    // Count total
    const countQuery = query.replace(/SELECT c\.\*.*FROM cars c/, 'SELECT COUNT(*) as total FROM cars c');
    const [countResult] = await promisePool.query(countQuery, params);
    const total = countResult && countResult[0] ? countResult[0].total : 0;

    // Add sorting
    const validSortFields = ['created_at', 'updated_at', 'price', 'year', 'make', 'model'];
    const sortField = validSortFields.includes(sort) ? sort : 'created_at';
    const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    query += ` ORDER BY c.${sortField} ${sortOrder}`;

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;
    query += ' LIMIT ? OFFSET ?';
    params.push(limitNum, offset);

    const [cars] = await promisePool.query(query, params);

    res.json({
      success: true,
      data: {
        cars,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get single car (admin)
exports.getCarById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [cars] = await promisePool.query(
      'SELECT * FROM cars WHERE id = ?',
      [id]
    );

    if (cars.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Car not found.'
      });
    }

    // Get all images
    const [images] = await promisePool.query(
      'SELECT * FROM car_images WHERE car_id = ? ORDER BY is_primary DESC, display_order ASC',
      [id]
    );

    res.json({
      success: true,
      data: {
        car: {
          ...cars[0],
          images
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// Create new car
exports.createCar = async (req, res, next) => {
  const connection = await promisePool.getConnection();
  
  try {
    await connection.beginTransaction();

    const {
      make,
      model,
      year,
      price,
      mileage,
      condition,
      fuel_type,
      transmission,
      color,
      engine_size,
      vin,
      short_description,
      description,
      status,
      availability,
      is_featured
    } = req.body;

    // Validation
    if (!make || !model || !year || !price || !condition || !fuel_type || !transmission) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields.'
      });
    }

    // Insert car
    const [result] = await connection.query(
      `INSERT INTO cars (
        make, model, year, price, mileage, \`condition\`, fuel_type, transmission,
        color, engine_size, vin, short_description, description,
        status, availability, is_featured
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        make, model, parseInt(year), parseFloat(price), 
        mileage ? parseInt(mileage) : null,
        condition, fuel_type, transmission, color, engine_size, vin,
        short_description, description,
        status || 'Draft',
        availability || 'Available',
        is_featured === 'true' || is_featured === true ? 1 : 0
      ]
    );

    const carId = result.insertId;

    // Handle image uploads if files are present
    if (req.files && req.files.length > 0) {
      const imageData = JSON.parse(req.body.imageData || '[]');
      
      for (let i = 0; i < req.files.length; i++) {
        const file = req.files[i];
        const metadata = imageData.find(img => img.index === i) || {};
        
        await connection.query(
          'INSERT INTO car_images (car_id, image_path, original_filename, is_primary, display_order) VALUES (?, ?, ?, ?, ?)',
          [
            carId,
            file.filename,
            file.originalname,
            metadata.isPrimary === true ? 1 : 0,
            metadata.order || i
          ]
        );
      }

      // Ensure at least one primary image
      const [primaryCheck] = await connection.query(
        'SELECT COUNT(*) as count FROM car_images WHERE car_id = ? AND is_primary = 1',
        [carId]
      );

      if (primaryCheck[0].count === 0) {
        await connection.query(
          'UPDATE car_images SET is_primary = 1 WHERE car_id = ? ORDER BY display_order ASC LIMIT 1',
          [carId]
        );
      }
    }

    await connection.commit();

    // Fetch the created car with images
    const [cars] = await promisePool.query(
      'SELECT * FROM cars WHERE id = ?',
      [carId]
    );

    const [images] = await promisePool.query(
      'SELECT * FROM car_images WHERE car_id = ? ORDER BY is_primary DESC, display_order ASC',
      [carId]
    );

    res.status(201).json({
      success: true,
      message: 'Car created successfully.',
      data: {
        car: {
          ...cars[0],
          images
        }
      }
    });
  } catch (error) {
    await connection.rollback();
    
    // Clean up uploaded files on error
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        const filePath = path.join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads/cars', file.filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      });
    }
    
    next(error);
  } finally {
    connection.release();
  }
};

// Update car
exports.updateCar = async (req, res, next) => {
  const connection = await promisePool.getConnection();
  
  try {
    await connection.beginTransaction();

    const { id } = req.params;
    const {
      make,
      model,
      year,
      price,
      mileage,
      condition,
      fuel_type,
      transmission,
      color,
      engine_size,
      vin,
      short_description,
      description,
      status,
      availability,
      is_featured
    } = req.body;

    // Check if car exists
    const [existingCar] = await connection.query(
      'SELECT * FROM cars WHERE id = ?',
      [id]
    );

    if (existingCar.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: 'Car not found.'
      });
    }

    // Update car
    await connection.query(
      `UPDATE cars SET
        make = ?, model = ?, year = ?, price = ?, mileage = ?,
        \`condition\` = ?, fuel_type = ?, transmission = ?,
        color = ?, engine_size = ?, vin = ?,
        short_description = ?, description = ?,
        status = ?, availability = ?, is_featured = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?`,
      [
        make, model, parseInt(year), parseFloat(price),
        mileage ? parseInt(mileage) : null,
        condition, fuel_type, transmission, color, engine_size, vin,
        short_description, description,
        status, availability,
        is_featured === 'true' || is_featured === true ? 1 : 0,
        id
      ]
    );

    await connection.commit();

    // Fetch updated car with images
    const [cars] = await promisePool.query(
      'SELECT * FROM cars WHERE id = ?',
      [id]
    );

    const [images] = await promisePool.query(
      'SELECT * FROM car_images WHERE car_id = ? ORDER BY is_primary DESC, display_order ASC',
      [id]
    );

    res.json({
      success: true,
      message: 'Car updated successfully.',
      data: {
        car: {
          ...cars[0],
          images
        }
      }
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

// Delete car
exports.deleteCar = async (req, res, next) => {
  const connection = await promisePool.getConnection();
  
  try {
    await connection.beginTransaction();

    const { id } = req.params;

    // Get car images
    const [images] = await connection.query(
      'SELECT image_path FROM car_images WHERE car_id = ?',
      [id]
    );

    // Delete car (cascade will delete images from DB)
    const [result] = await connection.query(
      'DELETE FROM cars WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: 'Car not found.'
      });
    }

    // Delete image files
    images.forEach(img => {
      const filePath = path.join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads/cars', img.image_path);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    });

    await connection.commit();

    res.json({
      success: true,
      message: 'Car deleted successfully.'
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

// Update car availability
exports.updateAvailability = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { availability } = req.body;

    const validStatuses = ['Available', 'Reserved', 'Sold'];
    if (!validStatuses.includes(availability)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid availability status.'
      });
    }

    const [result] = await promisePool.query(
      'UPDATE cars SET availability = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [availability, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Car not found.'
      });
    }

    res.json({
      success: true,
      message: 'Availability updated successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// Upload car images
exports.uploadImages = async (req, res, next) => {
  const connection = await promisePool.getConnection();
  
  try {
    await connection.beginTransaction();

    const { id } = req.params;

    // Check if car exists
    const [cars] = await connection.query(
      'SELECT id FROM cars WHERE id = ?',
      [id]
    );

    if (cars.length === 0) {
      await connection.rollback();
      
      // Clean up uploaded files
      if (req.files && req.files.length > 0) {
        req.files.forEach(file => {
          const filePath = path.join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads/cars', file.filename);
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        });
      }
      
      return res.status(404).json({
        success: false,
        message: 'Car not found.'
      });
    }

    if (!req.files || req.files.length === 0) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'No images uploaded.'
      });
    }

    const imageData = JSON.parse(req.body.imageData || '[]');
    const insertedImages = [];

    for (let i = 0; i < req.files.length; i++) {
      const file = req.files[i];
      const metadata = imageData.find(img => img.index === i) || {};

      const [result] = await connection.query(
        'INSERT INTO car_images (car_id, image_path, original_filename, is_primary, display_order) VALUES (?, ?, ?, ?, ?)',
        [
          id,
          file.filename,
          file.originalname,
          metadata.isPrimary === true ? 1 : 0,
          metadata.order || i
        ]
      );

      insertedImages.push({
        id: result.insertId,
        car_id: id,
        image_path: file.filename,
        original_filename: file.originalname,
        is_primary: metadata.isPrimary === true ? 1 : 0,
        display_order: metadata.order || i
      });
    }

    // If setting a new primary image, unset others
    const hasPrimary = imageData.some(img => img.isPrimary === true);
    if (hasPrimary) {
      const primaryImageIds = insertedImages
        .filter(img => img.is_primary === 1)
        .map(img => img.id);
      
      if (primaryImageIds.length > 0) {
        await connection.query(
          'UPDATE car_images SET is_primary = 0 WHERE car_id = ? AND id NOT IN (?)',
          [id, primaryImageIds]
        );
      }
    }

    await connection.commit();

    res.status(201).json({
      success: true,
      message: 'Images uploaded successfully.',
      data: {
        images: insertedImages
      }
    });
  } catch (error) {
    await connection.rollback();
    
    // Clean up uploaded files on error
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        const filePath = path.join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads/cars', file.filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      });
    }
    
    next(error);
  } finally {
    connection.release();
  }
};

// Delete car image
exports.deleteImage = async (req, res, next) => {
  const connection = await promisePool.getConnection();
  
  try {
    await connection.beginTransaction();

    const { id, imageId } = req.params;

    // Get image
    const [images] = await connection.query(
      'SELECT * FROM car_images WHERE id = ? AND car_id = ?',
      [imageId, id]
    );

    if (images.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: 'Image not found.'
      });
    }

    const image = images[0];

    // Delete from database
    await connection.query(
      'DELETE FROM car_images WHERE id = ?',
      [imageId]
    );

    // Delete file
    const filePath = path.join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads/cars', image.image_path);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // If deleted image was primary, set another as primary
    if (image.is_primary === 1) {
      await connection.query(
        'UPDATE car_images SET is_primary = 1 WHERE car_id = ? ORDER BY display_order ASC LIMIT 1',
        [id]
      );
    }

    await connection.commit();

    res.json({
      success: true,
      message: 'Image deleted successfully.'
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

// Set primary image
exports.setPrimaryImage = async (req, res, next) => {
  const connection = await promisePool.getConnection();
  
  try {
    await connection.beginTransaction();

    const { id, imageId } = req.params;

    // Verify image exists
    const [images] = await connection.query(
      'SELECT id FROM car_images WHERE id = ? AND car_id = ?',
      [imageId, id]
    );

    if (images.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: 'Image not found.'
      });
    }

    // Unset current primary
    await connection.query(
      'UPDATE car_images SET is_primary = 0 WHERE car_id = ?',
      [id]
    );

    // Set new primary
    await connection.query(
      'UPDATE car_images SET is_primary = 1 WHERE id = ?',
      [imageId]
    );

    await connection.commit();

    res.json({
      success: true,
      message: 'Primary image updated successfully.'
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};
