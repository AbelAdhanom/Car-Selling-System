const { promisePool } = require('../config/database');

// Generate unique deal reference
function generateDealReference() {
  const prefix = 'DL';
  const timestamp = Date.now().toString().slice(-8);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `${prefix}${timestamp}${random}`;
}

// Create deal (admin)
exports.createDeal = async (req, res, next) => {
  const connection = await promisePool.getConnection();
  
  try {
    await connection.beginTransaction();

    const {
      booking_id,
      car_id,
      customer_name,
      customer_phone,
      customer_email,
      proposed_price,
      negotiation_notes
    } = req.body;

    // Validation
    if (!car_id || !customer_name || !customer_phone) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'Please provide car, customer name, and phone.'
      });
    }

    // Verify car exists
    const [cars] = await connection.query(
      'SELECT id, make, model, year, price, availability FROM cars WHERE id = ?',
      [car_id]
    );

    if (cars.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: 'Car not found.'
      });
    }

    const car = cars[0];
    const asking_price = car.price;

    // Generate deal reference
    const deal_reference = generateDealReference();

    // Insert deal
    const [result] = await connection.query(
      `INSERT INTO deals (
        deal_reference, booking_id, car_id, customer_name, customer_phone, customer_email,
        asking_price, proposed_price, negotiation_notes, deal_status, payment_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', 'Not Started')`,
      [
        deal_reference,
        booking_id || null,
        car_id,
        customer_name,
        customer_phone,
        customer_email || null,
        asking_price,
        proposed_price || null,
        negotiation_notes || null
      ]
    );

    // If booking_id provided, update booking status
    if (booking_id) {
      await connection.query(
        'UPDATE bookings SET status = ? WHERE id = ?',
        ['Completed', booking_id]
      );
    }

    await connection.commit();

    res.status(201).json({
      success: true,
      message: 'Deal created successfully!',
      data: {
        deal_id: result.insertId,
        deal_reference
      }
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

// Get all deals (admin)
exports.getAllDeals = async (req, res, next) => {
  try {
    const {
      deal_status,
      payment_status,
      search,
      page = 1,
      limit = 20
    } = req.query;

    let query = `
      SELECT d.*, 
        c.make, c.model, c.year, c.availability
      FROM deals d
      LEFT JOIN cars c ON d.car_id = c.id
      WHERE 1=1
    `;

    const params = [];

    if (deal_status) {
      query += ' AND d.deal_status = ?';
      params.push(deal_status);
    }

    if (payment_status) {
      query += ' AND d.payment_status = ?';
      params.push(payment_status);
    }

    if (search) {
      query += ' AND (d.customer_name LIKE ? OR d.customer_phone LIKE ? OR d.deal_reference LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    // Count total
    const countQuery = query.replace(/SELECT d\.\*.*FROM deals d/, 'SELECT COUNT(*) as total FROM deals d');
    const [countResult] = await promisePool.query(countQuery, params);
    const total = countResult && countResult[0] ? countResult[0].total : 0;

    // Add sorting
    query += ' ORDER BY d.created_at DESC';

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;
    query += ' LIMIT ? OFFSET ?';
    params.push(limitNum, offset);

    const [deals] = await promisePool.query(query, params);

    res.json({
      success: true,
      data: {
        deals,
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

// Get deal by ID (admin)
exports.getDealById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [deals] = await promisePool.query(
      `SELECT d.*, 
        c.make, c.model, c.year, c.price as current_price, c.availability,
        b.booking_reference, b.booking_type, b.preferred_date
      FROM deals d
      LEFT JOIN cars c ON d.car_id = c.id
      LEFT JOIN bookings b ON d.booking_id = b.id
      WHERE d.id = ?`,
      [id]
    );

    if (deals.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Deal not found.'
      });
    }

    res.json({
      success: true,
      data: { deal: deals[0] }
    });
  } catch (error) {
    next(error);
  }
};

// Update deal (admin)
exports.updateDeal = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      proposed_price,
      agreed_price,
      deal_status,
      payment_status,
      payment_method,
      negotiation_notes,
      admin_notes
    } = req.body;

    const updates = [];
    const params = [];

    if (proposed_price !== undefined) {
      updates.push('proposed_price = ?');
      params.push(proposed_price);
    }

    if (agreed_price !== undefined) {
      updates.push('agreed_price = ?');
      params.push(agreed_price);
    }

    if (deal_status) {
      updates.push('deal_status = ?');
      params.push(deal_status);
    }

    if (payment_status) {
      updates.push('payment_status = ?');
      params.push(payment_status);
    }

    if (payment_method !== undefined) {
      updates.push('payment_method = ?');
      params.push(payment_method);
    }

    if (negotiation_notes !== undefined) {
      updates.push('negotiation_notes = ?');
      params.push(negotiation_notes);
    }

    if (admin_notes !== undefined) {
      updates.push('admin_notes = ?');
      params.push(admin_notes);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update.'
      });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    params.push(id);

    await promisePool.query(
      `UPDATE deals SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    res.json({
      success: true,
      message: 'Deal updated successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// Complete sale (admin)
exports.completeSale = async (req, res, next) => {
  const connection = await promisePool.getConnection();
  
  try {
    await connection.beginTransaction();

    const { id } = req.params;
    const { sale_date, payment_method } = req.body;

    // Get deal details
    const [deals] = await connection.query(
      'SELECT * FROM deals WHERE id = ?',
      [id]
    );

    if (deals.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: 'Deal not found.'
      });
    }

    const deal = deals[0];

    // Validation
    if (!deal.agreed_price) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'Cannot complete sale without an agreed price.'
      });
    }

    // Check if car is still available
    const [cars] = await connection.query(
      'SELECT availability FROM cars WHERE id = ?',
      [deal.car_id]
    );

    if (cars.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: 'Car not found.'
      });
    }

    if (cars[0].availability === 'Sold') {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'This car has already been sold.'
      });
    }

    // Update deal
    await connection.query(
      `UPDATE deals SET 
        deal_status = 'Completed',
        payment_status = 'Paid',
        payment_method = ?,
        sale_date = ?,
        updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [payment_method || null, sale_date || new Date().toISOString().split('T')[0], id]
    );

    // Update car availability to Sold
    await connection.query(
      'UPDATE cars SET availability = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      ['Sold', deal.car_id]
    );

    // Reservation history tracking can be added later if needed

    await connection.commit();

    res.json({
      success: true,
      message: 'Sale completed successfully! Car marked as sold.'
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

// Cancel deal (admin)
exports.cancelDeal = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { cancelled_reason } = req.body;

    await promisePool.query(
      `UPDATE deals SET 
        deal_status = 'Cancelled',
        cancelled_reason = ?,
        updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [cancelled_reason || null, id]
    );

    res.json({
      success: true,
      message: 'Deal cancelled.'
    });
  } catch (error) {
    next(error);
  }
};

// Delete deal (admin)
exports.deleteDeal = async (req, res, next) => {
  try {
    const { id } = req.params;

    await promisePool.query('DELETE FROM deals WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Deal deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};
