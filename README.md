# School Bus Booking System

A full-stack web application designed to streamline university transportation. This system allows students to book bus rides from specific locations to campus, while providing administrators with a comprehensive dashboard to manage the fleet, users, and schedules.

## Features

### Authentication & Security
* **Role-Based Access Control (RBAC):** Distinct portals for **Students** and **Admins**.
* **Secure Login:** JWT (JSON Web Token) authentication with `BCrypt` password hashing.
* **Password Recovery:** Secure "Forgot Password" flow using email verification codes (6-digit OTP).
* **Protected Routes:** Frontend route guards prevent unauthorized access to Admin pages.

### Student Portal
* **Dashboard:** View the next upcoming trip immediately upon login.
* **Smart Booking:** Select a pick-up location, and the system **automatically assigns** the correct bus.
* **Booking History:** View past and future scheduled rides.
* **Events:** Stay updated with school transport-related events.

### Admin Portal
* **Global Search:** Client-side real-time filtering for Users, Bookings, and Buses.
* **Fleet Management:** Add/Remove buses and assign drivers.
* **Location Management:** Manage pick-up "Villages" and destination Campuses.
* **Stats Overview:** Visual cards for total users, active bookings, and fleet status.

---

## Tech Stack

### Frontend (Client)
* **Framework:** React.js
* **Styling:** Tailwind CSS
* **Routing:** React Router DOM (v6)
* **HTTP Client:** Axios
* **Icons:** Lucide React
* **Notifications:** React Toastify

### Backend (Server)
* **Framework:** Spring Boot (Java)
* **Security:** Spring Security & JWT
* **Database:** MySQL (via JPA/Hibernate)
* **Email Service:** JavaMailSender (Gmail SMTP)

---

## Installation & Setup

### 1. Backend Setup (Spring Boot)
1.  Clone the repository.
2.  Navigate to `src/main/resources/application.properties`.
3.  Configure your Database and Email settings:
    ```properties
    # Database Configuration
    spring.datasource.url=jdbc:mysql://localhost:3306/school_bus_db
    spring.datasource.username=root
    spring.datasource.password=YOUR_DB_PASSWORD

    # Email Service (For Password Reset)
    spring.mail.host=smtp.gmail.com
    spring.mail.port=587
    spring.mail.username=rocksoft508@gmail.com
    spring.mail.password=YOUR_APP_PASSWORD
    spring.mail.properties.mail.smtp.auth=true
    spring.mail.properties.mail.smtp.starttls.enable=true
    ```
4.  Run the application. The server will start on **Port 8082**.

### 2. Frontend Setup (React)
1.  Navigate to the frontend folder.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm start
    # OR
    npm run dev
    ```
4.  Open your browser at `http://localhost:3000` (or `5173`).

---

## Usage Guide

### Logging In
* **Admin:** Access the dashboard to manage the system.
* **Student:** Access the booking interface.
* *Note:* If you are a new user, register as a Student or an Admin from the dropdown.

### Booking a Ride (Student)
1.  Go to **"New Booking"**.
2.  Select your **Pick-up Location**.
    * *The system will auto-lock the correct Bus for that route.*
3.  Choose your **Destination** (e.g., Masoro Campus).
4.  Select Date & Time.
5.  Confirm.

### Managing Data (Admin)
* Use the **Search Bar** in the top navigation or dashboard to instantly find any booking, user, or bus.
* Navigate to **"Fleet Management"** to add new buses or update driver details.

---

## API Endpoints Overview

| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/users/login` | Authenticate user & get Token | Public |
| `POST` | `/api/users/register` | Create a new Student account | Public |
| `POST` | `/api/users/forgot-password` | Request password reset code | Public |
| `POST` | `/api/bookings` | Create a new booking | Student |
| `GET` | `/api/bookings` | Get all bookings (Admin) or My bookings (Student) | Auth |
| `GET` | `/api/buses` | Get list of all buses | Auth |

---

