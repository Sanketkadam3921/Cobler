import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Login from './Components/Pages/Login/Login';
import AdminHome from './Components/Admin/Home/AdminHome';
import ManagerHome from './Components/Showroom-manager/Manager-Home/ManagerHome';
import ProtectedRoute from './Components/Pages/Protected/Protected';
import Navbar from './Components/Navbar/Navbar';
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import SplashCursor from './Components/Pages/New/SplashCursor';
// import MagicBento from './Components/Pages/New/MagicBento';
import ProfileCard from './Components/Pages/New/ProfileCard';
import Users from './Components/Users/Users';
import Inventory from './Components/Showroom-manager/Inventory/Inventory';








export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if user is logged in when app loads
  useEffect(() => {
    const storedUser = localStorage.getItem("currentUser");
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  // Function to handle login from Login component
  const handleLogin = (user) => {
    setCurrentUser(user);
    localStorage.setItem("currentUser", JSON.stringify(user));
  };

  // Function to handle logout
  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("currentUser");
  };

  if (loading) {
    return <div>Loading...</div>; // Or your loading spinner
  }

  // If user is not logged in, show only login page
  if (!currentUser) {
    return (
      <Router>
        <Routes>
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </Router>
    );
  }

  // If user is logged in, show navbar and protected routes
  return (
    <Router>
      <Navbar currentUser={currentUser} onLogout={handleLogout} />
      <Routes>
        <Route path="/admin" element={
          <ProtectedRoute role="admin" currentUser={currentUser}>
            <AdminHome />
            {/* <SplashCursor /> */}
            {/* <ProfileCard
  name="Javi A. Torres"
  title="Software Engineer"
  handle="javicodes"
  status="Online"
  contactText="Contact Me"
  avatarUrl="/path/to/avatar.jpg"
  showUserInfo={true}
  enableTilt={true}
  enableMobileTilt={false}
  onContactClick={() => console.log('Contact clicked')}
/> */}

          </ProtectedRoute>
        } />

        {/* Additional Admin Routes */}
        <Route path="/users" element={
          <ProtectedRoute role="admin" currentUser={currentUser}>
            <Users />
          </ProtectedRoute>
        } />

        <Route path="/settings/general" element={
          <ProtectedRoute role="admin" currentUser={currentUser}>
            <div className="container mt-4">
              <h2>General Settings</h2>
              <p>Configure general settings...</p>
            </div>
          </ProtectedRoute>
        } />

        <Route path="/settings/security" element={
          <ProtectedRoute role="admin" currentUser={currentUser}>
            <div className="container mt-4">
              <h2>Security Settings</h2>
              <p>Configure security settings...</p>
            </div>
          </ProtectedRoute>
        } />

        <Route path="/settings/system" element={
          <ProtectedRoute role="admin" currentUser={currentUser}>
            <div className="container mt-4">
              <h2>System Configuration</h2>
              <p>Configure system settings...</p>
            </div>
          </ProtectedRoute>
        } />


        {/* Showroom Manager Routes */}
        <Route path="/showroom" element={
          <ProtectedRoute role="showroom-manager" currentUser={currentUser}>
            <ManagerHome />
          </ProtectedRoute>
        } />

        {/* Additional Showroom Manager Routes */}
        <Route path="/inventory" element={
          <ProtectedRoute role="showroom-manager" currentUser={currentUser}>
            <Inventory />
          </ProtectedRoute>
        } />

        <Route path="/customers/list" element={
          <ProtectedRoute role="showroom-manager" currentUser={currentUser}>
            <div className="container mt-4">
              <h2>Customer List</h2>
              <p>View all customers...</p>
            </div>
          </ProtectedRoute>
        } />

        <Route path="/customers/add" element={
          <ProtectedRoute role="showroom-manager" currentUser={currentUser}>
            <div className="container mt-4">
              <h2>Add New Customer</h2>
              <p>Add a new customer...</p>
            </div>
          </ProtectedRoute>
        } />

        <Route path="/customers/reports" element={
          <ProtectedRoute role="showroom-manager" currentUser={currentUser}>
            <div className="container mt-4">
              <h2>Customer Reports</h2>
              <p>View customer reports...</p>
            </div>
          </ProtectedRoute>
        } />

        <Route path="/reports" element={
          <ProtectedRoute role="showroom-manager" currentUser={currentUser}>
            <div className="container mt-4">
              <h2>Sales Reports</h2>
              <p>View sales reports and analytics...</p>
            </div>
          </ProtectedRoute>
        } />

        {/* Common Routes */}
        <Route path="/profile" element={
          <div className="container mt-4">
            <h2>User Profile</h2>
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">{currentUser?.username}</h5>
                <p className="card-text">Role: {currentUser?.role}</p>
                <p className="text-muted">Edit your profile information here...</p>
              </div>
            </div>
          </div>
        } />

        <Route path="/account" element={
          <div className="container mt-4">
            <h2>Account Settings</h2>
            <p>Manage your account settings...</p>
          </div>
        } />

        {/* Default redirect based on user role */}
        <Route path="/" element={
          currentUser.role === "admin"
            ? <Navigate to="/admin" />
            : <Navigate to="/showroom" />
        } />

        {/* Catch all other routes and redirect to appropriate dashboard */}
        <Route path="*" element={
          currentUser.role === "admin"
            ? <Navigate to="/admin" />
            : <Navigate to="/showroom" />
        } />
      </Routes>
    </Router>
  );
}