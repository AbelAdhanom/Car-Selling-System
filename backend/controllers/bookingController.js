const { promisePool } = require('../config/database');

// Get all bookings (admin)
exports.getAllBookings = async (req, res, next) => {
  try {
    const {
      status,
      bookingType,
      search,
      startDate,
      endDate,
      sort = 'created_at',
      order = 'DESC',
      page = 1,
      limit = 20
    } = req.query;

    let query = `
      SELECT b.*, 
        c.make, c.model, c.year, c.price,
        (SELECT ci.image_path FROM car_images ci 
         WHERE ci.car_id = c.id AND ci.is_primary = 1 LIMIT 1) as car_image
      FROM bookings b
      INNER JOIN cars c ON b.car_id = c.id
      WHERE 1=1
    `;

    const params = [];

    if (status) {
      query += ' AND b.status = ?';
      params.push(status);
    }

    if (bookingType) {
      query += ' AND b.booking_type = ?';
      params.push(bookingType);
    }

    if (search) {
      query += ' AND (b.customer_name LIKE ? OR b.phone LIKE ? OR b.booking_reference LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (startDate) {
      query += ' AND b.preferred_date >= ?';
      params.push(startDate);
    }

    if (endDate) {
      query += ' AND b.preferred_date <= ?';
      params.push(endDate);
    }

    // Count total
    const countQuery = query.replace(/SELECT b\.\*.*FROM bookings b/, 'SELECT COUNT(*) as total FROM bookings b');
    const [countResult] = await promisePool.query(countQuery, params);
    const total = countResult && countResult[0] ? countResult[0].total : 0;

    // Add sorting
    const validSortFields = ['created_at', 'preferred_date', 'status', 'customer_name'];
    const sortField = validSortFields.includes(sort) ? sort : 'created_at';
    const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    query += ` ORDER BY b.${sortField} ${sortOrder}`;

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;
    query += ' LIMIT ? OFFSET ?';
    params.push(limitNum, offset);

    const [bookings] = await promisePool.query(query, params);

    res.json({
      success: true,
      data: {
        bookings,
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

// Get single booking (admin)
exports.getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [bookings] = await promisePool.query(
      `SELECT b.*, 
        c.make, c.model, c.year, c.price, c.condition, c.availability,
        (SELECT ci.image_path FROM car_images ci 
         WHERE ci.car_id = c.id AND ci.is_primary = 1 LIMIT 1) as car_image
      FROM bookings b
      INNER JOIN cars c ON b.car_id = c.id
      WHERE b.id = ?`,
      [id]
    );

    if (bookings.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.'
      });
    }

    res.json({
      success: true,
      data: {
        booking: bookings[0]
      }
    });
  } catch (error) {
    next(error);
  }
};

// Create booking (public)
exports.createBooking = async (req, res, next) => {
  try {
    const {
      car_id,
      customer_name,
      phone,
      email,
      booking_type,
      preferred_date,
      preferred_time,
      message
    } = req.body;

    // Validation
    if (!car_id || !customer_name || !phone || !booking_type || !preferred_date || !preferred_time) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields.'
      });
    }

    // Check if car exists and is available
    const [cars] = await promisePool.query(
      'SELECT id, make, model, status, availability FROM cars WHERE id = ?',
      [car_id]
    );

    if (cars.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Car not found.'
      });
    }

    const car = cars[0];

    if (car.status !== 'Published') {
      return res.status(400).json({
        success: false,
        message: 'This car is not available for booking.'
      });
    }

    if (car.availability === 'Sold') {
      return res.status(400).json({
        success: false,
        message: 'This car has been sold and is no longer available.'
      });
    }

    // Generate booking reference
    const bookingRef = `BK${new Date().getFullYear()}${Date.now().toString().slice(-6)}`;

    // Insert booking
    const [result] = await promisePool.query(
      `INSERT INTO bookings (
        booking_reference, car_id, customer_name, phone, email,
        booking_type, preferred_date, preferred_time, message
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [bookingRef, car_id, customer_name, phone, email, booking_type, preferred_date, preferred_time, message]
    );

    const bookingId = result.insertId;

    // Fetch created booking with car details
    const [newBooking] = await promisePool.query(
      `SELECT b.*, 
        c.make, c.model, c.year, c.price
      FROM bookings b
      INNER JOIN cars c ON b.car_id = c.id
      WHERE b.id = ?`,
      [bookingId]
    );

    res.status(201).json({
      success: true,
      message: 'Booking created successfully.',
      data: {
        booking: newBooking[0]
      }
    });
  } catch (error) {
    next(error);
  }
};

// Update booking status (admin)
exports.updateBookingStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, admin_notes } = req.body;

    const validStatuses = ['Pending', 'Contacted', 'Confirmed', 'Reschedule Requested', 'Completed', 'Cancelled', 'Rejected'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status.'
      });
    }

    // Get booking details before update
    const [existingBooking] = await promisePool.query(
      `SELECT b.*, c.make, c.model, c.year 
       FROM bookings b
       INNER JOIN cars c ON b.car_id = c.id
       WHERE b.id = ?`,
      [id]
    );

    if (existingBooking.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.'
      });
    }

    const booking = existingBooking[0];
    const oldStatus = booking.status;

    // Build update query dynamically
    let updateQuery = 'UPDATE bookings SET status = ?, updated_at = CURRENT_TIMESTAMP';
    let params = [status];

    if (admin_notes !== undefined) {
      updateQuery += ', admin_notes = ?';
      params.push(admin_notes);
    }

    if (status === 'Contacted') {
      updateQuery += ', contacted_at = CURRENT_TIMESTAMP';
    }

    if (status === 'Confirmed') {
      updateQuery += ', confirmed_at = CURRENT_TIMESTAMP';
    }

    updateQuery += ' WHERE id = ?';
    params.push(id);

    await promisePool.query(updateQuery, params);

    // Create customer notification if status changed
    if (oldStatus !== status) {
      const notificationMap = {
        'Contacted': {
          type: 'booking_contacted',
          title: 'We Called You!',
          message: `Our team tried to reach you about your ${booking.make} ${booking.model} booking (${booking.booking_reference}). Please check your phone for missed calls.`
        },
        'Confirmed': {
          type: 'booking_confirmed',
          title: 'Appointment Confirmed! 🎉',
          message: `Great news! Your appointment for the ${booking.make} ${booking.model} (${booking.year}) has been confirmed. We look forward to seeing you!${admin_notes ? `\n\nNote: ${admin_notes}` : ''}`
        },
        'Cancelled': {
          type: 'booking_cancelled',
          title: 'Booking Cancelled',
          message: `Your booking for ${booking.make} ${booking.model} (${booking.booking_reference}) has been cancelled.${admin_notes ? `\n\nReason: ${admin_notes}` : ''}`
        },
        'Rejected': {
          type: 'booking_rejected',
          title: 'Booking Update',
          message: `We're sorry, but we cannot process your booking for ${booking.make} ${booking.model} at this time.${admin_notes ? `\n\n${admin_notes}` : ' Please contact us for more information.'}`
        },
        'Reschedule Requested': {
          type: 'booking_rescheduled',
          title: 'Reschedule Needed',
          message: `We need to reschedule your appointment for the ${booking.make} ${booking.model}. Please call us to arrange a new time.${admin_notes ? `\n\nNote: ${admin_notes}` : ''}`
        },
        'Completed': {
          type: 'booking_completed',
          title: 'Thank You! ✅',
          message: `Thank you for visiting Abel Car Corner! We hope you enjoyed your experience with the ${booking.make} ${booking.model}.`
        }
      };

      const notification = notificationMap[status];
      
      if (notification) {
        await promisePool.query(
          `INSERT INTO customer_notifications 
           (booking_id, customer_phone, notification_type, title, message) 
           VALUES (?, ?, ?, ?, ?)`,
          [id, booking.phone, notification.type, notification.title, notification.message]
        );
      }
    }

    // Fetch updated booking
    const [updatedBooking] = await promisePool.query(
      `SELECT b.*, 
        c.make, c.model, c.year, c.price
      FROM bookings b
      INNER JOIN cars c ON b.car_id = c.id
      WHERE b.id = ?`,
      [id]
    );

    res.json({
      success: true,
      message: 'Booking status updated successfully.',
      data: {
        booking: updatedBooking[0]
      }
    });
  } catch (error) {
    next(error);
  }
};

