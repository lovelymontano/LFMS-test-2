import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import App from './App.tsx'
import HomePage from './pages/Homepage.tsx'
import Login from './pages/Login.tsx'
import SignUp from './pages/SignUp.tsx'
import UserDashboard from './pages/UserDashboard.tsx'
import AdminDashboard from './pages/AdminDashboard.tsx' // Added Import
import ReportOrFoundForm from './pages/ReportOrFoundForm.tsx'
import SearchAndClaimForm from './pages/SearchAndClaimForm.tsx'
import Notification from './pages/Notification.tsx'
import './index.css'

// Simple helper to check role (Replace with your actual Auth logic/State)
const isAdmin = () => localStorage.getItem('userRole') === 'admin';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        {/* App.tsx acts as layout wrapper */}
        <Route path="/" element={<App />}>
          <Route index element={<HomePage />} />
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<SignUp />} />
          
          {/* Dashboard Redirection Logic */}
          <Route 
            path="dashboard" 
            element={isAdmin() ? <Navigate to="/admin" replace /> : <UserDashboard />} 
          />

          {/* Admin Specific Route */}
          <Route path="admin" element={<AdminDashboard />} />

          <Route path="report" element={<ReportOrFoundForm />} /> 
          <Route path="search-items" element={<SearchAndClaimForm />} />
          <Route path="notifications" element={<Notification />} />
        </Route>

        {/* Catch-all 404 */}
        <Route path="*" element={
          <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <h1 className="text-4xl font-bold text-[#800000]">404 - Page Not Found</h1>
          </div>
        } />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
)