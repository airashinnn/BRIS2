import React, { useState, useEffect } from "react";
import { 
  Search,
  Clock,
  AlertCircle,
  ArrowLeft,
  Scale,
  Eye,
  CheckCircle,
  XCircle,
  Calendar,
  Filter,
  RefreshCw,
  X
} from "lucide-react";
import { Link } from "react-router-dom";
import { getBlotters, updateBlotterStatus, updateBlotter } from "../../supabase/services";
import { addActivityLog } from "../../supabase/services";

const StaffBlotters = ({ staffData }) => {
  const [activeTab, setActiveTab] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [blotters, setBlotters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBlotter, setSelectedBlotter] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [showDismissModal, setShowDismissModal] = useState(false);
  const [resolution, setResolution] = useState("");
  const [dismissReason, setDismissReason] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    investigating: 0,
    scheduled: 0,
    resolved: 0,
    dismissed: 0
  });

  useEffect(() => {
    fetchBlotters();
  }, []);

  const fetchBlotters = async () => {
    try {
      const data = await getBlotters();
      setBlotters(data);
      
      setStats({
        total: data.length,
        pending: data.filter(b => b.status === 'pending').length,
        investigating: data.filter(b => b.status === 'investigating').length,
        scheduled: data.filter(b => b.status === 'scheduled').length,
        resolved: data.filter(b => b.status === 'resolved').length,
        dismissed: data.filter(b => b.status === 'dismissed').length
      });
    } catch (error) {
      console.error("Error fetching blotters:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await updateBlotterStatus(id, newStatus, staffData?.full_name || staffData?.name || "Staff");
      
      await addActivityLog({
        action: `Blotter ${newStatus}`,
        description: `Updated blotter status to ${newStatus}`,
        staff: staffData?.full_name || staffData?.name || "Staff",
        type: "blotter"
      });

      fetchBlotters();
    } catch (error) {
      console.error("Error updating blotter:", error);
    }
  };

  const handleResolve = async () => {
    if (!resolution) return;
    
    try {
      await updateBlotter(selectedBlotter.id, {
        ...selectedBlotter,
        status: 'resolved',
        resolution: resolution,
        resolved_at: new Date().toISOString(),
        resolved_by: staffData?.full_name || staffData?.name || "Staff"
      });
      
      await addActivityLog({
        action: "Blotter Resolved",
        description: `Blotter ${selectedBlotter.blotter_number} resolved`,
        staff: staffData?.full_name || staffData?.name || "Staff",
        type: "blotter"
      });

      setShowResolveModal(false);
      setResolution("");
      fetchBlotters();
    } catch (error) {
      console.error("Error resolving blotter:", error);
    }
  };

  const handleDismiss = async () => {
    if (!dismissReason) return;
    
    try {
      await updateBlotter(selectedBlotter.id, {
        ...selectedBlotter,
        status: 'dismissed',
        dismiss_reason: dismissReason,
        dismissed_at: new Date().toISOString(),
        dismissed_by: staffData?.full_name || staffData?.name || "Staff"
      });
      
      await addActivityLog({
        action: "Blotter Dismissed",
        description: `Blotter ${selectedBlotter.blotter_number} dismissed`,
        staff: staffData?.full_name || staffData?.name || "Staff",
        type: "blotter"
      });

      setShowDismissModal(false);
      setDismissReason("");
      fetchBlotters();
    } catch (error) {
      console.error("Error dismissing blotter:", error);
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'pending': return <Clock size={16} className="text-yellow-600" />;
      case 'investigating': return <Search size={16} className="text-blue-600" />;
      case 'scheduled': return <Calendar size={16} className="text-purple-600" />;
      case 'resolved': return <CheckCircle size={16} className="text-green-600" />;
      case 'dismissed': return <XCircle size={16} className="text-red-600" />;
      default: return null;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'investigating': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'scheduled': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'resolved': return 'bg-green-100 text-green-700 border-green-200';
      case 'dismissed': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return 'bg-red-100 text-red-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'low': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const filteredBlotters = blotters.filter(blotter => {
    if (statusFilter !== 'all' && blotter.status !== statusFilter) return false;
    if (activeTab !== 'all' && blotter.status !== activeTab) return false;
    
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      return (
        blotter.complainant_name?.toLowerCase().includes(searchLower) ||
        blotter.respondent?.toLowerCase().includes(searchLower) ||
        blotter.blotter_number?.toLowerCase().includes(searchLower) ||
        blotter.complaint?.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });

  const getStatusBadges = () => {
    return [
      { status: 'pending', label: 'Pending', count: stats.pending, color: 'yellow', icon: <Clock size={14} /> },
      { status: 'investigating', label: 'Investigating', count: stats.investigating, color: 'blue', icon: <Search size={14} /> },
      { status: 'scheduled', label: 'Scheduled', count: stats.scheduled, color: 'purple', icon: <Calendar size={14} /> },
      { status: 'resolved', label: 'Resolved', count: stats.resolved, color: 'green', icon: <CheckCircle size={14} /> },
      { status: 'dismissed', label: 'Dismissed', count: stats.dismissed, color: 'red', icon: <XCircle size={14} /> }
    ];
  };

  if (loading) {
    return (
      <div className="ml-64 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading blotters...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="ml-64 bg-gray-50 min-h-screen p-8">
      {/* Header */}
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2 flex items-center gap-2">
            <Scale size={32} className="text-emerald-600" />
            Blotter Management
          </h1>
          <p className="text-gray-600">Manage complaints and disputes in the barangay</p>
        </div>
        
        <button
          onClick={fetchBlotters}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
        >
          <RefreshCw size={18} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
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
            placeholder="Search by complainant, respondent, or blotter number..."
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
          <option value="investigating">Investigating</option>
          <option value="scheduled">Scheduled</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
        </select>

        <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
          <Filter size={18} />
          <span>More Filters</span>
        </button>
      </div>

      {/* Status Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200 overflow-x-auto pb-2">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 font-medium text-sm whitespace-nowrap transition ${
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
            className={`px-4 py-2 font-medium text-sm whitespace-nowrap transition flex items-center gap-1 ${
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

      <p className="text-sm text-gray-500 mb-4">{filteredBlotters.length} blotters found</p>

      {/* Blotters List */}
      <div className="space-y-4">
        {filteredBlotters.map((blotter) => (
          <div key={blotter.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition">
            <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className={`p-2 rounded-lg ${getStatusColor(blotter.status).split(' ')[0]}`}>
                    {getStatusIcon(blotter.status)}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800">Blotter #{blotter.blotter_number}</h3>
                  <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(blotter.priority)}`}>
                    {blotter.priority?.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Complainant:</span> {blotter.complainant_name}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Respondent:</span> {blotter.respondent}
                </p>
              </div>
              
              <div className="flex items-center gap-3">
                <span className={`text-xs px-3 py-1.5 rounded-full border flex items-center gap-1 ${getStatusColor(blotter.status)}`}>
                  {getStatusIcon(blotter.status)}
                  {blotter.status?.replace('_', ' ')}
                </span>
              </div>
            </div>
            
            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-700">{blotter.complaint}</p>
            </div>

            {blotter.resolution && (
              <div className="mb-4 p-3 bg-green-50 rounded-lg">
                <p className="text-xs font-medium text-green-800 mb-1">Resolution:</p>
                <p className="text-sm text-green-700">{blotter.resolution}</p>
              </div>
            )}

            {blotter.dismiss_reason && (
              <div className="mb-4 p-3 bg-red-50 rounded-lg">
                <p className="text-xs font-medium text-red-800 mb-1">Dismissal Reason:</p>
                <p className="text-sm text-red-700">{blotter.dismiss_reason}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-100">
              <button
                onClick={() => {
                  setSelectedBlotter(blotter);
                  setShowDetailsModal(true);
                }}
                className="flex items-center gap-1 px-3 py-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
              >
                <Eye size={18} />
                <span>View Details</span>
              </button>

              {blotter.status === 'pending' && (
                <>
                  <button
                    onClick={() => handleStatusUpdate(blotter.id, 'investigating')}
                    className="flex items-center gap-1 px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                  >
                    <Search size={18} />
                    <span>Investigate</span>
                  </button>
                  <button
                    onClick={() => {
                      setSelectedBlotter(blotter);
                      setShowDismissModal(true);
                    }}
                    className="flex items-center gap-1 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                  >
                    <XCircle size={18} />
                    <span>Dismiss</span>
                  </button>
                </>
              )}

              {blotter.status === 'investigating' && (
                <>
                  <button
                    onClick={() => handleStatusUpdate(blotter.id, 'scheduled')}
                    className="flex items-center gap-1 px-3 py-2 text-purple-600 hover:bg-purple-50 rounded-lg transition"
                  >
                    <Calendar size={18} />
                    <span>Schedule Hearing</span>
                  </button>
                  <button
                    onClick={() => {
                      setSelectedBlotter(blotter);
                      setShowResolveModal(true);
                    }}
                    className="flex items-center gap-1 px-3 py-2 text-green-600 hover:bg-green-50 rounded-lg transition"
                  >
                    <CheckCircle size={18} />
                    <span>Resolve</span>
                  </button>
                </>
              )}

              {blotter.status === 'scheduled' && (
                <button
                  onClick={() => {
                    setSelectedBlotter(blotter);
                    setShowResolveModal(true);
                  }}
                  className="flex items-center gap-1 px-3 py-2 text-green-600 hover:bg-green-50 rounded-lg transition"
                >
                  <CheckCircle size={18} />
                  <span>Mark as Resolved</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Resolve Modal */}
      {showResolveModal && selectedBlotter && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">Resolve Blotter</h2>
            </div>
            <div className="p-6">
              <p className="text-sm text-gray-600 mb-4">
                Enter resolution for blotter #{selectedBlotter.blotter_number}:
              </p>
              <textarea
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
                rows="4"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none mb-4"
                placeholder="Resolution details..."
              />
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowResolveModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleResolve}
                  disabled={!resolution}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                  Resolve
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dismiss Modal */}
      {showDismissModal && selectedBlotter && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">Dismiss Blotter</h2>
            </div>
            <div className="p-6">
              <p className="text-sm text-gray-600 mb-4">
                Enter reason for dismissing blotter #{selectedBlotter.blotter_number}:
              </p>
              <textarea
                value={dismissReason}
                onChange={(e) => setDismissReason(e.target.value)}
                rows="4"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none mb-4"
                placeholder="Reason for dismissal..."
              />
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowDismissModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDismiss}
                  disabled={!dismissReason}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {showDetailsModal && selectedBlotter && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-gray-800">Blotter Details</h2>
              <button onClick={() => setShowDetailsModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">Blotter #{selectedBlotter.blotter_number}</h3>
                  <p className="text-gray-600 mt-1">Filed on: {new Date(selectedBlotter.created_at).toLocaleString()}</p>
                </div>
                <span className={`text-xs px-3 py-1.5 rounded-full inline-flex items-center gap-1 ${getStatusColor(selectedBlotter.status)}`}>
                  {getStatusIcon(selectedBlotter.status)}
                  {selectedBlotter.status?.replace('_', ' ')}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Complainant</p>
                  <p className="font-medium">{selectedBlotter.complainant_name}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Respondent</p>
                  <p className="font-medium">{selectedBlotter.respondent}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Incident Date</p>
                  <p className="font-medium">{new Date(selectedBlotter.incident_date).toLocaleDateString()}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Incident Location</p>
                  <p className="font-medium">{selectedBlotter.incident_location}</p>
                </div>
              </div>

              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-400 mb-1">Complaint Details</p>
                <p className="text-gray-700">{selectedBlotter.complaint}</p>
              </div>

              {selectedBlotter.witnesses && (
                <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400 mb-1">Witnesses</p>
                  <p className="text-gray-700">{selectedBlotter.witnesses}</p>
                </div>
              )}

              {selectedBlotter.resolution && (
                <div className="mb-6 p-4 bg-green-50 rounded-lg">
                  <p className="text-xs text-green-400 mb-1">Resolution</p>
                  <p className="text-green-700">{selectedBlotter.resolution}</p>
                  <p className="text-xs text-green-500 mt-1">Resolved on: {new Date(selectedBlotter.resolved_at).toLocaleDateString()}</p>
                </div>
              )}

              {selectedBlotter.dismiss_reason && (
                <div className="mb-6 p-4 bg-red-50 rounded-lg">
                  <p className="text-xs text-red-400 mb-1">Dismissal Reason</p>
                  <p className="text-red-700">{selectedBlotter.dismiss_reason}</p>
                  <p className="text-xs text-red-500 mt-1">Dismissed on: {new Date(selectedBlotter.dismissed_at).toLocaleDateString()}</p>
                </div>
              )}

              {selectedBlotter.scheduled_at && (
                <div className="mb-6 p-4 bg-purple-50 rounded-lg">
                  <p className="text-xs text-purple-400 mb-1">Scheduled Hearing</p>
                  <p className="text-purple-700">{new Date(selectedBlotter.scheduled_at).toLocaleDateString()}</p>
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

      {filteredBlotters.length === 0 && (
        <div className="text-center py-12">
          <Scale size={64} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-medium text-gray-700 mb-2">No blotters found</h3>
          <p className="text-gray-500">There are no blotters matching your filters.</p>
        </div>
      )}
    </div>
  );
};

export default StaffBlotters;