CREATE DATABASE IF NOT EXISTS foodshare_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE foodshare_db;
CREATE TABLE IF NOT EXISTS users (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL,
 email VARCHAR(190) NOT NULL UNIQUE, phone VARCHAR(25), password_hash VARCHAR(255) NOT NULL,
 role ENUM('donor','recipient','volunteer','admin') NOT NULL DEFAULT 'donor',
 is_active TINYINT(1) NOT NULL DEFAULT 1, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS donations (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, donor_id BIGINT UNSIGNED NOT NULL,
 food_name VARCHAR(150) NOT NULL, category VARCHAR(80) NOT NULL, quantity DECIMAL(10,2) NOT NULL,
 unit VARCHAR(30) NOT NULL DEFAULT 'servings', location VARCHAR(255) NOT NULL,
 expiry_date DATE NOT NULL, description TEXT, image_url VARCHAR(500),
 status ENUM('available','reserved','completed','expired','cancelled') NOT NULL DEFAULT 'available',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 CONSTRAINT fk_donation_user FOREIGN KEY (donor_id) REFERENCES users(id),
 INDEX idx_donation_status_expiry(status,expiry_date), INDEX idx_donation_donor(donor_id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS food_requests (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, donation_id BIGINT UNSIGNED NOT NULL,
 requester_id BIGINT UNSIGNED NOT NULL, quantity DECIMAL(10,2) NOT NULL, reason TEXT,
 status ENUM('pending','approved','rejected','completed','cancelled') NOT NULL DEFAULT 'pending',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 CONSTRAINT fk_request_donation FOREIGN KEY (donation_id) REFERENCES donations(id),
 CONSTRAINT fk_request_user FOREIGN KEY (requester_id) REFERENCES users(id),
 INDEX idx_request_status(status), INDEX idx_request_user(requester_id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS volunteers (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL,
 availability VARCHAR(150) NOT NULL, skills VARCHAR(255), message TEXT,
 status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_volunteer_user FOREIGN KEY (user_id) REFERENCES users(id), INDEX idx_volunteer_status(status)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS contact_messages (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL,
 email VARCHAR(190) NOT NULL, subject VARCHAR(180), message TEXT NOT NULL,
 status ENUM('new','read','closed') NOT NULL DEFAULT 'new', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
-- Create the first administrator securely with the included one-time create_admin.php script.
