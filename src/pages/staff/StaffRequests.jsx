import React, { useState, useEffect } from "react";
import { 
  Search, 
  Filter,
  Clock,
  CheckCircle,
  PlayCircle,
  XCircle,
  Eye,
  User,
  Calendar,
  X,
  Package
} from "lucide-react";
import { getRequests, updateRequestStatus, updateRequest } from "../../supabase/services";
import { addActivityLog, addNotification } from "../../supabase/services";

const StaffRequests = ({ staffData = {} }) => {
  const [activeTab, setActiveTab] = useState("pending");
  const [searchTerm, setSearchTerm] = useState("");
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [stats, setStats] = useState({
    pending: 0,
    processing: 0,
    forPickup: 0,
    completed: 0,
    rejected: 0,
    total: 0
  });

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const data = await getRequests();
      setRequests(data);
      
      setStats({
        pending: data.filter(r => r.status === 'pending').length,
        processing: data.filter(r => r.status === 'processing').length,
        forPickup: data.filter(r => r.status === 'for_pickup').length,
        completed: data.filter(r => r.status === 'completed').length,
        rejected: data.filter(r => r.status === 'rejected').length,
        total: data.length
      });
    } catch (error) {
      console.error("Error fetching requests:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await updateRequestStatus(id, newStatus, staffData?.id, staffData?.full_name || staffData?.name);
      
      // Log activity
      await addActivityLog({
        staff_id: staffData?.id,
        staff: staffData?.full_name || staffData?.name,
        action: `Request ${newStatus}`,
        description: `Updated request ${id} to ${newStatus}`,
        type: "request"
      });

      // Add notification for resident
      const request = requests.find(r => r.id === id);
      if (request) {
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
          case 'rejected':
            notificationTitle = "Request Rejected";
            notificationMessage = `Your request for ${request.type} was rejected.`;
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

      fetchRequests();
    } catch (error) {
      console.error("Error updating request:", error);
    }
  };

  const handleReject = async () => {
    if (!rejectReason || !selectedRequest) return;
    
    try {
      await updateRequest(selectedRequest.id, {
        ...selectedRequest,
        status: 'rejected',
        rejection_reason: rejectReason,
        rejected_at: new Date().toISOString(),
        rejected_by: staffData?.full_name || staffData?.name
      });
      
      await addActivityLog({
        staff_id: staffData?.id,
        staff: staffData?.full_name || staffData?.name,
        action: "Request Rejected",
        description: `Request ${selectedRequest.id} was rejected. Reason: ${rejectReason}`,
        type: "request"
      });

      if (selectedRequest?.user_id) {
        await addNotification({
          resident_id: selectedRequest.user_id,
          title: "Request Rejected",
          message: `Your request for ${selectedRequest.type} was rejected. Reason: ${rejectReason}`,
          type: "request_update"
        });
      }

      setShowRejectModal(false);
      setRejectReason("");
      fetchRequests();
    } catch (error) {
      console.error("Error rejecting request:", error);
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'pending': return <Clock size={16} className="text-yellow-600" />;
      case 'processing': return <PlayCircle size={16} className="text-blue-600" />;
      case 'for_pickup': return <Package size={16} className="text-indigo-600" />;
      case 'completed': return <CheckCircle size={16} className="text-green-600" />;
      case 'rejected': return <XCircle size={16} className="text-red-600" />;
      default: return null;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'processing': return 'bg-blue-100 text-blue-700';
      case 'for_pickup': return 'bg-indigo-100 text-indigo-700';
      case 'completed': return 'bg-green-100 text-green-700';
      case 'rejected': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const filteredRequests = requests.filter(req => {
    if (activeTab !== 'all' && req.status !== activeTab) return false;
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      return (
        req.name?.toLowerCase().includes(searchLower) ||
        req.type?.toLowerCase().includes(searchLower) ||
        req.id?.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });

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
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Requests Management</h1>
        <p className="text-gray-600">Process and manage resident requests</p>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-500 mb-1">Total Requests</p>
          <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-500 mb-1">Pending</p>
          <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-500 mb-1">Processing</p>
          <p className="text-2xl font-bold text-blue-600">{stats.processing}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-500 mb-1">For Pickup</p>
          <p className="text-2xl font-bold text-indigo-600">{stats.forPickup}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-500 mb-1">Completed</p>
          <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search by resident name or service..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select 
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
          value={activeTab}
          onChange={(e) => setActiveTab(e.target.value)}
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="for_pickup">For Pickup</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200 overflow-x-auto pb-2">
        {['all', 'pending', 'processing', 'for_pickup', 'completed'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 font-medium text-sm capitalize whitespace-nowrap transition ${
              activeTab === tab
                ? 'text-emerald-600 border-b-2 border-emerald-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.replace('_', ' ')} ({tab === 'all' ? stats.total : stats[tab] || 0})
          </button>
        ))}
      </div>

      {/* Results Count */}
      <p className="text-sm text-gray-500 mb-4">{filteredRequests.length} requests found</p>

      {/* Requests List */}
      <div className="space-y-4">
        {filteredRequests.map((request) => (
          <div key={request.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">{request.name}</h3>
                <p className="text-emerald-600 font-medium">{request.type}</p>
              </div>
              <span className={`text-xs px-3 py-1 rounded-full flex items-center gap-1 ${getStatusColor(request.status)}`}>
                {getStatusIcon(request.status)}
                {request.status?.replace('_', ' ')}
              </span>
            </div>
            
            <p className="text-gray-600 text-sm mb-2">Purpose: {request.purpose}</p>
            
            {request.rejection_reason && request.status === 'rejected' && (
              <div className="mb-4 p-3 bg-red-50 rounded-lg border border-red-200">
                <p className="text-xs font-medium text-red-800 mb-1">Rejection Reason:</p>
                <p className="text-sm text-red-700">{request.rejection_reason}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
              <div>
                <span className="text-gray-400">Date Requested:</span>
                <p className="text-gray-700 flex items-center gap-1">
                  <Calendar size={14} className="text-gray-400" />
                  {request.date || new Date(request.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
              <button
                onClick={() => {
                  setSelectedRequest(request);
                  setShowDetailsModal(true);
                }}
                className="flex items-center gap-1 px-3 py-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
              >
                <Eye size={18} />
                <span>View</span>
              </button>
              
              {request.status === 'pending' && (
                <>
                  <button
                    onClick={() => handleStatusUpdate(request.id, 'processing')}
                    className="flex items-center gap-1 px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                  >
                    <PlayCircle size={18} />
                    <span>Start Processing</span>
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
              
              {request.status === 'processing' && (
                <button
                  onClick={() => handleStatusUpdate(request.id, 'for_pickup')}
                  className="flex items-center gap-1 px-3 py-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                >
                  <Package size={18} />
                  <span>Ready for Pickup</span>
                </button>
              )}
              
              {request.status === 'for_pickup' && (
                <button
                  onClick={() => handleStatusUpdate(request.id, 'completed')}
                  className="flex items-center gap-1 px-3 py-2 text-green-600 hover:bg-green-50 rounded-lg transition"
                >
                  <CheckCircle size={18} />
                  <span>Complete</span>
                </button>
              )}
            </div>
          </div>
        ))}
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

      {/* Details Modal */}
      {showDetailsModal && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-gray-800">Request Details</h2>
              <button onClick={() => setShowDetailsModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">{selectedRequest.type}</h3>
                  <p className="text-gray-600 mt-1">Request ID: {selectedRequest.id}</p>
                </div>
                <span className={`text-xs px-3 py-1.5 rounded-full flex items-center gap-1 ${getStatusColor(selectedRequest.status)}`}>
                  {getStatusIcon(selectedRequest.status)}
                  {selectedRequest.status?.replace('_', ' ')}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Name</p>
                  <p className="font-medium">{selectedRequest.name}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Date Requested</p>
                  <p className="font-medium">{selectedRequest.date || new Date(selectedRequest.created_at).toLocaleDateString()}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Purpose</p>
                  <p className="font-medium">{selectedRequest.purpose}</p>
                </div>
              </div>

              {selectedRequest.rejection_reason && (
                <div className="mb-6 p-3 bg-red-50 rounded-lg">
                  <p className="text-xs text-red-400">Rejection Reason</p>
                  <p className="text-red-700">{selectedRequest.rejection_reason}</p>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredRequests.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📭</div>
          <h3 className="text-xl font-medium text-gray-700 mb-2">No requests found</h3>
          <p className="text-gray-500">There are no {activeTab} requests at the moment.</p>
        </div>
      )}
    </div>
  );
};

export default StaffRequests;