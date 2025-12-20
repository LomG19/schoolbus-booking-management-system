import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const location = useLocation();
    const token = localStorage.getItem("token");
    const rawRole = localStorage.getItem("role");

    // --- DEBUG LOGS (Check your console F12 if it still fails) ---
    // console.log(`🔒 Checking access to: ${location.pathname}`);
    // console.log(`   Raw Role: ${rawRole}`);

    // 1. Block Non-Logged-In Users
    if (!token || !rawRole) {
        return <Navigate to="/" state={{ from: location }} replace />;
    }

    // 2. NORMALIZE TO UPPERCASE (The Fix)
    // This handles "Admin", "ADMIN", "ROLE_ADMIN" -> becomes just "ADMIN"
    const userRole = rawRole.toUpperCase().replace("ROLE_", ""); 
    
    // Normalize the required roles list to UPPERCASE too
    // e.g., checks if ["ADMIN"] includes the userRole
    const normalizedAllowedRoles = allowedRoles.map(r => r.toUpperCase());

    // 3. Check Access
    if (!normalizedAllowedRoles.includes(userRole)) {
        console.warn(`⛔ UNAUTHORIZED: ${userRole} tried to access restricted route.`);
        // Kick them back to their correct home base
        return userRole === 'ADMIN' 
            ? <Navigate to="/admin" replace /> 
            : <Navigate to="/Student_Dashboard" replace />;
    }

    // 4. Access Granted
    return children;
};

export default ProtectedRoute;