// Delete booking (admin)
exports.deleteBooking = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [result] = await promisePool.query(
      'DELETE FROM bookings WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.'
      });
    }

    res.json({
      success: true,
      message: 'Booking deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};


// Get booking status by reference and phone (public)
exports.getBookingStatus = async (req, res, next) => {
  try {
    const { reference, phone } = req.query;

    if (!reference || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Please provide booking reference and phone number.'
      });
    }

    // Normalize phone numbers by removing spaces, dashes, and parentheses
    const normalizePhone = (p) => p.replace(/[\s\-\(\)]/g, '');
    const normalizedInputPhone = normalizePhone(phone);

    // First try exact match
    let [bookings] = await promisePool.query(
      `SELECT b.*, 
        c.make, c.model, c.year, c.price
      FROM bookings b
      INNER JOIN cars c ON b.car_id = c.id
      WHERE b.booking_reference = ? AND b.phone = ?`,
      [reference, phone]
    );

    // If not found, try normalized phone match
    if (bookings.length === 0) {
      const [allBookings] = await promisePool.query(
        `SELECT b.*, 
          c.make, c.model, c.year, c.price
        FROM bookings b
        INNER JOIN cars c ON b.car_id = c.id
        WHERE b.booking_reference = ?`,
        [reference]
      );

      // Find matching booking by normalized phone
      bookings = allBookings.filter(b => 
        normalizePhone(b.phone) === normalizedInputPhone
      );
    }

    if (bookings.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found. Please check your reference number and phone number.'
      });
    }

    res.json({
      success: true,
      data: {
        booking: bookings[0]
      }
    });
  } catch (error) {
    next(error);
  }
};


