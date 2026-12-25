const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const adminCarController = require('../controllers/adminCarController');
const inquiryController = require('../controllers/inquiryController');
const bookingController = require('../controllers/bookingController');
const dealController = require('../controllers/dealController');
const dashboardController = require('../controllers/dashboardController');
const settingsController = require('../controllers/settingsController');
const authMiddleware = require('../middleware/auth');
const { upload, handleMulterError } = require('../middleware/upload');

// Auth routes (no auth required)
router.post('/auth/login', authController.login);

// Protected routes (auth required)
router.use(authMiddleware);

router.get('/auth/me', authController.getMe);
router.post('/auth/logout', authController.logout);

// Dashboard
router.get('/dashboard', dashboardController.getDashboardStats);

// Car management
router.get('/cars', adminCarController.getAllCars);
router.get('/cars/:id', adminCarController.getCarById);
router.post('/cars', upload.array('images', 10), handleMulterError, adminCarController.createCar);
router.put('/cars/:id', adminCarController.updateCar);
router.delete('/cars/:id', adminCarController.deleteCar);
router.patch('/cars/:id/availability', adminCarController.updateAvailability);

// Car image management
router.post('/cars/:id/images', upload.array('images', 10), handleMulterError, adminCarController.uploadImages);
router.delete('/cars/:id/images/:imageId', adminCarController.deleteImage);
router.patch('/cars/:id/images/:imageId/primary', adminCarController.setPrimaryImage);

// Inquiry management
router.get('/inquiries', inquiryController.getAllInquiries);
router.patch('/inquiries/:id/status', inquiryController.updateInquiryStatus);
router.delete('/inquiries/:id', inquiryController.deleteInquiry);

// Booking management
router.get('/bookings', bookingController.getAllBookings);
router.get('/bookings/:id', bookingController.getBookingById);
router.patch('/bookings/:id/status', bookingController.updateBookingStatus);
router.delete('/bookings/:id', bookingController.deleteBooking);

// Deal/Sales management
router.get('/deals', dealController.getAllDeals);
router.get('/deals/:id', dealController.getDealById);
router.post('/deals', dealController.createDeal);
router.put('/deals/:id', dealController.updateDeal);
router.post('/deals/:id/complete', dealController.completeSale);
router.post('/deals/:id/cancel', dealController.cancelDeal);
router.delete('/deals/:id', dealController.deleteDeal);

// Settings
router.get('/profile', settingsController.getProfile);
router.put('/profile', settingsController.updateProfile);
router.put('/password', settingsController.updatePassword);
router.put('/site-settings', settingsController.updateSettings);

module.exports = router;
