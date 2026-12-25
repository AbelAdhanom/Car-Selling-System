const { promisePool } = require('../config/database');

// Get dashboard statistics
exports.getDashboardStats = async (req, res, next) => {
  try {
    // Get car statistics
    const [carStats] = await promisePool.query(`
      SELECT 
        COUNT(*) as total_cars,
        SUM(CASE WHEN status = 'Published' AND availability = 'Available' THEN 1 ELSE 0 END) as available_cars,
        SUM(CASE WHEN availability = 'Reserved' THEN 1 ELSE 0 END) as reserved_cars,
        SUM(CASE WHEN availability = 'Sold' THEN 1 ELSE 0 END) as sold_cars,
        SUM(CASE WHEN status = 'Draft' THEN 1 ELSE 0 END) as draft_cars
      FROM cars
    `);

    // Get inquiry statistics
    const [inquiryStats] = await promisePool.query(`
      SELECT 
        COUNT(*) as total_inquiries,
        SUM(CASE WHEN status = 'New' THEN 1 ELSE 0 END) as new_inquiries
      FROM inquiries
    `);

    // Get booking statistics
    const [bookingStats] = await promisePool.query(`
      SELECT 
        COUNT(*) as total_bookings,
        SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pending_bookings,
        SUM(CASE WHEN status = 'Confirmed' THEN 1 ELSE 0 END) as confirmed_bookings
      FROM bookings
    `);

    // Get deal statistics
    const [dealStats] = await promisePool.query(`
      SELECT 
        COUNT(*) as total_deals,
        SUM(CASE WHEN deal_status IN ('New', 'Contacted', 'Negotiating', 'Deal Agreed') THEN 1 ELSE 0 END) as active_deals,
        SUM(CASE WHEN deal_status = 'Completed' THEN 1 ELSE 0 END) as completed_sales,
        SUM(CASE WHEN payment_status IN ('Pending', 'Partially Paid') THEN 1 ELSE 0 END) as deals_awaiting_payment,
        COALESCE(SUM(CASE WHEN deal_status = 'Completed' AND agreed_price IS NOT NULL THEN agreed_price ELSE 0 END), 0) as total_sales_value
      FROM deals
    `);

    // Get upcoming appointments (next 7 days)
    const [upcomingAppointments] = await promisePool.query(`
      SELECT COUNT(*) as upcoming_appointments
      FROM bookings
      WHERE status = 'Confirmed' 
        AND preferred_date >= CURDATE()
        AND preferred_date <= DATE_ADD(CURDATE(), INTERVAL 7 DAY)
    `);

    // Get recent bookings
    const [recentBookings] = await promisePool.query(`
      SELECT b.*, c.make, c.model, c.year
      FROM bookings b
      LEFT JOIN cars c ON b.car_id = c.id
      ORDER BY b.created_at DESC
      LIMIT 5
    `);

    // Get recent deals
    const [recentDeals] = await promisePool.query(`
      SELECT d.*, c.make, c.model, c.year
      FROM deals d
      LEFT JOIN cars c ON d.car_id = c.id
      ORDER BY d.created_at DESC
      LIMIT 5
    `);

    // Get recent cars
    const [recentCars] = await promisePool.query(`
      SELECT c.id, c.make, c.model, c.year, c.price, c.status, c.availability, c.created_at,
        (SELECT ci.image_path FROM car_images ci 
         WHERE ci.car_id = c.id AND ci.is_primary = 1 LIMIT 1) as primary_image
      FROM cars c
      ORDER BY c.created_at DESC
      LIMIT 5
    `);

    // Get recent inquiries
    const [recentInquiries] = await promisePool.query(`
      SELECT i.id, i.customer_name, i.phone, i.status, i.created_at,
        c.make, c.model, c.year
      FROM inquiries i
      LEFT JOIN cars c ON i.car_id = c.id
      ORDER BY i.created_at DESC
      LIMIT 5
    `);

    res.json({
      success: true,
      data: {
        statistics: {
          ...carStats[0],
          ...inquiryStats[0],
          ...bookingStats[0],
          ...dealStats[0],
          upcoming_appointments: upcomingAppointments[0].upcoming_appointments
        },
        recentCars,
        recentInquiries,
        recentBookings,
        recentDeals
      }
    });
  } catch (error) {
    next(error);
  }
};
