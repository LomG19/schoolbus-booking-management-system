import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Existing Components
import Login from './Components/Login'; 
import Student_Dashboard from './Components/Student_Dashboard';
import MakeBooking from './Components/MakeBooking';
import MyBookings from './Components/MyBookings';
import Admin_Dashboard from './Components/Admin_Dashboard';
import ProtectedRoute from './Components/ProtectedRoute';
import Admin_Buses from './Components/Admin_buses';
import Admin_Locations from './Components/Admin_Locations';
import Admin_Users from './Components/Admin_Users';
import Admin_Events from './Components/Admin_Events';
import SchoolEvent from './Components/SchoolEvent';

// ✅ ADDED THIS IMPORT
import Admin_Bookings from './Components/Admin_Bookings';

function App() {
  const token = localStorage.getItem("token");
  const rawRole = localStorage.getItem("role");
  
  const isAdmin = rawRole && (rawRole.toUpperCase() === "ADMIN" || rawRole.toUpperCase() === "ROLE_ADMIN");
  const isLoggedIn = !!token;

  return (
    <Router>
      <div className="font-sans text-gray-900">
        <ToastContainer position="top-center" autoClose={3000} />
        <Routes>
          
          {/* --- ROOT ROUTE --- */}
          <Route 
            path="/" 
            element={
              !isLoggedIn ? <Login setLogin={() => {}} /> : 
              (isAdmin ? <Navigate to="/Admin_Dashboard" replace /> : <Navigate to="/Student_Dashboard" replace />)
            } 
          />

          {/* =========================================
              STUDENT ROUTES
          ========================================= */}
          <Route 
            path="/Student_Dashboard" 
            element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                    <Student_Dashboard />
                </ProtectedRoute>
            } 
          />
          <Route 
            path="/book" 
            element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                    <MakeBooking />
                </ProtectedRoute>
            } 
          />
          <Route 
            path="/bookings" 
            element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                    <MyBookings />
                </ProtectedRoute>
            } 
          />
          <Route 
            path="/Student_Dashboard/events" 
            element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                    <SchoolEvent />
                </ProtectedRoute>
            } 
          />

          {/* =========================================
              ADMIN ROUTES
          ========================================= */}
          <Route 
            path="/Admin_Dashboard" 
            element={
                <ProtectedRoute allowedRoles={['ADMIN', 'ROLE_ADMIN']}>
                    <Admin_Dashboard />
                </ProtectedRoute>
            } 
          />

          {/* ✅ ADDED THIS ROUTE FOR BOOKINGS */}
          <Route 
            path="/Admin_Dashboard/bookings" 
            element={
                <ProtectedRoute allowedRoles={['ADMIN', 'ROLE_ADMIN']}>
                    <Admin_Bookings />
                </ProtectedRoute>
            } 
          />

          <Route 
            path="/Admin_Dashboard/buses" 
            element={
                <ProtectedRoute allowedRoles={['ADMIN', 'ROLE_ADMIN']}>
                    <Admin_Buses />
                </ProtectedRoute>
            } 
          />
          <Route 
            path="/Admin_Dashboard/locations" 
            element={
                <ProtectedRoute allowedRoles={['ADMIN', 'ROLE_ADMIN']}>
                     <Admin_Locations />
                </ProtectedRoute>
            } 
          />
          <Route 
            path="/Admin_Dashboard/users" 
            element={
                <ProtectedRoute allowedRoles={['ADMIN', 'ROLE_ADMIN']}>
                    <Admin_Users />
                </ProtectedRoute>
            } 
          />
          <Route 
            path="/Admin_Dashboard/events" 
            element={
                <ProtectedRoute allowedRoles={['ADMIN', 'ROLE_ADMIN']}>
                    <Admin_Events />
                </ProtectedRoute>
            } 
          />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
      </div>
    </Router>
  );
}

export default App;