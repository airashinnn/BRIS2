import React from 'react';
import { Link, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, 
  Users, 
  Home, 
  Megaphone, 
  FileText,
  History,
  LogOut,
  ChevronRight,
  Scale
} from "lucide-react";
import { signOut } from "../supabase/auth";

const StaffSidebar = ({ staffName = "Maria Santos", staffData = {} }) => {
  const navigate = useNavigate();

  const staffLinks = [
    { name: "Dashboard", path: "/staff/", icon: <LayoutDashboard size={20} /> },
    { name: "Requests", path: "/staff/requests", icon: <FileText size={20} /> },
    { name: "Residents", path: "/staff/residents", icon: <Users size={20} /> },
    { name: "Households", path: "/staff/households", icon: <Home size={20} /> },
    { name: "Announcements", path: "/staff/announcements", icon: <Megaphone size={20} /> },
    { name: "Blotters", path: "/staff/blotters", icon: <Scale size={20} /> },
    { name: "Activity Log", path: "/staff/activity-log", icon: <History size={20} /> },
  ];

  const handleLogout = async () => {
    try {
      await signOut();
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <div className="w-64 bg-gradient-to-b from-white to-gray-50 border-r border-gray-200 h-screen fixed left-0 top-0 flex flex-col shadow-lg overflow-y-auto">
      {/* Logo with Gradient */}
      <div className="p-6 bg-gradient-to-r from-emerald-600 to-emerald-500 flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-emerald-600 font-bold text-xl shadow-md flex-shrink-0">
            BP
          </div>
          <div className="min-w-0">
            <h2 className="font-bold text-white text-lg truncate">Brgy. Pantal</h2>
            <p className="text-xs text-emerald-100 truncate">Dagupan City</p>
          </div>
        </div>
      </div>

      {/* Staff Info Card */}
      <div className="mx-4 mt-4 p-4 bg-emerald-50 rounded-xl border border-emerald-100 flex-shrink-0">
        <p className="text-xs text-emerald-600 font-medium mb-1">Staff Portal</p>
        <p className="font-semibold text-gray-800 flex items-center gap-2">
          <span className="w-2 h-2 bg-emerald-500 rounded-full flex-shrink-0"></span>
          <span className="truncate">{staffData?.full_name || staffData?.name || staffName}</span>
        </p>
        <p className="text-xs text-gray-500 mt-1 truncate">{staffData?.role || "Staff"}</p>
      </div>

      {/* Navigation - Scrollable */}
      <nav className="flex-1 px-4 py-2 overflow-y-auto min-h-0">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-4 flex-shrink-0">
          Menu
        </p>
        <ul className="space-y-1">
          {staffLinks.map((link) => (
            <li key={link.name}>
              <Link
                to={link.path}
                className="flex items-center justify-between px-4 py-3 text-gray-700 rounded-xl hover:bg-emerald-50 hover:text-emerald-600 transition-all duration-200 group"
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <span className="text-gray-400 group-hover:text-emerald-600 transition-colors flex-shrink-0">
                    {link.icon}
                  </span>
                  <span className="font-medium truncate">{link.name}</span>
                </div>
                <ChevronRight size={16} className="text-gray-400 group-hover:text-emerald-600 opacity-0 group-hover:opacity-100 transition-all flex-shrink-0" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Logout Button - Fixed at bottom */}
      <div className="p-4 border-t border-gray-200 bg-white flex-shrink-0">
        <button 
          onClick={handleLogout}
          className="w-full flex items-center justify-center space-x-2 px-4 py-3 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all duration-200 group"
        >
          <LogOut size={18} className="group-hover:rotate-12 transition-transform flex-shrink-0" />
          <span className="font-medium">Logout</span>
        </button>
        <p className="text-xs text-center text-gray-400 mt-3">
          Staff Access
        </p>
      </div>
    </div>
  );
};

export default StaffSidebar;