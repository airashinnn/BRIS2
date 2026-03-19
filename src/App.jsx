import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Login from "./components/auth/Login";
import Sidebar from "./components/Sidebar";
import StaffSidebar from "./components/StaffSidebar";
import ResidentSidebar from "./components/ResidentSidebar";
import AdminDashboard from "./pages/admin/AdminDashboard";
import Residents from "./pages/admin/Residents";
import Households from "./pages/admin/Households";
import Announcements from "./pages/admin/Announcements";
import Services from "./pages/admin/Services";
import Requests from "./pages/admin/Requests";
import StaffManagement from "./pages/admin/StaffManagement";
import Reports from "./pages/admin/Reports";
import Blotters from "./pages/admin/Blotters";

// Staff Pages
import StaffDashboard from "./pages/staff/StaffDashboard";
import StaffRequests from "./pages/staff/StaffRequests";
import StaffResidents from "./pages/staff/StaffResidents";
import StaffHouseholds from "./pages/staff/StaffHouseholds";
import StaffAnnouncements from "./pages/staff/StaffAnnouncements";
import StaffActivityLog from "./pages/staff/StaffActivityLog";
import StaffBlotters from "./pages/staff/StaffBlotters";

// Resident Pages
import ResidentHome from "./pages/resident/ResidentHome";
import ResidentNews from "./pages/resident/ResidentNews";
import ResidentServices from "./pages/resident/ResidentServices";
import ResidentRequests from "./pages/resident/ResidentRequests";
import ResidentProfile from "./pages/resident/ResidentProfile";
import ResidentBlotters from "./pages/resident/ResidentBlotters";

// Supabase
import { onAuthChange, getCurrentUser } from "./supabase/auth";
import { getResidentByUserId, getStaffByUserId } from "./supabase/services";

function App() {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [residentData, setResidentData] = useState(null);
  const [staffData, setStaffData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribe = () => {}; // Default empty function

    const checkUser = async () => {
      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
        
        if (currentUser) {
          // Check if user is admin (based on email)
          const adminEmails = ["admin@barangaypantal.com"];
          
          if (adminEmails.includes(currentUser.email)) {
            setUserRole("admin");
          } else {
            // Check if user is staff
            const staff = await getStaffByUserId(currentUser.id);
            if (staff) {
              setUserRole("staff");
              setStaffData(staff);
            } else {
              // Check if user is resident
              const resident = await getResidentByUserId(currentUser.id);
              if (resident) {
                setUserRole("resident");
                setResidentData(resident);
              } else {
                // If no data found, use email as name
                const emailName = currentUser.email.split('@')[0].replace(/[.]/g, ' ');
                setUserRole("resident");
                setResidentData({
                  id: currentUser.id,
                  name: emailName || "Resident",
                  address: "Address not set",
                  age: 0,
                  civil_status: "Not specified",
                  occupation: "Not specified",
                  is_voter: false,
                  email: currentUser.email
                });
              }
            }
          }
        } else {
          setUserRole(null);
          setResidentData(null);
          setStaffData(null);
        }
      } catch (error) {
        console.error("Error checking user:", error);
      } finally {
        setLoading(false);
      }
    };

    checkUser();

    // Set up auth change listener
    const authListener = onAuthChange((user) => {
      setUser(user);
      if (!user) {
        setUserRole(null);
        setResidentData(null);
        setStaffData(null);
      } else {
        // Re-check user data when auth changes
        checkUser();
      }
    });

    // Store the unsubscribe function
    unsubscribe = authListener;

    // Cleanup function
    return () => {
      if (unsubscribe && typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        
        {/* Admin Routes */}
        <Route
          path="/admin/*"
          element={
            <div className="flex">
              <Sidebar role="admin" />
              <div className="flex-1">
                <Routes>
                  <Route path="/" element={<AdminDashboard />} />
                  <Route path="/residents" element={<Residents />} />
                  <Route path="/households" element={<Households />} />
                  <Route path="/announcements" element={<Announcements />} />
                  <Route path="/services" element={<Services />} />
                  <Route path="/requests" element={<Requests />} />
                  <Route path="/staff" element={<StaffManagement />} />
                  <Route path="/reports" element={<Reports />} />
                  <Route path="/blotters" element={<Blotters />} />
                </Routes>
              </div>
            </div>
          }
        />

        {/* Staff Routes */}
        <Route
          path="/staff/*"
          element={
            <div className="flex">
              <StaffSidebar staffData={staffData} />
              <div className="flex-1">
                <Routes>
                  <Route path="/" element={<StaffDashboard staffData={staffData} />} />
                  <Route path="/requests" element={<StaffRequests staffData={staffData} />} />
                  <Route path="/residents" element={<StaffResidents />} />
                  <Route path="/households" element={<StaffHouseholds />} />
                  <Route path="/announcements" element={<StaffAnnouncements staffData={staffData} />} />
                  <Route path="/activity-log" element={<StaffActivityLog />} />
                  <Route path="/blotters" element={<StaffBlotters staffData={staffData} />} />
                </Routes>
              </div>
            </div>
          }
        />

        {/* Resident Routes with Sidebar */}
        <Route
          path="/resident/*"
          element={
            <div className="flex">
              <ResidentSidebar residentData={residentData} />
              <div className="flex-1">
                <Routes>
                  <Route path="/" element={<ResidentHome residentData={residentData} />} />
                  <Route path="/news" element={<ResidentNews />} />
                  <Route path="/services" element={
                    <ResidentServices 
                      residentId={residentData?.id} 
                      residentName={residentData?.name} 
                    />
                  } />
                  <Route path="/requests" element={<ResidentRequests residentId={residentData?.id} />} />
                  <Route path="/profile" element={<ResidentProfile residentData={residentData} />} />
                  <Route path="/blotters" element={<ResidentBlotters residentId={residentData?.id} residentName={residentData?.name} />} />
                </Routes>
              </div>
            </div>
          }
        />

        {/* Redirect based on role */}
        <Route path="/dashboard" element={
          userRole === "admin" ? <Navigate to="/admin" /> :
          userRole === "staff" ? <Navigate to="/staff" /> :
          userRole === "resident" ? <Navigate to="/resident" /> :
          <Navigate to="/login" />
        } />
      </Routes>
    </Router>
  );
}

export default App;