import { useState, useEffect, useRef } from 'react';
import { Bell, X, CheckCheck, Clock } from 'lucide-react';
import './NotificationButton.css';

const NotificationButton = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  // Get phone from localStorage (saved during booking)
  const getCustomerPhone = () => {
    return localStorage.getItem('customerPhone');
  };

  const fetchNotifications = async () => {
    const phone = getCustomerPhone();
    if (!phone) {
      console.log('No customer phone saved. Book a car or check booking status to enable notifications.');
      return;
    }

    try {
      setLoading(true);
      console.log('Fetching notifications for phone:', phone);
      const response = await fetch(`${API_URL}/notifications/${encodeURIComponent(phone)}`);
      const data = await response.json();

      console.log('Notifications response:', data);

      if (data.success) {
        setNotifications(data.data.notifications);
        setUnreadCount(data.data.unreadCount);
        console.log(`Loaded ${data.data.notifications.length} notifications, ${data.data.unreadCount} unread`);
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      await fetch(`${API_URL}/notifications/${notificationId}/read`, {
        method: 'PATCH'
      });
      
      // Update local state
      setNotifications(notifications.map(n => 
        n.id === notificationId ? { ...n, is_read: true } : n
      ));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    const phone = getCustomerPhone();
    if (!phone) return;

    try {
      await fetch(`${API_URL}/notifications/${encodeURIComponent(phone)}/read-all`, {
        method: 'PATCH'
      });
      
      // Update local state
      setNotifications(notifications.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  const handleToggle = () => {
    if (!isOpen) {
      fetchNotifications();
    }
    setIsOpen(!isOpen);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getNotificationIcon = (type) => {
    if (type === 'booking_confirmed') return '✅';
    if (type === 'booking_contacted') return '📞';
    if (type === 'booking_cancelled' || type === 'booking_rejected') return '❌';
    if (type === 'booking_rescheduled') return '📅';
    if (type === 'booking_completed') return '🎉';
    return '🔔';
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Auto-refresh every 30 seconds if customer has phone saved
  useEffect(() => {
    const phone = getCustomerPhone();
    if (phone) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, []);

  return (
    <div className="notification-container" ref={dropdownRef}>
      <button
        className="notification-btn-public"
        onClick={handleToggle}
        aria-label="Notifications"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="notification-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
        )}
      </button>

      {isOpen && (
        <div className="notification-dropdown-public">
          <div className="notification-header-public">
            <h3>Notifications</h3>
            {unreadCount > 0 && (
              <button onClick={markAllAsRead} className="mark-all-read-btn">
                <CheckCheck size={16} />
                Mark all read
              </button>
            )}
          </div>

          <div className="notification-list-public">
            {loading ? (
              <div className="notification-loading">
                <div className="spinner-small"></div>
                <p>Loading...</p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="notification-empty">
                <Bell size={48} className="empty-icon" />
                <p>No notifications yet</p>
                <small>Book a car to receive updates here</small>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`notification-item-public ${!notification.is_read ? 'unread' : ''}`}
                  onClick={() => !notification.is_read && markAsRead(notification.id)}
                >
                  <div className="notification-icon-public">
                    {getNotificationIcon(notification.notification_type)}
                  </div>
                  <div className="notification-content-public">
                    <div className="notification-title-public">{notification.title}</div>
                    <div className="notification-message-public">{notification.message}</div>
                    <div className="notification-meta-public">
                      <Clock size={12} />
                      {formatDate(notification.created_at)}
                      {notification.booking_reference && (
                        <span className="notification-ref"> • {notification.booking_reference}</span>
                      )}
                    </div>
                  </div>
                  {!notification.is_read && (
                    <div className="notification-unread-dot"></div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationButton;
