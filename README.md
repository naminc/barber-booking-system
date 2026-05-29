# Barber Booking System

<div align="center">

![Barber Booking System](https://img.shields.io/badge/Status-Live-brightgreen)
![React](https://img.shields.io/badge/React-18.x-blue)
![Node.js](https://img.shields.io/badge/Node.js-Express-green)
![Database](https://img.shields.io/badge/Database-MySQL-orange)

_A modern full-stack barber booking platform for seamless appointment management_

[Live Demo](#demo) • [Project Structure](#project-structure) • [Features](#features) • [Setup](#setup)

</div>

---

## Overview

A comprehensive **barber booking platform** that enables customers to schedule haircut appointments while providing administrators with powerful tools to manage services, staff, and bookings efficiently.

### Tech Stack

- **Frontend:** React.js, Tailwind CSS, Vite
- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **ORM:** Prisma
- **Authentication:** JWT
- **File Upload:** Multer
- **Deployment:** Vercel

---

## Demo

### Live Application

| Platform            | URL                                                  | Description                                        |
| ------------------- | ---------------------------------------------------- | -------------------------------------------------- |
| **Customer Portal** | [https://naminc.app](https://naminc.app)             | Book appointments, choose barbers, manage bookings |
| **Admin Dashboard** | [https://naminc.app/admin](https://naminc.app/admin) | Manage services, staff, and schedules              |

### Demo Credentials

```
Admin Account:
├── Username: admin@naminc.dev
└── Password: naminc
```

---

## Features

### Customer Features

- User registration and authentication
- Browse available services and pricing
- Select preferred barber/stylist
- Choose appointment time slots
- View booking history
- Profile management
- Contact form submission

### Admin Features

- Comprehensive dashboard
- Service management (CRUD operations)
- Staff management
- User management
- Booking oversight
- Contact message handling
- Settings configuration
- Image upload for services/staff

---

## Project Structure

```
barber-booking/
├── client/                             # Frontend React Application
│   ├── src/
│   │   ├── api/                        # API client modules
│   │   │   ├── authApi.js
│   │   │   ├── axiosClient.js
│   │   ├── components/                 # Reusable UI components
│   │   │   ├── Admin/
│   │   │   │   ├── Navbar.jsx
│   │   │   │   └── Sidebar.jsx
│   │   │   ├── About.jsx
│   │   │   ├── Contact.jsx
│   │   │   ├── ErrorState.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Header.jsx
│   │   ├── context/                    # React Context providers
│   │   │   ├── BookingContext.jsx
│   │   │   └── SettingsContext.jsx
│   │   ├── hooks/                      # Custom React hooks
│   │   │   ├── useAuth.js
│   │   │   ├── useAvatar.js
│   │   ├── layouts/                    # Layout components
│   │   │   └── AdminLayout.jsx
│   │   ├── pages/                      # Page components
│   │   │   ├── Admin/
│   │   │   │   ├── AddBooking.jsx
│   │   │   │   ├── Bookings.jsx
│   │   │   │   ├── Contacts.jsx
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── Settings.jsx
│   │   │   │   ├── ServiceManagement/
│   │   │   │   │   ├── AddService.jsx
│   │   │   │   │   ├── EditService.jsx
│   │   │   │   │   ├── Services.jsx
│   │   │   │   │   └── components/
│   │   │   │   ├── StaffManagement/
│   │   │   │   └── UserManagement/
│   │   │   ├── ForgotPassword.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── Register.jsx
│   │   ├── routes/                     # Route protection components
│   │   │   ├── GuestRoute.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── utils/                      # Utility functions
│   │   │   ├── auth.js
│   │   │   └── scrollToId.js
│   │   ├── App.jsx                     # Main App component
│   │   ├── main.jsx                    # Application entry point
│   │   ├── index.css                   # Global styles
│   │   └── theme.css                   # Theme configuration
│   ├── public/                         # Static assets
│   │   └── vite.svg
│   ├── imgs/                           # Image assets
│   │   ├── hero.jpg
│   │   └── [other images...]
│   ├── index.html                      # HTML template
│   ├── package.json                    # Frontend dependencies
│   ├── tailwind.config.js              # Tailwind CSS config
│   ├── vite.config.js                  # Vite configuration
│   └── vercel.json                     # Vercel deployment config
│
├── server/                             # Backend Node.js Application
│   ├── src/
│   │   ├── config/                     # Database configuration
│   │   │   └── prisma.js
│   │   ├── controllers/                # Route controllers
│   │   │   ├── authController.js
│   │   ├── middlewares/                # Express middlewares
│   │   │   ├── authMiddleware.js
│   │   │   ├── roleMiddleware.js
│   │   │   ├── upload.js
│   │   │   └── validate.js
│   │   ├── models/                     # Database models
│   │   │   └── User.js
│   │   ├── routes/                     # API routes
│   │   │   ├── authRoutes.js
│   │   ├── services/                   # Business logic services
│   │   │   ├── authService.js
│   │   ├── utils/                      # Utility functions
│   │   │   └── helpers.js
│   │   ├── validations/                # Input validation schemas
│   │   │   └── userValidation.js
│   │   └── app.js                      # Express app configuration
│   ├── public/uploads/                 # Runtime file uploads (ignored in git)
│   │   └── [uploaded images...]
│   ├── public/seed-uploads/             # Seeded images (committed)
│   │   └── [seed images...]
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── server.js                       # Server entry point
│   ├── db_sample.sql                   # Sample database data
│   └── package.json                    # Backend dependencies
│
├── package.json                        # Root package configuration
├── package-lock.json                   # Dependency lock file
└── README.md                           # Project documentation
```

---

## Setup

### Prerequisites

- Node.js (v18 or higher)
- MySQL database
- npm or yarn

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/naminc/barber-booking-system.git
   cd barber-booking-system
   ```

2. **Install dependencies**

   ```bash
   # Install root dependencies
   npm install

   # Install client dependencies
   cd client
   npm install

   # Install server dependencies
   cd ../server
   npm install
   ```

3. **Environment configuration**

   ```bash
   # Create .env file in server directory
   cd server
   cp .env.example .env

   # Configure your environment variables
   DATABASE_URL=mysql://root:@localhost:3306/barber_db
   JWT_SECRET=your_super_secret_key
   ```

4. **Run migrations and seed data**

   ```bash
   # From server directory
   npx prisma migrate dev
   npx prisma db seed
   ```

5. **Run the application**

   ```bash
   # Start the server (from server directory)
   cd server
   npm run dev

   # Start the client (from client directory)
   cd client
   npm run dev
   ```

### Development

- **Client:** http://localhost:5173
- **Server:** http://localhost:3000
- **API:** http://localhost:3000/api

---

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

<div align="center">

**Made by Ngo Dinh Nam**

[Star this repo](https://github.com/naminc/barber-booking-system.git) • [Report Bug](https://github.com/naminc/barber-booking-system/issues) • [Request Feature](https://github.com/naminc/barber-booking-system/issues)

</div>
