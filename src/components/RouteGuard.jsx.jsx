// src/components/RouteGuard.jsx
import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import Unauthorized from '../pages/Unauthorized';

const RouteGuard = ({ children, roles }) => {
    const { role, isAuthenticated } = useSelector((state) => state.auth);
    const location = useLocation();

    // If route doesn't require any role, allow access
    if (!roles || roles.length === 0) {
        return children;
    }

    // If not authenticated, redirect to home page
    if (!isAuthenticated) {
        return <Navigate to="/" state={{ from: location }} replace />;
    }

    // Check if user has required role
    const hasRequiredRole = roles.includes(role);

    // If user has required role, render children
    // Otherwise show unauthorized page
    return hasRequiredRole ? children : <Unauthorized />;
};

export default RouteGuard;