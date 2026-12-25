-- Abel Car Corner Database Schema
-- MySQL Database for Car Selling System

CREATE DATABASE IF NOT EXISTS abel_car_corner_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE abel_car_corner_db;

-- Admins Table
CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Cars Table
CREATE TABLE IF NOT EXISTS cars (
    id INT AUTO_INCREMENT PRIMARY KEY,
    make VARCHAR(50) NOT NULL,
    model VARCHAR(100) NOT NULL,
    year INT NOT NULL,
    price DECIMAL(12, 2) NOT NULL,
    mileage INT DEFAULT NULL,
    `condition` ENUM('New', 'Used', 'Certified Pre-Owned') NOT NULL DEFAULT 'Used',
    fuel_type ENUM('Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG', 'LPG') NOT NULL DEFAULT 'Petrol',
    transmission ENUM('Manual', 'Automatic', 'Semi-Automatic', 'CVT') NOT NULL DEFAULT 'Manual',
    color VARCHAR(50) DEFAULT NULL,
    engine_size VARCHAR(20) DEFAULT NULL,
    vin VARCHAR(100) DEFAULT NULL,
    short_description VARCHAR(255) DEFAULT NULL,
    description TEXT DEFAULT NULL,
    `status` ENUM('Draft', 'Published') NOT NULL DEFAULT 'Draft',
    availability ENUM('Available', 'Reserved', 'Sold') NOT NULL DEFAULT 'Available',
    is_featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_make (make),
    INDEX idx_model (model),
    INDEX idx_year (year),
    INDEX idx_price (price),
    INDEX idx_status_availability (status, availability),
    INDEX idx_is_featured (is_featured),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Car Images Table
CREATE TABLE IF NOT EXISTS car_images (
    id INT AUTO_INCREMENT PRIMARY KEY,
    car_id INT NOT NULL,
    image_path VARCHAR(255) NOT NULL,
    original_filename VARCHAR(255) DEFAULT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE CASCADE,
    INDEX idx_car_id (car_id),
    INDEX idx_is_primary (is_primary),
    INDEX idx_display_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Inquiries Table
CREATE TABLE IF NOT EXISTS inquiries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100) DEFAULT NULL,
    car_id INT DEFAULT NULL,
    message TEXT NOT NULL,
    `status` ENUM('New', 'Contacted', 'Closed') NOT NULL DEFAULT 'New',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE SET NULL,
    INDEX idx_status (status),
    INDEX idx_car_id (car_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Site Settings Table
CREATE TABLE IF NOT EXISTS site_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT DEFAULT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_setting_key (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert Default Site Settings
INSERT INTO site_settings (setting_key, setting_value) VALUES
('company_name', 'Abel Car Corner'),
('business_description', 'Car Selling'),
('owner_name', 'Abel Adhanom'),
('location', 'Mekelle, Tigray, Ethiopia'),
('phone', '+251900097170'),
('currency', 'ETB'),
('timezone', 'Africa/Addis_Ababa'),
('about_text', 'Abel Car Corner is your trusted partner in finding the perfect vehicle. We offer a wide selection of quality cars with transparent pricing and excellent customer service.')
ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value);
