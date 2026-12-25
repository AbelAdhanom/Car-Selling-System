const { promisePool } = require('../config/database');

// Create inquiry (public)
exports.createInquiry = async (req, res, next) => {
  try {
    const { customer_name, phone, email, car_id, message } = req.body;

    // Validation
    if (!customer_name || !phone || !message) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, phone, and message.'
      });
    }

    // If car_id provided, verify it exists
    if (car_id) {
      const [cars] = await promisePool.query(
        'SELECT id FROM cars WHERE id = ?',
        [car_id]
      );

      if (cars.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Invalid car reference.'
        });
      }
    }

    // Insert inquiry
    const [result] = await promisePool.query(
      `INSERT INTO inquiries (customer_name, phone, email, car_id, message, status)
       VALUES (?, ?, ?, ?, ?, 'New')`,
      [customer_name, phone, email || null, car_id || null, message]
    );

    res.status(201).json({
      success: true,
      message: 'Your inquiry has been submitted successfully. We will contact you soon.',
      data: {
        inquiry_id: result.insertId
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get all inquiries (admin)
exports.getAllInquiries = async (req, res, next) => {
  try {
    const {
      status,
      search,
      page = 1,
      limit = 20
    } = req.query;

    let query = `
      SELECT i.*, 
        c.make, c.model, c.year
      FROM inquiries i
      LEFT JOIN cars c ON i.car_id = c.id
      WHERE 1=1
    `;

    const params = [];

    if (status) {
      query += ' AND i.status = ?';
      params.push(status);
    }

    if (search) {
      query += ' AND (i.customer_name LIKE ? OR i.phone LIKE ? OR i.email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    // Count total
    const countQuery = query.replace(/SELECT i\.\*.*FROM inquiries i/, 'SELECT COUNT(*) as total FROM inquiries i');
    const [countResult] = await promisePool.query(countQuery, params);
    const total = countResult && countResult[0] ? countResult[0].total : 0;

    // Add sorting
    query += ' ORDER BY i.created_at DESC';

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;
    query += ' LIMIT ? OFFSET ?';
    params.push(limitNum, offset);

    const [inquiries] = await promisePool.query(query, params);

    res.json({
      success: true,
      data: {
        inquiries,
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

// Update inquiry status (admin)
exports.updateInquiryStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['New', 'Contacted', 'Closed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status.'
      });
    }

    const [result] = await promisePool.query(
      'UPDATE inquiries SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Inquiry not found.'
      });
    }

    res.json({
      success: true,
      message: 'Inquiry status updated successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// Delete inquiry (admin)
exports.deleteInquiry = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [result] = await promisePool.query(
      'DELETE FROM inquiries WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Inquiry not found.'
      });
    }

    res.json({
      success: true,
      message: 'Inquiry deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};
