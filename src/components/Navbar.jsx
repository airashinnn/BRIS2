import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut } from "lucide-react";
import { signOut } from "../supabase/auth";

const Navbar = () => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut();
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <nav className="bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">🏛️</span>
            <span className="font-bold text-lg">Brgy. Pantal</span>
          </div>
          
          <div className="flex items-center space-x-4">
            <Link to="/" className="hover:bg-emerald-700 px-3 py-2 rounded transition">Home</Link>
            <Link to="/dashboard" className="hover:bg-emerald-700 px-3 py-2 rounded transition">Dashboard</Link>
            <Link to="/requests" className="hover:bg-emerald-700 px-3 py-2 rounded transition">Requests</Link>
            <Link to="/services" className="hover:bg-emerald-700 px-3 py-2 rounded transition">Services</Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 hover:bg-emerald-700 px-3 py-2 rounded transition"
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;