// Get customer notifications by phone (public)
exports.getCustomerNotifications = async (req, res, next) => {
  try {
    const { phone } = req.params;

    if (!phone) {
      return res.status(400).json({
        success: false,
        message: 'Phone number is required.'
      });
    }

    // Normalize phone numbers
    const normalizePhone = (p) => p.replace(/[\s\-\(\)]/g, '');
    const normalizedPhone = normalizePhone(phone);

    // Get all notifications for this phone (with normalized matching)
    const [allNotifications] = await promisePool.query(
      `SELECT n.*, b.booking_reference, b.customer_name
       FROM customer_notifications n
       INNER JOIN bookings b ON n.booking_id = b.id
       ORDER BY n.created_at DESC
       LIMIT 50`
    );

    // Filter by normalized phone
    const notifications = allNotifications.filter(n => 
      normalizePhone(n.customer_phone) === normalizedPhone
    );

    const unreadCount = notifications.filter(n => !n.is_read).length;

    res.json({
      success: true,
      data: {
        notifications,
        unreadCount
      }
    });
  } catch (error) {
    next(error);
  }
};

// Mark notification as read (public)
exports.markNotificationAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;

    await promisePool.query(
      'UPDATE customer_notifications SET is_read = TRUE WHERE id = ?',
      [id]
    );

    res.json({
      success: true,
      message: 'Notification marked as read.'
    });
  } catch (error) {
    next(error);
  }
};

// Mark all notifications as read for a phone number (public)
exports.markAllNotificationsAsRead = async (req, res, next) => {
  try {
    const { phone } = req.params;

    // Normalize phone
    const normalizePhone = (p) => p.replace(/[\s\-\(\)]/g, '');
    const normalizedPhone = normalizePhone(phone);

    // Get all notifications for this phone
    const [allNotifications] = await promisePool.query(
      'SELECT id, customer_phone FROM customer_notifications WHERE is_read = FALSE'
    );

    // Filter by normalized phone and collect IDs
    const notificationIds = allNotifications
      .filter(n => normalizePhone(n.customer_phone) === normalizedPhone)
      .map(n => n.id);

    if (notificationIds.length > 0) {
      await promisePool.query(
        `UPDATE customer_notifications SET is_read = TRUE WHERE id IN (${notificationIds.join(',')})`
      );
    }

    res.json({
      success: true,
      message: 'All notifications marked as read.'
    });
  } catch (error) {
    next(error);
  }
};
