import React, { useState, useEffect } from "react";
import { 
  FileText, 
  Search, 
  Filter,
  CheckCircle,
  Clock,
  XCircle,
  RefreshCw,
  Eye,
  User,
  Calendar,
  DollarSign,
  Download,
  Printer,
  Package,
  X,
  Trash2,
  Upload,
  Briefcase,
  Home,
  Heart,
  MapPin,
  Phone,
  Mail,
  AlertCircle
} from "lucide-react";
import { getRequests, updateRequestStatus, deleteRequest, updateRequest } from "../../supabase/services";
import { addActivityLog, addNotification } from "../../supabase/services";
import { getServices } from "../../supabase/services";
import { getResidents } from "../../supabase/services";
import ExportButton from "../../components/ExportButton";

const Requests = () => {
  const [activeTab, setActiveTab] = useState("pending");
  const [searchTerm, setSearchTerm] = useState("");
  const [requests, setRequests] = useState([]);
  const [services, setServices] = useState([]);
  const [residents, setResidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showFilesModal, setShowFilesModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    processing: 0,
    forPickup: 0,
    completed: 0,
    rejected: 0
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [requestsData, servicesData, residentsData] = await Promise.all([
        getRequests(),
        getServices(),
        getResidents()
      ]);
      setRequests(requestsData);
      setServices(servicesData);
      setResidents(residentsData);
      
      setStats({
        total: requestsData.length,
        pending: requestsData.filter(r => r.status === 'pending').length,
        processing: requestsData.filter(r => r.status === 'processing').length,
        forPickup: requestsData.filter(r => r.status === 'for_pickup').length,
        completed: requestsData.filter(r => r.status === 'completed').length,
        rejected: requestsData.filter(r => r.status === 'rejected').length
      });
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason) return;
    
    try {
      const request = selectedRequest;
      
      await updateRequest(selectedRequest.id, {
        ...request,
        status: 'rejected',
        rejection_reason: rejectReason,
        rejected_at: new Date().toISOString(),
        rejected_by: "Admin User"
      });
      
      await addActivityLog({
        action: "Request Rejected",
        description: `Request ${selectedRequest.id} (${request?.type}) was rejected. Reason: ${rejectReason}`,
        staff: "Admin User",
        type: "request"
      });

      if (request?.user_id) {
        await addNotification({
          resident_id: request.user_id,
          title: "Request Rejected",
          message: `Your request for ${request.type} was rejected. Reason: ${rejectReason}`,
          type: "request_update"
        });
      }

      setShowRejectModal(false);
      setRejectReason("");
      fetchData();
    } catch (error) {
      console.error("Error rejecting request:", error);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteRequest(selectedRequest.id);
      
      await addActivityLog({
        action: "Request Deleted",
        description: `Request ${selectedRequest.id} (${selectedRequest?.type}) was deleted`,
        staff: "Admin User",
        type: "request"
      });

      setShowDeleteModal(false);
      fetchData();
    } catch (error) {
      console.error("Error deleting request:", error);
    }
  };

  const handleStatusUpdate = async (id, newStatus, notes = "") => {
    try {
      const request = requests.find(r => r.id === id);
      
      await updateRequestStatus(id, newStatus, "Admin", "Admin User");
      
      await addActivityLog({
        action: `Request ${newStatus}`,
        description: `Updated request ${id} (${request?.type}) to ${newStatus}. ${notes}`,
        staff: "Admin User",
        type: "request"
      });

      if (request?.user_id) {
        let notificationMessage = "";
        let notificationTitle = "";
        
        switch(newStatus) {
          case 'processing':
            notificationTitle = "Request Approved";
            notificationMessage = `Your request for ${request.type} has been approved and is now being processed.`;
            break;
          case 'for_pickup':
            notificationTitle = "Ready for Pickup";
            notificationMessage = `Your ${request.type} is ready for pickup at the Barangay Hall.`;
            break;
          case 'completed':
            notificationTitle = "Request Completed";
            notificationMessage = `Your request for ${request.type} has been completed. Thank you!`;
            break;
          default:
            notificationTitle = `Request ${newStatus}`;
            notificationMessage = `Your request status has been updated to ${newStatus}.`;
        }

        await addNotification({
          resident_id: request.user_id,
          title: notificationTitle,
          message: notificationMessage,
          type: "request_update"
        });
      }

      fetchData();
    } catch (error) {
      console.error("Error updating request:", error);
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'pending': return <Clock size={16} className="text-yellow-600" />;
      case 'processing': return <RefreshCw size={16} className="text-purple-600" />;
      case 'for_pickup': return <Package size={16} className="text-indigo-600" />;
      case 'completed': return <CheckCircle size={16} className="text-green-600" />;
      case 'rejected': return <XCircle size={16} className="text-red-600" />;
      default: return null;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'processing': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'for_pickup': return 'bg-indigo-100 text-indigo-700 border-indigo-200';
      case 'completed': return 'bg-green-100 text-green-700 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getServiceName = (serviceId) => {
    const service = services.find(s => s.id === serviceId);
    return service?.name || 'Unknown Service';
  };

  const getResidentName = (userId) => {
    const resident = residents.find(r => r.id === userId);
    return resident?.name || userId;
  };

  const getResidentDetails = (userId) => {
    return residents.find(r => r.id === userId) || {};
  };

  const filteredRequests = requests.filter(req => {
    if (statusFilter !== 'all' && req.status !== statusFilter) return false;
    if (activeTab !== 'all' && req.status !== activeTab) return false;
    
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const residentName = getResidentName(req.user_id).toLowerCase();
      return (
        residentName.includes(searchLower) ||
        req.type?.toLowerCase().includes(searchLower) ||
        req.id?.toLowerCase().includes(searchLower) ||
        req.purpose?.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });

  const getStatusBadges = () => {
    return [
      { status: 'pending', label: 'Pending', count: stats.pending, color: 'yellow', icon: <Clock size={14} /> },
      { status: 'processing', label: 'Processing', count: stats.processing, color: 'purple', icon: <RefreshCw size={14} /> },
      { status: 'for_pickup', label: 'For Pickup', count: stats.forPickup, color: 'indigo', icon: <Package size={14} /> },
      { status: 'completed', label: 'Completed', count: stats.completed, color: 'green', icon: <CheckCircle size={14} /> },
      { status: 'rejected', label: 'Rejected', count: stats.rejected, color: 'red', icon: <XCircle size={14} /> }
    ];
  };

  if (loading) {
    return (
      <div className="ml-64 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading requests...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 ml-64 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Request Management</h1>
          <p className="text-gray-600">Manage and process all resident requests</p>
        </div>
        
        <div className="flex gap-3">
          <ExportButton endpoint="requests" filename="requests" formats={['pdf']} />
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 mb-8">
        {getStatusBadges().map(stat => (
          <div 
            key={stat.status} 
            className={`bg-white rounded-xl shadow-sm border border-gray-200 p-4 cursor-pointer hover:shadow-md transition ${
              activeTab === stat.status ? 'ring-2 ring-emerald-500' : ''
            }`}
            onClick={() => setActiveTab(stat.status)}
          >
            <div className="flex items-center justify-between mb-2">
              <div className={`p-2 bg-${stat.color}-50 rounded-lg`}>
                <span className={`text-${stat.color}-600`}>{stat.icon}</span>
              </div>
            </div>
            <p className="text-sm text-gray-500 mb-1">{stat.label}</p>
            <p className={`text-2xl font-bold text-${stat.color}-600`}>{stat.count}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search by name, service, purpose, or contact..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <select 
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="for_pickup">For Pickup</option>
          <option value="completed">Completed</option>
          <option value="rejected">Rejected</option>
        </select>

        <select 
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
        >
          <option value="all">All Services</option>
          {services.map(service => (
            <option key={service.id} value={service.id}>{service.name}</option>
          ))}
        </select>

        <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
          <Filter size={18} />
          <span>More Filters</span>
        </button>
      </div>

      {/* Status Tabs - NO HORIZONTAL SCROLL */}
      <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 font-medium text-sm transition ${
            activeTab === 'all'
              ? 'text-emerald-600 border-b-2 border-emerald-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          All ({stats.total})
        </button>
        {getStatusBadges().map(stat => (
          <button
            key={stat.status}
            onClick={() => setActiveTab(stat.status)}
            className={`px-4 py-2 font-medium text-sm transition flex items-center gap-1 ${
              activeTab === stat.status
                ? `text-${stat.color}-600 border-b-2 border-${stat.color}-600`
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {getStatusIcon(stat.status)}
            {stat.label} ({stat.count})
          </button>
        ))}
      </div>

      <p className="text-sm text-gray-500 mb-4">{filteredRequests.length} requests found</p>

      {/* Requests List */}
      <div className="space-y-4">
        {filteredRequests.map((request) => {
          const residentName = getResidentName(request.user_id);
          const resident = getResidentDetails(request.user_id);
          
          return (
            <div key={request.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition">
              <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`p-2 rounded-lg ${getStatusColor(request.status).split(' ')[0]}`}>
                      {getStatusIcon(request.status)}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800">{residentName}</h3>
                    <span className="text-xs text-gray-400">ID: {request.id?.slice(-6)}</span>
                  </div>
                  <p className="text-emerald-600 font-medium">{request.type}</p>
                  <p className="text-sm text-gray-600 mt-1">Purpose: {request.purpose}</p>
                  
                  {/* Show additional details if available */}
                  {resident && (
                    <>
                      <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                        <Home size={12} />
                        {resident.address}
                      </p>
                      {resident.occupation && (
                        <p className="text-xs text-gray-500 flex items-center gap-1">
                          <Briefcase size={12} />
                          {resident.occupation}
                        </p>
                      )}
                    </>
                  )}
                </div>
                
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-3 py-1.5 rounded-full border flex items-center gap-1 ${getStatusColor(request.status)}`}>
                    {getStatusIcon(request.status)}
                    {request.status?.replace('_', ' ')}
                  </span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4 text-sm">
                <div>
                  <span className="text-gray-400 block">Date Requested</span>
                  <p className="text-gray-700 flex items-center gap-1">
                    <Calendar size={14} className="text-gray-400" />
                    {request.date || new Date(request.created_at).toLocaleDateString()}
                  </p>
                </div>
                {resident.phone && (
                  <div>
                    <span className="text-gray-400 block">Contact</span>
                    <p className="text-gray-700 flex items-center gap-1">
                      <Phone size={14} className="text-gray-400" />
                      {resident.phone}
                    </p>
                  </div>
                )}
              </div>

              {request.rejection_reason && request.status === 'rejected' && (
                <div className="mb-4 p-3 bg-red-50 rounded-lg border border-red-200">
                  <p className="text-xs font-medium text-red-800 mb-1">Rejection Reason:</p>
                  <p className="text-sm text-red-700">{request.rejection_reason}</p>
                </div>
              )}

              {/* Action Buttons based on status */}
              <div className="flex flex-wrap justify-end gap-2 pt-4 border-t border-gray-100">
                <button
                  onClick={() => {
                    setSelectedRequest(request);
                    setShowDetails(true);
                  }}
                  className="flex items-center gap-1 px-3 py-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                >
                  <Eye size={18} />
                  <span>View Details</span>
                </button>

                {/* PENDING */}
                {request.status === 'pending' && (
                  <>
                    <button
                      onClick={() => handleStatusUpdate(request.id, 'processing', 'Admin approved and started processing')}
                      className="flex items-center gap-1 px-3 py-2 text-purple-600 hover:bg-purple-50 rounded-lg transition"
                    >
                      <RefreshCw size={18} />
                      <span>Approve & Process</span>
                    </button>
                    <button
                      onClick={() => {
                        setSelectedRequest(request);
                        setShowRejectModal(true);
                      }}
                      className="flex items-center gap-1 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                    >
                      <XCircle size={18} />
                      <span>Reject</span>
                    </button>
                  </>
                )}

                {/* PROCESSING */}
                {request.status === 'processing' && (
                  <button
                    onClick={() => handleStatusUpdate(request.id, 'for_pickup', 'Document is ready for pickup')}
                    className="flex items-center gap-1 px-3 py-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                  >
                    <Package size={18} />
                    <span>Mark as Ready for Pickup</span>
                  </button>
                )}

                {/* FOR PICKUP */}
                {request.status === 'for_pickup' && (
                  <>
                    <button className="flex items-center gap-1 px-3 py-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition">
                      <Printer size={18} />
                      <span>Print</span>
                    </button>
                    <button
                      onClick={() => handleStatusUpdate(request.id, 'completed', 'Resident picked up document')}
                      className="flex items-center gap-1 px-3 py-2 text-green-600 hover:bg-green-50 rounded-lg transition"
                    >
                      <CheckCircle size={18} />
                      <span>Mark as Picked Up</span>
                    </button>
                  </>
                )}

                {/* COMPLETED */}
                {request.status === 'completed' && (
                  <>
                    <button className="flex items-center gap-1 px-3 py-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition">
                      <Printer size={18} />
                      <span>Print</span>
                    </button>
                    <button className="flex items-center gap-1 px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition">
                      <Download size={18} />
                      <span>Download</span>
                    </button>
                  </>
                )}

                {/* REJECTED */}
                {request.status === 'rejected' && (
                  <button
                    onClick={() => {
                      setSelectedRequest(request);
                      setShowDeleteModal(true);
                    }}
                    className="flex items-center gap-1 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                  >
                    <Trash2 size={18} />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Reject Modal */}
      {showRejectModal && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">Reject Request</h2>
            </div>
            <div className="p-6">
              <p className="text-sm text-gray-600 mb-4">
                Provide reason for rejecting this request:
              </p>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows="4"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none mb-4"
                placeholder="Reason for rejection..."
              />
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowRejectModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReject}
                  disabled={!rejectReason}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">Delete Request</h2>
            </div>
            <div className="p-6">
              <p className="text-sm text-gray-600 mb-4">
                Are you sure you want to delete this request? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {showDetails && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-gray-800">Request Details</h2>
              <button onClick={() => setShowDetails(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div>
                  <p className="text-xs text-gray-400 mb-1">Request ID</p>
                  <p className="font-mono text-gray-800">{selectedRequest.id}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">Status</p>
                  <span className={`text-xs px-3 py-1.5 rounded-full inline-flex items-center gap-1 ${getStatusColor(selectedRequest.status)}`}>
                    {getStatusIcon(selectedRequest.status)}
                    {selectedRequest.status?.replace('_', ' ')}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">Date Requested</p>
                  <p className="text-gray-800">{selectedRequest.date || new Date(selectedRequest.created_at).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <h3 className="font-medium text-gray-700 mb-3 flex items-center gap-2">
                  <User size={16} />
                  Resident Information
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-400">Name</p>
                    <p className="text-gray-800">{getResidentName(selectedRequest.user_id)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Resident ID</p>
                    <p className="text-gray-800">{selectedRequest.user_id}</p>
                  </div>
                  {getResidentDetails(selectedRequest.user_id).address && (
                    <div>
                      <p className="text-xs text-gray-400">Address</p>
                      <p className="text-gray-800 flex items-center gap-1">
                        <MapPin size={12} />
                        {getResidentDetails(selectedRequest.user_id).address}
                      </p>
                    </div>
                  )}
                  {getResidentDetails(selectedRequest.user_id).phone && (
                    <div>
                      <p className="text-xs text-gray-400">Contact</p>
                      <p className="text-gray-800 flex items-center gap-1">
                        <Phone size={12} />
                        {getResidentDetails(selectedRequest.user_id).phone}
                      </p>
                    </div>
                  )}
                  {getResidentDetails(selectedRequest.user_id).email && (
                    <div>
                      <p className="text-xs text-gray-400">Email</p>
                      <p className="text-gray-800 flex items-center gap-1">
                        <Mail size={12} />
                        {getResidentDetails(selectedRequest.user_id).email}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <h3 className="font-medium text-gray-700 mb-3 flex items-center gap-2">
                  <FileText size={16} />
                  Request Information
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-400">Service</p>
                    <p className="text-gray-800">{selectedRequest.type}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Purpose</p>
                    <p className="text-gray-800">{selectedRequest.purpose}</p>
                  </div>
                </div>
              </div>

              {selectedRequest.rejection_reason && (
                <div className="mb-6 p-4 bg-red-50 rounded-lg">
                  <p className="text-xs text-red-400 mb-1">Rejection Reason</p>
                  <p className="text-red-700">{selectedRequest.rejection_reason}</p>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  onClick={() => setShowDetails(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {filteredRequests.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📭</div>
          <h3 className="text-xl font-medium text-gray-700 mb-2">No requests found</h3>
          <p className="text-gray-500">There are no requests matching your filters.</p>
        </div>
      )}
    </div>
  );
};

export default Requests;