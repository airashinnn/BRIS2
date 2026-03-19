import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  Calendar,
  ChevronRight,
  FileText,
  Newspaper,
  MapPin,
  User,
  CheckCircle,
  Heart,
  Briefcase,
  Award,
  Clock,
  Bell,
  Scale,
  Inbox,
  Camera
} from "lucide-react";
import { getAnnouncements, getRequestsByResident, getBlottersByResident, getResidentById } from "../../supabase/services";
import Notifications from "../../components/Notifications";

const ResidentHome = ({ residentData = {} }) => {
  const [resident, setResident] = useState({
    id: residentData?.id || "",
    name: residentData?.name || "Resident",
    address: residentData?.address || "Address not set",
    age: residentData?.age || 0,
    civilStatus: residentData?.civil_status || "Not specified",
    occupation: residentData?.occupation || "Not specified",
    voterStatus: residentData?.is_voter ? "Registered" : "Unregistered",
    profile_picture: residentData?.profile_picture || null
  });

  const [announcements, setAnnouncements] = useState([]);
  const [requests, setRequests] = useState([]);
  const [blotters, setBlotters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    pendingRequests: 0,
    processingRequests: 0,
    forPickup: 0,
    completedRequests: 0,
    pendingBlotters: 0,
    resolvedBlotters: 0
  });

  useEffect(() => {
    if (resident.id) {
      fetchData();
      fetchResidentData();
    }
  }, [resident.id]);

  const fetchResidentData = async () => {
    try {
      const data = await getResidentById(resident.id);
      if (data) {
        setResident(prev => ({
          ...prev,
          name: data.name,
          address: data.address,
          age: data.age,
          civilStatus: data.civil_status,
          occupation: data.occupation,
          voterStatus: data.is_voter ? "Registered" : "Unregistered",
          profile_picture: data.profile_picture || null
        }));
      }
    } catch (error) {
      console.error("Error fetching resident data:", error);
    }
  };

  const fetchData = async () => {
    try {
      const [announcementsData, requestsData, blottersData] = await Promise.all([
        getAnnouncements(),
        getRequestsByResident(resident.id),
        getBlottersByResident(resident.id)
      ]);
      
      setAnnouncements(announcementsData.slice(0, 2));
      setRequests(requestsData);
      setBlotters(blottersData);
      
      setStats({
        pendingRequests: requestsData.filter(r => r.status === 'pending').length,
        processingRequests: requestsData.filter(r => r.status === 'processing').length,
        forPickup: requestsData.filter(r => r.status === 'for_pickup').length,
        completedRequests: requestsData.filter(r => r.status === 'completed').length,
        pendingBlotters: blottersData.filter(b => b.status === 'pending').length,
        resolvedBlotters: blottersData.filter(b => b.status === 'resolved').length
      });
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return "R";
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const quickActions = [
    { name: "Request Document", icon: <FileText size={20} />, path: "/resident/services", color: "bg-blue-500" },
    { name: "View All News", icon: <Newspaper size={20} />, path: "/resident/news", color: "bg-green-500" },
    { name: "My Requests", icon: <Inbox size={20} />, path: "/resident/requests", color: "bg-purple-500" },
    { name: "File Blotter", icon: <Scale size={20} />, path: "/resident/blotters", color: "bg-orange-500" },
  ];

  if (loading) {
    return (
      <div className="ml-64 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="ml-64 bg-gray-50 min-h-screen">
      {/* Header with Profile Picture */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
              <p className="text-sm text-gray-500">Welcome to your resident portal</p>
            </div>
            <div className="flex items-center gap-3">
              <Notifications residentId={resident.id} />
              <div className="text-right">
                <p className="text-sm font-medium text-gray-700">{resident.name}</p>
                <p className="text-xs text-gray-500">Resident</p>
              </div>
              {/* Profile Picture with fallback */}
              <Link to="/resident/profile" className="relative group">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-emerald-100 flex items-center justify-center border-2 border-emerald-200 hover:border-emerald-500 transition">
                  {resident.profile_picture ? (
                    <img 
                      src={resident.profile_picture} 
                      alt={resident.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.style.display = 'none';
                        e.target.parentElement.innerHTML = `<span class="text-emerald-600 font-bold text-sm">${getInitials(resident.name)}</span>`;
                      }}
                    />
                  ) : (
                    <span className="text-emerald-600 font-bold text-sm">
                      {getInitials(resident.name)}
                    </span>
                  )}
                </div>
                {/* Optional: Add camera icon on hover to indicate editable */}
                <div className="absolute -bottom-1 -right-1 bg-emerald-600 text-white p-0.5 rounded-full opacity-0 group-hover:opacity-100 transition">
                  <Camera size={10} />
                </div>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-8">
        {/* Welcome Card with Address */}
        <div className="bg-gradient-to-r from-emerald-600 to-emerald-500 rounded-xl shadow-lg p-6 text-white mb-8">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">Welcome back, {resident.name}!</h2>
              <p className="text-emerald-100 flex items-center gap-1">
                <MapPin size={16} />
                {resident.address}
              </p>
            </div>
            <div className="relative w-16 h-16 rounded-full overflow-hidden bg-white/20 flex items-center justify-center">
              {resident.profile_picture ? (
                <img 
                  src={resident.profile_picture} 
                  alt={resident.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-white font-bold text-3xl">
                  {getInitials(resident.name)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Stats Cards - Requests */}
        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Inbox size={20} className="text-emerald-600" />
          Document Requests
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1 flex items-center gap-2">
                  <Clock size={18} className="text-yellow-600" />
                  Pending
                </p>
                <p className="text-3xl font-bold text-yellow-600">{stats.pendingRequests}</p>
              </div>
              <div className="p-4 bg-yellow-50 rounded-xl">
                <Clock size={28} className="text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1 flex items-center gap-2">
                  <Briefcase size={18} className="text-blue-600" />
                  Processing
                </p>
                <p className="text-3xl font-bold text-blue-600">{stats.processingRequests}</p>
              </div>
              <div className="p-4 bg-blue-50 rounded-xl">
                <Briefcase size={28} className="text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1 flex items-center gap-2">
                  <CheckCircle size={18} className="text-indigo-600" />
                  For Pickup
                </p>
                <p className="text-3xl font-bold text-indigo-600">{stats.forPickup}</p>
              </div>
              <div className="p-4 bg-indigo-50 rounded-xl">
                <CheckCircle size={28} className="text-indigo-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1 flex items-center gap-2">
                  <CheckCircle size={18} className="text-green-600" />
                  Completed
                </p>
                <p className="text-3xl font-bold text-green-600">{stats.completedRequests}</p>
              </div>
              <div className="p-4 bg-green-50 rounded-xl">
                <CheckCircle size={28} className="text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards - Blotters */}
        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Scale size={20} className="text-emerald-600" />
          Blotter Records
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1 flex items-center gap-2">
                  <Clock size={18} className="text-yellow-600" />
                  Pending Blotters
                </p>
                <p className="text-3xl font-bold text-yellow-600">{stats.pendingBlotters}</p>
              </div>
              <div className="p-4 bg-yellow-50 rounded-xl">
                <Scale size={28} className="text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1 flex items-center gap-2">
                  <CheckCircle size={18} className="text-green-600" />
                  Resolved
                </p>
                <p className="text-3xl font-bold text-green-600">{stats.resolvedBlotters}</p>
              </div>
              <div className="p-4 bg-green-50 rounded-xl">
                <CheckCircle size={28} className="text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <Link
                key={index}
                to={action.path}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-3 ${action.color} bg-opacity-10 rounded-lg`}>
                    <span className={action.color.replace('bg-', 'text-')}>{action.icon}</span>
                  </div>
                  <span className="font-medium text-gray-700">{action.name}</span>
                </div>
                <ChevronRight size={20} className="text-gray-400 group-hover:text-emerald-600 transition" />
              </Link>
            ))}
          </div>
        </div>

        {/* Latest Announcements */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <Bell size={20} className="text-emerald-600" />
              Latest Announcements
            </h2>
            <Link to="/resident/news" className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
              View All <ChevronRight size={16} />
            </Link>
          </div>
          
          <div className="space-y-4">
            {announcements.map((announcement) => (
              <div key={announcement.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition">
                <div className="flex gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${
                    announcement.priority === 'high' ? 'bg-red-100' : 'bg-emerald-100'
                  }`}>
                    {announcement.icon || "📢"}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-gray-800 text-lg">{announcement.title}</h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        announcement.priority === 'high' 
                          ? 'bg-red-100 text-red-700' 
                          : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {announcement.priority === 'high' ? 'HIGH' : 'MEDIUM'}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-3">{announcement.content}</p>
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Calendar size={14} />
                      <span>{announcement.date || new Date(announcement.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Profile Information */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <User size={20} className="text-emerald-600" />
            Profile Information
          </h2>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Heart size={18} className="text-emerald-600" />
                <span className="text-gray-600">Age:</span>
              </div>
              <span className="text-gray-800 font-medium">{resident.age} years old</span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Heart size={18} className="text-emerald-600" />
                <span className="text-gray-600">Civil Status:</span>
              </div>
              <span className="text-gray-800 font-medium">{resident.civilStatus}</span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Briefcase size={18} className="text-emerald-600" />
                <span className="text-gray-600">Occupation:</span>
              </div>
              <span className="text-gray-800 font-medium">{resident.occupation}</span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Award size={18} className="text-emerald-600" />
                <span className="text-gray-600">Voter Status:</span>
              </div>
              <span className="flex items-center gap-1 text-green-600 font-medium">
                <CheckCircle size={16} />
                {resident.voterStatus}
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ResidentHome;