const express = require('express');
const router = express.Router();
const carController = require('../controllers/carController');
const inquiryController = require('../controllers/inquiryController');
const bookingController = require('../controllers/bookingController');
const settingsController = require('../controllers/settingsController');

// Car routes
router.get('/cars', carController.getAllCars);
router.get('/cars/featured', carController.getFeaturedCars);
router.get('/cars/:id', carController.getCarById);
router.get('/cars/:id/related', carController.getRelatedCars);

// Inquiry routes
router.post('/inquiries', inquiryController.createInquiry);

// Booking routes (public)
router.post('/bookings', bookingController.createBooking);
router.get('/bookings/status', bookingController.getBookingStatus);

// Customer notifications (public)
router.get('/notifications/:phone', bookingController.getCustomerNotifications);
router.patch('/notifications/:id/read', bookingController.markNotificationAsRead);
router.patch('/notifications/:phone/read-all', bookingController.markAllNotificationsAsRead);

// Settings routes
router.get('/site-settings', settingsController.getSettings);

module.exports = router;
