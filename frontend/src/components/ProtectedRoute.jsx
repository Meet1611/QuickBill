import { Navigate, Outlet } from 'react-router-dom';
import authService from '../services/auth.service';

export default function ProtectedRoute({ allowedRoles }) {
    const user = authService.getCurrentUser();

    if (!user) {
        // Not logged in, redirect to login page
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // Logged in, but does not have required role, redirect to a fallback page
        return <Navigate to="/billing" replace />;
    }

    // Authorized, render the child components
    return <Outlet />;
}
