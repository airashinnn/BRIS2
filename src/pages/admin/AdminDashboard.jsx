import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { 
  Users, 
  Home, 
  Clock, 
  FileText, 
  PlusCircle,
  BarChart3,
  Bell,
  CheckCircle,
  UserPlus,
  Megaphone,
  Settings,
  Calendar,
  Briefcase,
  Award,
  ChevronRight,
  TrendingUp,
  AlertTriangle,
  DollarSign,
  Activity,
  Download,
  Eye,
  CheckCheck
} from "lucide-react";
import { 
  getResidents, 
  getHouseholds, 
  getRequests, 
  getAnnouncements,
  getStaff,
  getActivityLogs,
  getServices,
  getAdminNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead
} from "../../supabase/services";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    residents: 0,
    households: 0,
    pendingRequests: 0,
    processingRequests: 0,
    completedRequests: 0,
    staff: 0,
    activeStaff: 0,
    announcements: 0,
    services: 0,
    totalRequests: 0,
    seniorCitizens: 0,
    pwd: 0,
    voters: 0
  });
  
  const [recentActivities, setRecentActivities] = useState([]);
  const [recentRequests, setRecentRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pendingApprovals, setPendingApprovals] = useState(0);
  
  // Notification states
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  
  const notificationRef = useRef(null);

  useEffect(() => {
    fetchDashboardData();
    fetchNotifications();
    
    // Set up polling for new notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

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

  const fetchDashboardData = async () => {
    try {
      const [residents, households, requests, announcements, staff, activities, services] = await Promise.all([
        getResidents(),
        getHouseholds(),
        getRequests(),
        getAnnouncements(),
        getStaff(),
        getActivityLogs(10),
        getServices()
      ]);

      const seniorCitizens = residents.filter(r => r.age >= 60 || r.is_senior).length;
      const pwd = residents.filter(r => r.is_pwd).length;
      const voters = residents.filter(r => r.is_voter).length;

      setStats({
        residents: residents.length,
        households: households.length,
        pendingRequests: requests.filter(r => r.status === 'pending').length,
        processingRequests: requests.filter(r => r.status === 'processing').length,
        completedRequests: requests.filter(r => r.status === 'completed').length,
        staff: staff.length,
        activeStaff: staff.filter(s => s.status === 'Active' || s.status === 'active').length,
        announcements: announcements.length,
        services: services.length,
        totalRequests: requests.length,
        seniorCitizens: seniorCitizens,
        pwd: pwd,
        voters: voters
      });

      const forApproval = requests.filter(r => r.status === 'pending').length;
      setPendingApprovals(forApproval);

      setRecentActivities(activities);
      setRecentRequests(requests.slice(0, 5));
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      setLoadingNotifications(true);
      const data = await getAdminNotifications(10);
      
      if (data && data.length > 0) {
        setNotifications(data);
        setUnreadCount(data.filter(n => !n.read).length);
      } else {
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
        title: 'New Request Submitted',
        message: 'Juan Dela Cruz requested a Barangay Clearance',
        created_at: new Date(now - 5 * 60000).toISOString(),
        read: false,
        type: 'request',
        link: '/admin/requests',
        icon: '📋'
      },
      {
        id: '2',
        title: 'Blotter Filed',
        message: 'New blotter filed against Pedro Santos',
        created_at: new Date(now - 60 * 60000).toISOString(),
        read: false,
        type: 'blotter',
        link: '/admin/blotters',
        icon: '📝'
      },
      {
        id: '3',
        title: 'Pending Approvals',
        message: '3 requests waiting for your approval',
        created_at: new Date(now - 2 * 60 * 60000).toISOString(),
        read: true,
        type: 'approval',
        link: '/admin/requests?status=pending',
        icon: '⏰'
      },
      {
        id: '4',
        title: 'New Resident Registered',
        message: 'Maria Santos has been registered as a new resident',
        created_at: new Date(now - 24 * 60 * 60000).toISOString(),
        read: true,
        type: 'resident',
        link: '/admin/residents',
        icon: '👤'
      },
      {
        id: '5',
        title: 'Announcement Published',
        message: 'Clean-up drive scheduled for Saturday',
        created_at: new Date(now - 2 * 24 * 60 * 60000).toISOString(),
        read: true,
        type: 'announcement',
        link: '/admin/announcements',
        icon: '📢'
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
      
      await markNotificationAsRead(notificationId);
    } catch (error) {
      console.error("Error marking notification as read:", error);
      fetchNotifications();
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
      
      // For admin, we need to mark all admin notifications as read
      // This might need a different approach based on your schema
      for (const notification of notifications.filter(n => !n.read)) {
        await markNotificationAsRead(notification.id);
      }
    } catch (error) {
      console.error("Error marking all as read:", error);
      fetchNotifications();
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
      case 'blotter': return '📝';
      case 'approval': return '⏰';
      case 'resident': return '👤';
      case 'announcement': return '📢';
      case 'system': return '🔔';
      default: return '📌';
    }
  };

  const getNotificationBgColor = (type, isRead) => {
    if (isRead) return 'hover:bg-gray-50';
    
    switch(type) {
      case 'request': return 'bg-blue-50/30 hover:bg-blue-50';
      case 'blotter': return 'bg-orange-50/30 hover:bg-orange-50';
      case 'approval': return 'bg-yellow-50/30 hover:bg-yellow-50';
      case 'resident': return 'bg-green-50/30 hover:bg-green-50';
      case 'announcement': return 'bg-purple-50/30 hover:bg-purple-50';
      default: return 'bg-gray-50/30 hover:bg-gray-50';
    }
  };

  const statCards = [
    { 
      title: "Total Residents", 
      value: stats.residents, 
      icon: <Users size={28} />, 
      color: "blue",
      bgColor: "bg-blue-50",
      textColor: "text-blue-600",
      link: "/admin/residents",
      subtext: `${stats.seniorCitizens} seniors, ${stats.pwd} PWD`
    },
    { 
      title: "Households", 
      value: stats.households, 
      icon: <Home size={28} />, 
      color: "green",
      bgColor: "bg-green-50",
      textColor: "text-green-600",
      link: "/admin/households",
      subtext: `${Math.round(stats.households / (stats.residents || 1) * 100)}% occupancy`
    },
    { 
      title: "Pending Requests", 
      value: stats.pendingRequests, 
      icon: <Clock size={28} />, 
      color: "yellow",
      bgColor: "bg-yellow-50",
      textColor: "text-yellow-600",
      link: "/admin/requests?status=pending",
      subtext: `${pendingApprovals} need approval`
    },
    { 
      title: "Processing", 
      value: stats.processingRequests, 
      icon: <Briefcase size={28} />, 
      color: "purple",
      bgColor: "bg-purple-50",
      textColor: "text-purple-600",
      link: "/admin/requests?status=processing",
      subtext: "In progress"
    },
    { 
      title: "Completed", 
      value: stats.completedRequests, 
      icon: <CheckCircle size={28} />, 
      color: "green",
      bgColor: "bg-green-50",
      textColor: "text-green-600",
      link: "/admin/requests?status=completed",
      subtext: `${Math.round(stats.completedRequests / (stats.totalRequests || 1) * 100)}% success rate`
    },
    { 
      title: "Staff Members", 
      value: stats.staff, 
      icon: <Users size={28} />, 
      color: "indigo",
      bgColor: "bg-indigo-50",
      textColor: "text-indigo-600",
      link: "/admin/staff",
      subtext: `${stats.activeStaff} active`
    },
  ];

  const quickActions = [
    { name: "Add Resident", icon: <UserPlus size={20} />, path: "/admin/residents", color: "bg-blue-500", description: "Register new resident" },
    { name: "Post Announcement", icon: <Megaphone size={20} />, path: "/admin/announcements", color: "bg-purple-500", description: "Share barangay news" },
    { name: "Add Staff", icon: <Settings size={20} />, path: "/admin/staff", color: "bg-green-500", description: "Hire new staff" },
    { name: "View Reports", icon: <BarChart3 size={20} />, path: "/admin/reports", color: "bg-orange-500", description: "Generate reports" },
    { name: "Add Service", icon: <PlusCircle size={20} />, path: "/admin/services", color: "bg-emerald-500", description: "Create new service" },
    { name: "Add Household", icon: <Home size={20} />, path: "/admin/households", color: "bg-cyan-500", description: "Register household" },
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
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
              <p className="text-sm text-gray-500">Welcome back, Admin! Here's your barangay overview.</p>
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
                                notification.type === 'blotter' ? 'bg-orange-100' :
                                notification.type === 'approval' ? 'bg-yellow-100' :
                                notification.type === 'resident' ? 'bg-green-100' :
                                notification.type === 'announcement' ? 'bg-purple-100' :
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
                        to="/admin/notifications"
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
                <p className="text-sm font-medium text-gray-700">Admin User</p>
                <p className="text-xs text-gray-500">Administrator</p>
              </div>
              <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                <span className="text-emerald-600 font-bold">A</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="p-8">
        <div className="mb-6 flex justify-between items-center">
          <div className="flex items-center gap-2 text-gray-500">
            <Calendar size={18} className="text-emerald-600" />
            <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-1 px-3 py-1 text-sm bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100">
              <Download size={16} />
              Export Summary
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
          {statCards.map((stat, index) => (
            <Link
              key={index}
              to={stat.link}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-all hover:scale-105 duration-200"
            >
              <div className="flex items-center justify-between mb-2">
                <div className={`p-2 ${stat.bgColor} rounded-lg`}>
                  <span className={stat.textColor}>{stat.icon}</span>
                </div>
                <span className="text-2xl font-bold text-gray-800">{stat.value}</span>
              </div>
              <p className="text-xs text-gray-500">{stat.title}</p>
              {stat.subtext && (
                <p className="text-xs text-gray-400 mt-1">{stat.subtext}</p>
              )}
            </Link>
          ))}
        </div>

        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {quickActions.map((action, index) => (
              <Link
                key={index}
                to={action.path}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition group"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className={`p-2 ${action.color} bg-opacity-10 rounded-lg`}>
                    <span className={action.color.replace('bg-', 'text-')}>{action.icon}</span>
                  </div>
                  <span className="font-medium text-gray-700">{action.name}</span>
                </div>
                <p className="text-xs text-gray-400">{action.description}</p>
              </Link>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <FileText size={20} className="text-emerald-600" />
                Recent Requests
              </h2>
              <Link to="/admin/requests" className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
                View All <ChevronRight size={16} />
              </Link>
            </div>

            <div className="space-y-4">
              {recentRequests.map((request) => (
                <div key={request.id} className="flex items-start gap-3 pb-4 border-b border-gray-100 last:border-0">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg ${
                    request.status === 'completed' ? 'bg-green-100' :
                    request.status === 'processing' ? 'bg-blue-100' :
                    request.status === 'for_approval' ? 'bg-orange-100' :
                    'bg-yellow-100'
                  }`}>
                    {request.status === 'completed' ? '✅' :
                     request.status === 'processing' ? '🔄' :
                     request.status === 'for_approval' ? '⏰' : '⏳'}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <p className="text-sm font-medium text-gray-800">{request.type || request.serviceName}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        request.status === 'completed' ? 'bg-green-100 text-green-700' :
                        request.status === 'processing' ? 'bg-blue-100 text-blue-700' :
                        request.status === 'for_approval' ? 'bg-orange-100 text-orange-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {request.status?.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">{request.name || request.residentId}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs text-gray-400">{new Date(request.created_at).toLocaleDateString()}</span>
                      {request.urgent && (
                        <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">Urgent</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {recentRequests.length === 0 && (
                <p className="text-center text-gray-500 py-4">No recent requests</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <Activity size={20} className="text-emerald-600" />
                System Activity
              </h2>
              <Link to="/admin/activity-log" className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
                View All <ChevronRight size={16} />
              </Link>
            </div>

            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 pb-4 border-b border-gray-100 last:border-0">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-lg">
                    {activity.icon || (
                      activity.type === 'request' ? '📋' :
                      activity.type === 'resident' ? '👤' :
                      activity.type === 'staff' ? '👥' : '📌'
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800">{activity.action}</p>
                    <p className="text-xs text-gray-600 mt-1">{activity.description}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs text-gray-400">{activity.staff || 'System'}</span>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-xs text-gray-400">{new Date(activity.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}

              {recentActivities.length === 0 && (
                <p className="text-center text-gray-500 py-4">No recent activities</p>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Users size={20} className="text-emerald-600" />
              Demographics
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Senior Citizens</span>
                <span className="font-semibold text-gray-800">{stats.seniorCitizens}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-orange-500 h-2 rounded-full" style={{ width: `${(stats.seniorCitizens / (stats.residents || 1)) * 100}%` }}></div>
              </div>
              
              <div className="flex justify-between items-center mt-2">
                <span className="text-sm text-gray-600">PWD</span>
                <span className="font-semibold text-gray-800">{stats.pwd}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-purple-500 h-2 rounded-full" style={{ width: `${(stats.pwd / (stats.residents || 1)) * 100}%` }}></div>
              </div>
              
              <div className="flex justify-between items-center mt-2">
                <span className="text-sm text-gray-600">Registered Voters</span>
                <span className="font-semibold text-gray-800">{stats.voters}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${(stats.voters / (stats.residents || 1)) * 100}%` }}></div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <Briefcase size={20} className="text-emerald-600" />
                Staff Summary
              </h2>
              <Link to="/admin/staff" className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
                Manage <ChevronRight size={16} />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-400">Total Staff</p>
                <p className="text-2xl font-bold text-gray-800">{stats.staff}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-400">Active</p>
                <p className="text-2xl font-bold text-green-600">{stats.activeStaff}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-400">Inactive</p>
                <p className="text-2xl font-bold text-gray-400">{stats.staff - stats.activeStaff}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-400">Services</p>
                <p className="text-2xl font-bold text-purple-600">{stats.services}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <TrendingUp size={20} className="text-emerald-600" />
              System Overview
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Request Completion Rate</span>
                <span className="text-sm font-semibold text-gray-800">
                  {Math.round((stats.completedRequests / (stats.totalRequests || 1)) * 100)}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Average Processing Time</span>
                <span className="text-sm font-semibold text-gray-800">2.3 days</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Pending Approvals</span>
                <span className="text-sm font-semibold text-orange-600">{pendingApprovals}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Total Announcements</span>
                <span className="text-sm font-semibold text-gray-800">{stats.announcements}</span>
              </div>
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

export default AdminDashboard;