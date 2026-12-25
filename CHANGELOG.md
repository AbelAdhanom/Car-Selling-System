# Changelog

All notable changes to Abel Car Corner - Car Selling System will be documented in this file.

## [1.0.1] - 2024-12-25

### Added
- Settings page for admin profile and password management
- Admin can update name and email
- Admin can change password securely
- Professional "Need Help" contact table on booking status page
- Complete settings API endpoints

### Fixed
- Backend settingsController.js - Fixed getSettings() function
- Backend database connections - Using promisePool consistently
- Dashboard loading issues - All endpoints working
- Settings page API integration - Using settingsAPI properly
- Backend server stability - Proper error handling

### Changed
- Improved contact information display on booking status page
- Enhanced error logging in Dashboard and Settings components
- Updated navigation to include Settings link with divider

### Backend Updates
- Added `getProfile()` endpoint - GET /api/admin/profile
- Added `updateProfile()` endpoint - PUT /api/admin/profile
- Added `updatePassword()` endpoint - PUT /api/admin/password
- Added `getSettings()` endpoint - GET /api/site-settings (public)
- Fixed all database queries to use promisePool
- Improved error handling in all controllers

### Frontend Updates
- Created Settings page component with profile and password management
- Added settingsAPI to services/api.js
- Updated DashboardLayout with Settings navigation
- Enhanced BookingStatus page with professional contact table
- Improved error messages and logging

### Security
- Password validation (minimum 6 characters)
- Current password verification before changes
- Email uniqueness validation
- Bcrypt password hashing
- JWT authentication for all admin endpoints

---

## [1.0.0] - 2024-12-25

### Initial Release
- Complete car selling system with admin panel and public website
- Backend API with Node.js, Express, and MySQL
- Admin dashboard with statistics and management tools
- Public website with car listings and booking system
- Real-time notification system
- Sales and deals tracking
- Customer inquiry management
- Booking appointment system
- Image upload and management
- JWT authentication
- Responsive design for all screen sizes
