# 🔐 Abel Car Corner - Login Credentials

## ✅ All Systems Running!

### 🌐 Access URLs

| Service | URL | Status |
|---------|-----|--------|
| **Backend API** | http://localhost:5000 | ✅ Running |
| **Public Website** | http://localhost:5173 | ✅ Running |
| **Admin Dashboard** | http://localhost:5174 | ✅ Running |

## 👤 Admin Login Credentials

### Admin Dashboard Login
- **URL**: http://localhost:5174
- **Email**: `admin@abelcarcorner.com`
- **Password**: `admin123`

⚠️ **Important**: Please change this password after your first login!

## 📊 Database Information

- **Database Name**: `abel_car_corner_db`
- **MySQL Host**: localhost
- **MySQL User**: root
- **phpMyAdmin**: http://localhost/phpmyadmin

## 🚀 Quick Start Guide

### 1. Access Public Website
Open your browser and go to: **http://localhost:5173**
- Browse cars (none yet - add some in admin!)
- View featured cars section
- Use contact form

### 2. Login to Admin Dashboard
1. Open: **http://localhost:5174**
2. Enter email: `admin@abelcarcorner.com`
3. Enter password: `admin123`
4. Click "Login"

### 3. Add Your First Car
1. After login, click "Cars" in the sidebar
2. Click "Add New Car" button
3. Fill in car details:
   - Make (e.g., Toyota)
   - Model (e.g., Corolla)
   - Year (e.g., 2020)
   - Price (e.g., 500000)
   - Select condition, fuel type, transmission
4. **Upload Images**:
   - Click "Choose Files"
   - Select car photos from your computer
   - Click on one image to set as main
5. Set status to "Published"
6. Click "Save Car"
7. Go to public website to see your car!

## 📸 Testing Image Upload

The image upload feature is the core functionality. To test:

1. **Prepare test images**: Have 3-5 car images ready on your computer
2. **Login to admin**: Use credentials above
3. **Add car**: Fill in all details
4. **Upload images**: Click "Choose Files" and select multiple images
5. **Set main image**: Click on the image you want as the main photo
6. **Save**: Click "Save Car"
7. **Verify**: Visit public website to see your car with images

## 🔧 If Something Goes Wrong

### Backend Not Responding
```powershell
# Check if backend is running
# Should see: ✅ MySQL database connected successfully
# Running on: http://localhost:5000
```

### Frontend Shows Blank Page
- Make sure you're using: http://localhost:5175 (not 5173)
- Check browser console for errors (F12)
- Refresh the page (Ctrl + F5)

### Admin Dashboard Not Loading
- Make sure you're using: http://localhost:5176 (not 5174)
- Clear browser cache
- Try in incognito/private window

### Can't Login
- Email: `admin@abelcarcorner.com` (exactly as shown)
- Password: `admin123` (exactly as shown)
- Check caps lock is off

## 📱 Responsive Design

The website works on:
- ✅ Desktop computers
- ✅ Laptops
- ✅ Tablets
- ✅ Mobile phones

## 🎨 Features Available

### Public Website
- ✅ Homepage with hero section
- ✅ Featured cars
- ✅ Car listing with filters
- ✅ Car details with image gallery
- ✅ Contact form
- ✅ About page

### Admin Dashboard
- ✅ Dashboard with statistics
- ✅ Car management (add, edit, delete)
- ✅ **Image upload from computer**
- ✅ Multiple images per car
- ✅ Set primary image
- ✅ Inquiry management
- ✅ Update car availability

## 💾 Data Management

### Current Data
- **Cars**: 0 (add your first car!)
- **Inquiries**: 0
- **Admins**: 1 (you!)

### Adding More Admins
Currently, you can only add admins through the database. To add another admin:
1. Go to phpMyAdmin
2. Select `abel_car_corner_db`
3. Click on `admins` table
4. Click "Insert"
5. Add name, email, and password (will be hashed automatically by backend)

## 🔒 Security Notes

✅ Passwords are encrypted with bcrypt
✅ Admin routes are protected
✅ Image uploads are validated
✅ SQL injection prevented

⚠️ For production use:
- Change JWT_SECRET in backend/.env
- Use strong admin password
- Set up HTTPS
- Configure proper MySQL user

## 📝 Business Information

**Company**: Abel Car Corner  
**Business**: Car Selling  
**Owner**: Abel Adhanom  
**Location**: Mekelle, Tigray, Ethiopia  
**Phone**: +251 900 097 170

---

**Everything is ready! Start by logging into the admin dashboard and adding your first car!** 🚗✨

**Admin Login**: http://localhost:5174  
**Email**: admin@abelcarcorner.com  
**Password**: admin123
