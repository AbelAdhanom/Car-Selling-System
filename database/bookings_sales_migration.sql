-- Abel Car Corner - Bookings and Sales Management Migration
-- This migration adds booking, reservation, and sales/deal management capabilities

USE abel_car_corner_db;

-- Bookings Table
CREATE TABLE IF NOT EXISTS bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_reference VARCHAR(50) UNIQUE NOT NULL,
    car_id INT NOT NULL,
    customer_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100) DEFAULT NULL,
    booking_type ENUM('Test Drive', 'Purchase Inquiry', 'Inspection', 'General') NOT NULL DEFAULT 'Test Drive',
    preferred_date DATE NOT NULL,
    preferred_time TIME NOT NULL,
    message TEXT DEFAULT NULL,
    status ENUM('Pending', 'Contacted', 'Confirmed', 'Reschedule Requested', 'Completed', 'Cancelled', 'Rejected') NOT NULL DEFAULT 'Pending',
    admin_notes TEXT DEFAULT NULL,
    contacted_at TIMESTAMP NULL DEFAULT NULL,
    confirmed_at TIMESTAMP NULL DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE CASCADE,
    INDEX idx_booking_reference (booking_reference),
    INDEX idx_car_id (car_id),
    INDEX idx_status (status),
    INDEX idx_phone (phone),
    INDEX idx_preferred_date (preferred_date),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sales/Deals Table
CREATE TABLE IF NOT EXISTS deals (
    id INT AUTO_INCREMENT PRIMARY KEY,
    deal_reference VARCHAR(50) UNIQUE NOT NULL,
    booking_id INT DEFAULT NULL,
    car_id INT NOT NULL,
    customer_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100) DEFAULT NULL,
    asking_price DECIMAL(12, 2) NOT NULL,
    proposed_price DECIMAL(12, 2) DEFAULT NULL,
    agreed_price DECIMAL(12, 2) DEFAULT NULL,
    deal_status ENUM('New', 'Contacted', 'Negotiating', 'Deal Agreed', 'Payment Pending', 'Completed', 'Cancelled', 'On Hold') NOT NULL DEFAULT 'New',
    payment_status ENUM('Not Started', 'Pending', 'Partially Paid', 'Paid', 'Refunded') NOT NULL DEFAULT 'Not Started',
    payment_method ENUM('Cash', 'Bank Transfer', 'Check', 'Other', 'Not Specified') DEFAULT 'Not Specified',
    negotiation_notes TEXT DEFAULT NULL,
    internal_notes TEXT DEFAULT NULL,
    cancelled_reason TEXT DEFAULT NULL,
    sale_date DATE DEFAULT NULL,
    created_by INT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL,
    FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES admins(id) ON DELETE SET NULL,
    INDEX idx_deal_reference (deal_reference),
    INDEX idx_booking_id (booking_id),
    INDEX idx_car_id (car_id),
    INDEX idx_deal_status (deal_status),
    INDEX idx_payment_status (payment_status),
    INDEX idx_phone (phone),
    INDEX idx_sale_date (sale_date),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Vehicle Reservations Table (tracks active reservations to prevent double-booking)
CREATE TABLE IF NOT EXISTS vehicle_reservations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    car_id INT NOT NULL,
    booking_id INT DEFAULT NULL,
    deal_id INT DEFAULT NULL,
    reserved_by VARCHAR(100) NOT NULL,
    reserved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NULL DEFAULT NULL,
    status ENUM('Active', 'Expired', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Active',
    notes TEXT DEFAULT NULL,
    FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE CASCADE,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL,
    FOREIGN KEY (deal_id) REFERENCES deals(id) ON DELETE SET NULL,
    INDEX idx_car_id (car_id),
    INDEX idx_status (status),
    INDEX idx_expires_at (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create triggers to generate unique references
DELIMITER $$

-- Trigger for booking reference
CREATE TRIGGER IF NOT EXISTS before_booking_insert
BEFORE INSERT ON bookings
FOR EACH ROW
BEGIN
    IF NEW.booking_reference IS NULL OR NEW.booking_reference = '' THEN
        SET NEW.booking_reference = CONCAT('BK', YEAR(NOW()), LPAD(FLOOR(RAND() * 999999), 6, '0'));
    END IF;
END$$

-- Trigger for deal reference
CREATE TRIGGER IF NOT EXISTS before_deal_insert
BEFORE INSERT ON deals
FOR EACH ROW
BEGIN
    IF NEW.deal_reference IS NULL OR NEW.deal_reference = '' THEN
        SET NEW.deal_reference = CONCAT('DL', YEAR(NOW()), LPAD(FLOOR(RAND() * 999999), 6, '0'));
    END IF;
END$$

DELIMITER ;

-- Update inquiries table to add link to bookings if needed
ALTER TABLE inquiries 
ADD COLUMN IF NOT EXISTS booking_id INT DEFAULT NULL AFTER car_id,
ADD FOREIGN KEY IF NOT EXISTS fk_inquiries_booking (booking_id) REFERENCES bookings(id) ON DELETE SET NULL;

-- Add indexes if they don't exist
ALTER TABLE inquiries ADD INDEX IF NOT EXISTS idx_booking_id (booking_id);

