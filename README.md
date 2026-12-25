# Abel Car Corner - Car Selling System

A comprehensive full-stack web application for managing a car dealership business, built with React, Node.js, Express, and MySQL.

## 🚗 Features

### Admin Panel
- **Dashboard**: Real-time statistics and analytics
- **Car Management**: Add, edit, delete, and manage car inventory
- **Inquiry Management**: Handle customer inquiries and leads
- **Booking System**: Manage test drive and viewing appointments
- **Sales & Deals**: Track negotiations and completed sales
- **Notifications**: Real-time updates for bookings and inquiries
- **Settings**: Update admin profile and password

### Public Website
- **Car Listings**: Browse available cars with advanced filtering
- **Car Details**: Detailed information with image gallery
- **Contact System**: Submit inquiries about specific cars
- **Booking System**: Schedule test drives and viewings
- **Booking Status Tracker**: Check appointment status online
- **Responsive Design**: Mobile-friendly interface

## 🛠️ Tech Stack

### Frontend
- **React** (Vite)
- **React Router** for navigation
- **Axios** for API calls
- **Lucide React** for icons
- CSS3 for styling

### Backend
- **Node.js** with Express.js
- **MySQL** database
- **JWT** authentication
- **Bcrypt** for password hashing
- **Multer** for file uploads
- **CORS** enabled

### Database
- MySQL with optimized schema
- Foreign key relationships
- Indexed queries for performance

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v14 or higher)
- **npm** or **yarn**
- **MySQL** (via XAMPP or standalone)
- **Git**

## 🚀 Installation

### 1. Clone the Repository
```bash
git clone https://github.com/AbelAdhanom/abel-car-corner.git
cd abel-car-corner
```

### 2. Database Setup
1. Start XAMPP and run MySQL
2. Open phpMyAdmin (http://localhost/phpmyadmin)
3. Create a new database named `abel_car_corner_db`
4. Import the SQL file:
   ```sql
   source database/abel_car_corner.sql
   ```

### 3. Backend Setup
```bash
cd backend
npm install

# Copy environment variables
cp .env.example .env

# Update .env with your database credentials
# DB_HOST=localhost
# DB_USER=root
# DB_PASSWORD=
# DB_NAME=abel_car_corner_db

# Start the backend server
npm run dev
```

The backend will run on `http://localhost:5000`

### 4. Admin Panel Setup
```bash
cd admin
npm install

# Copy environment variables
cp .env.example .env

# Start the admin panel
npm run dev
```

The admin panel will run on `http://localhost:5174`

### 5. Frontend Website Setup
```bash
cd frontend
npm install

# Copy environment variables
cp .env.example .env

# Start the frontend
npm run dev
```

The public website will run on `http://localhost:5175`

## 🔑 Default Admin Credentials

After setting up the database, use these credentials to login:

```
Email: admin@abelcarcorner.com
Password: admin123
```

**⚠️ IMPORTANT**: Change the default password immediately after first login!

## 📁 Project Structure

```
abel-car-corner/
├── backend/              # Node.js/Express backend
│   ├── config/          # Database configuration
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Custom middleware
│   ├── routes/          # API routes
│   ├── uploads/         # Uploaded images
│   └── server.js        # Entry point
│
├── admin/               # React admin panel
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── layouts/     # Layout components
│   │   ├── pages/       # Page components
│   │   ├── services/    # API services
│   │   └── styles/      # Global styles
│   └── package.json
│
├── frontend/            # React public website
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── services/    # API services
│   │   └── styles/      # Global styles
│   └── package.json
│
└── database/            # SQL schema files
```

## 🔗 API Endpoints

### Public Endpoints
```
GET    /api/cars                    - Get all cars
GET    /api/cars/featured           - Get featured cars
GET    /api/cars/:id                - Get car details
POST   /api/inquiries               - Submit inquiry
POST   /api/bookings                - Create booking
GET    /api/bookings/status         - Check booking status
GET    /api/site-settings           - Get site settings
```

### Admin Endpoints (Authentication Required)
```
POST   /api/admin/auth/login        - Admin login
GET    /api/admin/dashboard         - Dashboard stats
GET    /api/admin/cars              - Get all cars
POST   /api/admin/cars              - Create car
PUT    /api/admin/cars/:id          - Update car
DELETE /api/admin/cars/:id          - Delete car
GET    /api/admin/inquiries         - Get inquiries
GET    /api/admin/bookings          - Get bookings
GET    /api/admin/deals             - Get deals
GET    /api/admin/profile           - Get admin profile
PUT    /api/admin/profile           - Update profile
PUT    /api/admin/password          - Change password
```

## 🔐 Environment Variables

### Backend (.env)
```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=abel_car_corner_db
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
```

### Admin & Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

## 🌟 Key Features Explained

### Authentication & Security
- JWT-based authentication
- Password hashing with bcrypt
- Protected admin routes
- Session management

### File Upload System
- Multiple image upload per car
- Image resizing and optimization
- Primary image selection
- Secure file storage

### Notification System
- Real-time booking notifications
- Status update alerts
- Phone-based notification tracking

### Booking System
- Customer appointment scheduling
- Status tracking with unique reference
- Admin management dashboard
- Automatic notification creation

### Sales & Deals Management
- Track deal progress from inquiry to sale
- Payment status monitoring
- Multiple payment methods support
- Sales reporting

## 📱 Screenshots

*(Add screenshots of your application here)*

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👨‍💻 Developer

**Abel Adhanom**
- GitHub: [@AbelAdhanom](https://github.com/AbelAdhanom)
- Repository: [Car-Selling-System](https://github.com/AbelAdhanom/Car-Selling-System)

## 🙏 Acknowledgments

- Icons by [Lucide](https://lucide.dev/)
- UI inspiration from modern car dealership websites
- Built with ❤️ for Abel Car Corner

## 📞 Support

For support, email admin@abelcarcorner.com or open an issue in this repository.

---

**Made with ❤️ by Abel Adhanom**
