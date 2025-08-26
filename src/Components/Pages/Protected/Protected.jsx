import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children, role, currentUser }) {
  // If no user is logged in, redirect to login
  if (!currentUser) {
    return <Navigate to="/login" />;
  }

  // If user doesn't have the required role, redirect to their appropriate dashboard
  if (currentUser.role !== role) {
    const redirectPath = currentUser.role === "admin" ? "/admin" : "/showroom";
    return <Navigate to={redirectPath} />;
  }

  // If user has the required role, render the protected component
  return children;
}