import React, { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { getCurrentUser } from "../supabase/auth";
import { getResidentByUserId, getStaffByUserId } from "../supabase/services";

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const user = await getCurrentUser();
        
        if (!user) {
          setIsAuthenticated(false);
          setLoading(false);
          return;
        }

        // Check user role from database
        const resident = await getResidentByUserId(user.id);
        if (resident) {
          setUserRole("resident");
          setIsAuthenticated(true);
          setLoading(false);
          return;
        }

        const staff = await getStaffByUserId(user.id);
        if (staff) {
          setUserRole("staff");
          setIsAuthenticated(true);
          setLoading(false);
          return;
        }

        // Check if admin (you can customize this)
        const adminEmails = ["admin@barangaypantal.com"];
        if (adminEmails.includes(user.email)) {
          setUserRole("admin");
          setIsAuthenticated(true);
          setLoading(false);
          return;
        }

        // Default to authenticated but no specific role
        setUserRole("resident");
        setIsAuthenticated(true);
        setLoading(false);
      } catch (error) {
        console.error("Auth check error:", error);
        setIsAuthenticated(false);
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;