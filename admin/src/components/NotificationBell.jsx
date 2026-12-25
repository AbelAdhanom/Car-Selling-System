import { useState, useEffect, useRef } from 'react';
import { Bell, Check, X, Eye, Calendar, DollarSign, MessageSquare } from 'lucide-react';
import { bookingsAPI, inquiriesAPI } from '../services/api';
import './NotificationBell.css';

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef(null);

  useEffect(() => {
    fetchNotifications();
    // Poll for new notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Close dropdown when clicking outside
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      // Fetch recent bookings (last 24 hours, pending/contacted status)
      const bookingsResponse = await bookingsAPI.getAll({
        status: 'Pending',
        limit: 5
      });
      
      // Fetch new inquiries
      const inquiriesResponse = await inquiriesAPI.getAll({
        status: 'New',
        limit: 5
      });

      const bookings = bookingsResponse.data.data.bookings || [];
      const inquiries = inquiriesResponse.data.data.inquiries || [];

      // Create notification objects
      const bookingNotifs = bookings.map(booking => ({
        id: `booking-${booking.id}`,
        type: 'booking',
        icon: Calendar,
        title: 'New Booking Request',
        message: `${booking.customer_name} - ${booking.make} ${booking.model}`,
        time: new Date(booking.created_at),
        link: '/bookings',
        data: booking
      }));

      const inquiryNotifs = inquiries.map(inquiry => ({
        id: `inquiry-${inquiry.id}`,
        type: 'inquiry',
        icon: MessageSquare,
        title: 'New Customer Inquiry',
        message: `${inquiry.customer_name} - ${inquiry.car_make || 'General'} ${inquiry.car_model || 'Inquiry'}`,
        time: new Date(inquiry.created_at),
        link: '/inquiries',
        data: inquiry
      }));

      const allNotifications = [...bookingNotifs, ...inquiryNotifs]
        .sort((a, b) => b.time - a.time)
        .slice(0, 10);

      setNotifications(allNotifications);
      setUnreadCount(allNotifications.length);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const handleMarkAllAsRead = () => {
    setUnreadCount(0);
    setShowDropdown(false);
  };

  const handleNotificationClick = (notification) => {
    // Navigate to the relevant page
    window.location.href = notification.link;
  };

  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - date) / 1000);
    
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="notification-bell" ref={dropdownRef}>
      <button
        className="notification-button"
        onClick={() => setShowDropdown(!showDropdown)}
        aria-label="Notifications"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="notification-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
        )}
      </button>

      {showDropdown && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <h3>Notifications</h3>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="mark-read-btn"
              >
                <Check size={16} />
                Mark all as read
              </button>
            )}
          </div>

          <div className="notification-list">
            {notifications.length === 0 ? (
              <div className="no-notifications">
                <Bell size={48} />
                <p>No new notifications</p>
                <span>You're all caught up!</span>
              </div>
            ) : (
              notifications.map((notification) => {
                const Icon = notification.icon;
                return (
                  <div
                    key={notification.id}
                    className="notification-item"
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <div className={`notification-icon ${notification.type}`}>
                      <Icon size={18} />
                    </div>
                    <div className="notification-content">
                      <p className="notification-title">{notification.title}</p>
                      <p className="notification-message">{notification.message}</p>
                      <span className="notification-time">{getTimeAgo(notification.time)}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {notifications.length > 0 && (
            <div className="notification-footer">
              <a href="/bookings" className="view-all-link">
                View All Notifications
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
