const { promisePool } = require('../config/database');
const fs = require('fs');
const path = require('path');

// Get all cars (public)
exports.getAllCars = async (req, res, next) => {
  try {
    const {
      make,
      model,
      minPrice,
      maxPrice,
      year,
      condition,
      fuelType,
      transmission,
      availability,
      search,
      sort = 'created_at',
      order = 'DESC',
      page = 1,
      limit = 12
    } = req.query;

    let query = `
      SELECT c.*, 
        (SELECT ci.image_path FROM car_images ci 
         WHERE ci.car_id = c.id AND ci.is_primary = 1 LIMIT 1) as primary_image
      FROM cars c
      WHERE c.status = 'Published'
    `;

    const params = [];

    // Build filters
    if (availability) {
      query += ' AND c.availability = ?';
      params.push(availability);
    } else {
      query += ' AND c.availability = "Available"';
    }

    if (make) {
      query += ' AND c.make LIKE ?';
      params.push(`%${make}%`);
    }

    if (model) {
      query += ' AND c.model LIKE ?';
      params.push(`%${model}%`);
    }

    if (minPrice) {
      query += ' AND c.price >= ?';
      params.push(parseFloat(minPrice));
    }

    if (maxPrice) {
      query += ' AND c.price <= ?';
      params.push(parseFloat(maxPrice));
    }

    if (year) {
      query += ' AND c.year = ?';
      params.push(parseInt(year));
    }

    if (condition) {
      query += ' AND c.condition = ?';
      params.push(condition);
    }

    if (fuelType) {
      query += ' AND c.fuel_type = ?';
      params.push(fuelType);
    }

    if (transmission) {
      query += ' AND c.transmission = ?';
      params.push(transmission);
    }

    if (search) {
      query += ' AND (c.make LIKE ? OR c.model LIKE ? OR c.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    // Count total records
    const countQuery = query.replace(/SELECT c\.\*.*FROM cars c/, 'SELECT COUNT(*) as total FROM cars c');
    const [countResult] = await promisePool.query(countQuery, params);
    const total = countResult && countResult[0] ? countResult[0].total : 0;

    // Add sorting
    const validSortFields = ['created_at', 'price', 'year', 'make', 'model'];
    const sortField = validSortFields.includes(sort) ? sort : 'created_at';
    const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    query += ` ORDER BY c.${sortField} ${sortOrder}`;

    // Add pagination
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

// Get single car (public)
exports.getCarById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [cars] = await promisePool.query(
      'SELECT * FROM cars WHERE id = ? AND status = "Published"',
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

// Get featured cars (public)
exports.getFeaturedCars = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 6;

    const [cars] = await promisePool.query(
      `SELECT c.*, 
        (SELECT ci.image_path FROM car_images ci 
         WHERE ci.car_id = c.id AND ci.is_primary = 1 LIMIT 1) as primary_image
      FROM cars c
      WHERE c.status = 'Published' 
        AND c.availability = 'Available' 
        AND c.is_featured = 1
      ORDER BY c.created_at DESC
      LIMIT ?`,
      [limit]
    );

    res.json({
      success: true,
      data: {
        cars
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get related cars (public)
exports.getRelatedCars = async (req, res, next) => {
  try {
    const { id } = req.params;
    const limit = parseInt(req.query.limit) || 4;

    // Get current car details
    const [currentCar] = await promisePool.query(
      'SELECT make, model FROM cars WHERE id = ?',
      [id]
    );

    if (currentCar.length === 0) {
      return res.json({
        success: true,
        data: { cars: [] }
      });
    }

    // Find similar cars
    const [cars] = await promisePool.query(
      `SELECT c.*, 
        (SELECT ci.image_path FROM car_images ci 
         WHERE ci.car_id = c.id AND ci.is_primary = 1 LIMIT 1) as primary_image
      FROM cars c
      WHERE c.status = 'Published' 
        AND c.availability = 'Available' 
        AND c.id != ?
        AND (c.make = ? OR c.model LIKE ?)
      ORDER BY c.created_at DESC
      LIMIT ?`,
      [id, currentCar[0].make, `%${currentCar[0].model}%`, limit]
    );

    res.json({
      success: true,
      data: {
        cars
      }
    });
  } catch (error) {
    next(error);
  }
};
