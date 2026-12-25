const { promisePool } = require('../config/database');

async function runMigration() {
  try {
    console.log('Starting migration...');

    // Create bookings table
    await promisePool.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        booking_reference VARCHAR(20) UNIQUE NOT NULL,
        car_id INT NOT NULL,
        customer_name VARCHAR(100) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        email VARCHAR(100) DEFAULT NULL,
        booking_type ENUM('Purchase Inquiry', 'Test Drive', 'Contact Seller') NOT NULL DEFAULT 'Purchase Inquiry',
        preferred_date DATE DEFAULT NULL,
        preferred_time TIME DEFAULT NULL,
        message TEXT DEFAULT NULL,
        status ENUM('Pending', 'Contacted', 'Confirmed', 'Reschedule Requested', 'Cancelled', 'Rejected', 'Completed') NOT NULL DEFAULT 'Pending',
        admin_notes TEXT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE CASCADE,
        INDEX idx_booking_reference (booking_reference),
        INDEX idx_car_id (car_id),
        INDEX idx_status (status),
        INDEX idx_booking_type (booking_type),
        INDEX idx_created_at (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ Bookings table created');

    // Create deals table
    await promisePool.query(`
      CREATE TABLE IF NOT EXISTS deals (
        id INT AUTO_INCREMENT PRIMARY KEY,
        deal_reference VARCHAR(20) UNIQUE NOT NULL,
        booking_id INT DEFAULT NULL,
        car_id INT NOT NULL,
        customer_name VARCHAR(100) NOT NULL,
        customer_phone VARCHAR(20) NOT NULL,
        customer_email VARCHAR(100) DEFAULT NULL,
        asking_price DECIMAL(12, 2) NOT NULL,
        proposed_price DECIMAL(12, 2) DEFAULT NULL,
        agreed_price DECIMAL(12, 2) DEFAULT NULL,
        deal_status ENUM('New', 'Contacted', 'Negotiating', 'Deal Agreed', 'Payment Pending', 'Completed', 'Cancelled', 'On Hold') NOT NULL DEFAULT 'New',
        payment_status ENUM('Not Started', 'Pending', 'Partially Paid', 'Paid', 'Refunded') NOT NULL DEFAULT 'Not Started',
        payment_method VARCHAR(50) DEFAULT NULL,
        negotiation_notes TEXT DEFAULT NULL,
        admin_notes TEXT DEFAULT NULL,
        sale_date DATE DEFAULT NULL,
        cancelled_reason TEXT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL,
        FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE CASCADE,
        INDEX idx_deal_reference (deal_reference),
        INDEX idx_booking_id (booking_id),
        INDEX idx_car_id (car_id),
        INDEX idx_deal_status (deal_status),
        INDEX idx_payment_status (payment_status),
        INDEX idx_created_at (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ Deals table created');

    // Create reservation_history table
    await promisePool.query(`
      CREATE TABLE IF NOT EXISTS reservation_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        car_id INT NOT NULL,
        previous_availability ENUM('Available', 'Reserved', 'Sold') NOT NULL,
        new_availability ENUM('Available', 'Reserved', 'Sold') NOT NULL,
        changed_by VARCHAR(100) DEFAULT NULL,
        reason TEXT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE CASCADE,
        INDEX idx_car_id (car_id),
        INDEX idx_created_at (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ Reservation history table created');

    console.log('\n✅ Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
}

runMigration();
