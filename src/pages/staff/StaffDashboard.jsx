import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { 
  Clock, 
  CheckCircle, 
  Users, 
  FileText,
  Bell,
  PlayCircle,
  Eye,
  ClipboardList,
  History,
  Calendar,
  User,
  Briefcase,
  Award,
  ChevronRight,
  Package,
  CheckCheck
} from "lucide-react";
import { 
  getRequests, 
  getResidents, 
  getActivityLogs, 
  getStaffNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  getUserById
} from "../../supabase/services";

const StaffDashboard = ({ staffData = {} }) => {
  const [staff, setStaff] = useState({
    id: null,
    name: "Loading...",
    position: "Staff"
  });
  
  const [stats, setStats] = useState({
    pendingRequests: 0,
    processingRequests: 0,
    forPickupRequests: 0,
    completedToday: 0,
    totalResidents: 0
  });

  const [myTasks, setMyTasks] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Notification states
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  
  const notificationRef = useRef(null);

  useEffect(() => {
    // Get current user from localStorage or context
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    
    if (currentUser && currentUser.id) {
      loadStaffData(currentUser.id);
    } else {
      // If no user found, use sample data for development
      setStaff({
        id: "dev-staff-id",
        name: "Maria Santos",
        position: "Secretary"
      });
      fetchDashboardData("dev-staff-id");
      fetchNotifications("dev-staff-id");
      setLoading(false);
    }
  }, []);

  const loadStaffData = async (userId) => {
    try {
      // Get staff details from users table
      const userData = await getUserById(userId);
      
      if (userData) {
        setStaff({
          id: userData.id,
          name: userData.full_name || userData.name || "Staff Member",
          position: userData.role || "Staff"
        });
        fetchDashboardData(userData.id);
        fetchNotifications(userData.id);
      } else {
        // Fallback to sample data
        setStaff({
          id: userId,
          name: "Staff Member",
          position: "Staff"
        });
        fetchDashboardData(userId);
        fetchNotifications(userId);
      }
    } catch (error) {
      console.error("Error loading staff data:", error);
      setStaff({
        id: userId,
        name: "Staff Member",
        position: "Staff"
      });
      fetchDashboardData(userId);
      fetchNotifications(userId);
    } finally {
      setLoading(false);
    }
  };

  // Close notifications when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchDashboardData = async (userId) => {
    try {
      const [requests, residents, activities] = await Promise.all([
        getRequests(),
        getResidents(),
        getActivityLogs(10)
      ]);

      // Get today's date string for comparison
      const today = new Date().toDateString();

      setStats({
        pendingRequests: requests.filter(r => r.status === 'pending').length,
        processingRequests: requests.filter(r => r.status === 'processing').length,
        forPickupRequests: requests.filter(r => r.status === 'for_pickup').length,
        completedToday: requests.filter(r => 
          r.status === 'completed' && 
          r.completed_at && new Date(r.completed_at).toDateString() === today
        ).length,
        totalResidents: residents.length
      });

      // Get tasks
      const tasks = requests.filter(r => 
        (r.status === 'pending' || r.status === 'processing' || r.status === 'for_pickup')
      ).slice(0, 5);
      setMyTasks(tasks);

      setRecentActivities(activities);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    }
  };

  const fetchNotifications = async (userId) => {
    try {
      setLoadingNotifications(true);
      
      // Only fetch if we have a valid userId
      if (userId && userId !== 'dev-staff-id') {
        const data = await getStaffNotifications(userId, 10);
        
        if (data && data.length > 0) {
          setNotifications(data);
          setUnreadCount(data.filter(n => !n.read).length);
        } else {
          generateSampleNotifications();
        }
      } else {
        // For development, use sample notifications
        generateSampleNotifications();
      }
    } catch (error) {
      console.error("Error fetching notifications:", error);
      generateSampleNotifications();
    } finally {
      setLoadingNotifications(false);
    }
  };

  const generateSampleNotifications = () => {
    const now = new Date();
    const sampleNotifications = [
      {
        id: '1',
        title: 'New Request Assigned',
        message: 'A new Barangay Clearance request needs processing',
        created_at: new Date(now - 5 * 60000).toISOString(),
        read: false,
        type: 'request',
        link: '/staff/requests',
        icon: '📋'
      },
      {
        id: '2',
        title: 'Request Ready for Pickup',
        message: 'Juan Dela Cruz - Barangay Clearance is ready for pickup',
        created_at: new Date(now - 60 * 60000).toISOString(),
        read: false,
        type: 'pickup',
        link: '/staff/requests',
        icon: '📦'
      },
      {
        id: '3',
        title: 'New Blotter Filed',
        message: 'A new blotter has been filed and needs attention',
        created_at: new Date(now - 2 * 60 * 60000).toISOString(),
        read: true,
        type: 'blotter',
        link: '/staff/blotters',
        icon: '📝'
      },
      {
        id: '4',
        title: 'Task Reminder',
        message: 'You have 3 pending requests to process',
        created_at: new Date(now - 24 * 60 * 60000).toISOString(),
        read: true,
        type: 'reminder',
        link: '/staff/requests',
        icon: '⏰'
      }
    ];
    
    setNotifications(sampleNotifications);
    setUnreadCount(sampleNotifications.filter(n => !n.read).length);
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      setNotifications(prev => 
        prev.map(n => 
          n.id === notificationId ? { ...n, read: true } : n
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
      
      // Only call API if it's not a sample notification
      if (!notificationId.startsWith('sample-')) {
        await markNotificationAsRead(notificationId);
      }
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
      
      // Only call API if we have a valid user ID
      if (staff.id && staff.id !== 'dev-staff-id') {
        await markAllNotificationsAsRead(staff.id);
      }
    } catch (error) {
      console.error("Error marking all as read:", error);
    }
  };

  const handleNotificationClick = (notification) => {
    if (!notification.read) {
      handleMarkAsRead(notification.id);
    }
    setShowNotifications(false);
    
    if (notification.link) {
      window.location.href = notification.link;
    }
  };

  const getTimeAgo = (timestamp) => {
    const now = new Date();
    const past = new Date(timestamp);
    const diffInSeconds = Math.floor((now - past) / 1000);
    
    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) {
      const mins = Math.floor(diffInSeconds / 60);
      return `${mins} min${mins > 1 ? 's' : ''} ago`;
    }
    if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    }
    const days = Math.floor(diffInSeconds / 86400);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  };

  const getNotificationIcon = (type) => {
    switch(type) {
      case 'request': return '📋';
      case 'pickup': return '📦';
      case 'blotter': return '📝';
      case 'reminder': return '⏰';
      case 'announcement': return '📢';
      default: return '🔔';
    }
  };

  const getNotificationBgColor = (type, isRead) => {
    if (isRead) return 'hover:bg-gray-50';
    
    switch(type) {
      case 'request': return 'bg-blue-50/30 hover:bg-blue-50';
      case 'pickup': return 'bg-indigo-50/30 hover:bg-indigo-50';
      case 'blotter': return 'bg-orange-50/30 hover:bg-orange-50';
      case 'reminder': return 'bg-yellow-50/30 hover:bg-yellow-50';
      default: return 'bg-gray-50/30 hover:bg-gray-50';
    }
  };

  const statsCards = [
    { 
      title: "Pending Requests", 
      value: stats.pendingRequests, 
      icon: <Clock size={28} />, 
      color: "yellow",
      bgColor: "bg-yellow-50",
      textColor: "text-yellow-600",
      link: "/staff/requests"
    },
    { 
      title: "Processing", 
      value: stats.processingRequests, 
      icon: <PlayCircle size={28} />, 
      color: "blue",
      bgColor: "bg-blue-50",
      textColor: "text-blue-600",
      link: "/staff/requests"
    },
    { 
      title: "For Pickup", 
      value: stats.forPickupRequests, 
      icon: <Package size={28} />, 
      color: "indigo",
      bgColor: "bg-indigo-50",
      textColor: "text-indigo-600",
      link: "/staff/requests"
    },
    { 
      title: "Completed Today", 
      value: stats.completedToday, 
      icon: <CheckCircle size={28} />, 
      color: "green",
      bgColor: "bg-green-50",
      textColor: "text-green-600",
      link: "/staff/requests"
    },
    { 
      title: "Total Residents", 
      value: stats.totalResidents, 
      icon: <Users size={28} />, 
      color: "purple",
      bgColor: "bg-purple-50",
      textColor: "text-purple-600",
      link: "/staff/residents"
    },
  ];

  const quickActions = [
    { name: "Process Request", icon: <PlayCircle size={20} />, path: "/staff/requests", color: "bg-blue-500" },
    { name: "View Residents", icon: <Eye size={20} />, path: "/staff/residents", color: "bg-green-500" },
    { name: "Add Announcement", icon: <Bell size={20} />, path: "/staff/announcements", color: "bg-purple-500" },
    { name: "View Logs", icon: <History size={20} />, path: "/staff/activity-log", color: "bg-orange-500" },
    { name: "Manage Blotters", icon: <FileText size={20} />, path: "/staff/blotters", color: "bg-emerald-500" },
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
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Staff Dashboard</h1>
              <p className="text-sm text-gray-500">Welcome back, {staff.name}!</p>
            </div>
            <div className="flex items-center gap-3">
              {/* Notification Bell with Dropdown */}
              <div className="relative" ref={notificationRef}>
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 hover:bg-gray-100 rounded-lg transition focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  aria-label="Notifications"
                >
                  <Bell size={20} className="text-gray-600" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-red-500 text-white text-xs rounded-full flex items-center justify-center px-1">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50 animate-fadeIn">
                    {/* Header */}
                    <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <Bell size={18} className="text-emerald-600" />
                        <h3 className="font-semibold text-gray-800">Notifications</h3>
                        {unreadCount > 0 && (
                          <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                            {unreadCount} new
                          </span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllAsRead}
                          className="text-xs text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                        >
                          <CheckCheck size={14} />
                          Mark all as read
                        </button>
                      )}
                    </div>

                    {/* Notifications List */}
                    <div className="max-h-96 overflow-y-auto">
                      {loadingNotifications ? (
                        <div className="p-8 text-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mx-auto mb-2"></div>
                          <p className="text-sm text-gray-500">Loading notifications...</p>
                        </div>
                      ) : notifications.length > 0 ? (
                        notifications.map((notification) => (
                          <div
                            key={notification.id}
                            onClick={() => handleNotificationClick(notification)}
                            className={`p-4 border-b border-gray-100 cursor-pointer transition ${getNotificationBgColor(notification.type, notification.read)}`}
                          >
                            <div className="flex gap-3">
                              <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg flex-shrink-0 ${
                                notification.read ? 'bg-gray-100' : 
                                notification.type === 'request' ? 'bg-blue-100' :
                                notification.type === 'pickup' ? 'bg-indigo-100' :
                                notification.type === 'blotter' ? 'bg-orange-100' :
                                notification.type === 'reminder' ? 'bg-yellow-100' :
                                'bg-gray-100'
                              }`}>
                                {notification.icon || getNotificationIcon(notification.type)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start gap-2">
                                  <p className={`text-sm ${notification.read ? 'text-gray-600' : 'text-gray-800 font-medium'}`}>
                                    {notification.title}
                                  </p>
                                  {!notification.read && (
                                    <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1.5"></span>
                                  )}
                                </div>
                                <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">{notification.message}</p>
                                <p className="text-xs text-gray-400 mt-1">
                                  {getTimeAgo(notification.created_at)}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-8 text-center">
                          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                            <Bell size={24} className="text-gray-400" />
                          </div>
                          <p className="text-sm text-gray-600 font-medium">No notifications yet</p>
                          <p className="text-xs text-gray-400 mt-1">We'll notify you when something arrives</p>
                        </div>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="p-3 border-t border-gray-200 bg-gray-50 text-center">
                      <Link
                        to="/staff/notifications"
                        className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
                        onClick={() => setShowNotifications(false)}
                      >
                        View All Notifications
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              <div className="text-right">
                <p className="text-sm font-medium text-gray-700">{staff.name}</p>
                <p className="text-xs text-gray-500">{staff.position}</p>
              </div>
              <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                <span className="text-emerald-600 font-bold">
                  {staff.name.split(' ').map(n => n[0]).join('')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-8">
        {/* Date */}
        <div className="mb-6 flex items-center gap-2 text-gray-500">
          <Calendar size={18} className="text-emerald-600" />
          <span>{new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}</span>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          {statsCards.map((stat, index) => (
            <Link
              key={index}
              to={stat.link}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all hover:scale-105 duration-200"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm mb-1">{stat.title}</p>
                  <h3 className="text-3xl font-bold text-gray-800">{stat.value}</h3>
                </div>
                <div className={`p-4 ${stat.bgColor} rounded-xl`}>
                  <span className={stat.textColor}>{stat.icon}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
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

        {/* My Tasks and Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* My Tasks */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <ClipboardList size={20} className="text-emerald-600" />
                Recent Requests
              </h2>
              <Link to="/staff/requests" className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
                View All <ChevronRight size={16} />
              </Link>
            </div>

            <div className="space-y-4">
              {myTasks.map((task) => (
                <div key={task.id} className="flex items-start gap-3 pb-4 border-b border-gray-100 last:border-0">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg ${
                    task.status === 'completed' ? 'bg-green-100' :
                    task.status === 'for_pickup' ? 'bg-indigo-100' :
                    task.status === 'processing' ? 'bg-blue-100' : 'bg-yellow-100'
                  }`}>
                    {task.status === 'completed' ? '✅' :
                     task.status === 'for_pickup' ? '📦' :
                     task.status === 'processing' ? '🔄' : '⏳'}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800">{task.type}</p>
                    <p className="text-xs text-gray-600 mt-1">For: {task.name}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        task.status === 'completed' ? 'bg-green-100 text-green-700' :
                        task.status === 'for_pickup' ? 'bg-indigo-100 text-indigo-700' :
                        task.status === 'processing' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {task.status.replace('_', ' ')}
                      </span>
                      <span className="text-xs text-gray-400">
                        {task.date || new Date(task.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  {(task.status === 'pending' || task.status === 'processing' || task.status === 'for_pickup') && (
                    <Link
                      to={`/staff/requests`}
                      className="text-xs bg-emerald-50 text-emerald-600 px-3 py-1 rounded-lg hover:bg-emerald-100"
                    >
                      Update
                    </Link>
                  )}
                </div>
              ))}

              {myTasks.length === 0 && (
                <p className="text-center text-gray-500 py-4">No recent requests</p>
              )}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <History size={20} className="text-emerald-600" />
                Recent Activity
              </h2>
              <Link to="/staff/activity-log" className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
                View All <ChevronRight size={16} />
              </Link>
            </div>

            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 pb-4 border-b border-gray-100 last:border-0">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-lg">
                    {activity.icon || '📋'}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800">{activity.action}</p>
                    <p className="text-xs text-gray-600 mt-1">{activity.description}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs text-gray-400">{activity.staff || staff.name}</span>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-xs text-gray-400">
                        {activity.timestamp ? new Date(activity.timestamp).toLocaleString() : ''}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {recentActivities.length === 0 && (
                <p className="text-center text-gray-500 py-4">No recent activity</p>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* CSS for animations */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
};

export default StaffDashboard;