import React, { useState, useEffect } from "react";
import { 
  FileText, 
  Search, 
  Filter,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  User,
  Calendar,
  Download,
  Printer,
  AlertCircle,
  Edit,
  Plus,
  X,
  Trash2,
  Scale,
  Gavel,
  Users
} from "lucide-react";
import { getBlotters, updateBlotterStatus, deleteBlotter, addBlotter, updateBlotter } from "../../supabase/services";
import { addActivityLog, addNotification } from "../../supabase/services";
import { getResidents } from "../../supabase/services";
import ExportButton from "../../components/ExportButton";

const Blotters = () => {
  const [activeTab, setActiveTab] = useState("pending");
  const [searchTerm, setSearchTerm] = useState("");
  const [blotters, setBlotters] = useState([]);
  const [residents, setResidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBlotter, setSelectedBlotter] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [showDismissModal, setShowDismissModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [resolution, setResolution] = useState("");
  const [dismissReason, setDismissReason] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [formData, setFormData] = useState({
    blotterNumber: "",
    complainantId: "",
    complainantName: "",
    respondent: "",
    incidentDate: "",
    incidentLocation: "",
    complaint: "",
    witnesses: "",
    status: "pending",
    priority: "medium"
  });
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    investigating: 0,
    scheduled: 0,
    resolved: 0,
    dismissed: 0
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [blottersData, residentsData] = await Promise.all([
        getBlotters(),
        getResidents()
      ]);
      setBlotters(blottersData);
      setResidents(residentsData);
      
      setStats({
        total: blottersData.length,
        pending: blottersData.filter(b => b.status === 'pending').length,
        investigating: blottersData.filter(b => b.status === 'investigating').length,
        scheduled: blottersData.filter(b => b.status === 'scheduled').length,
        resolved: blottersData.filter(b => b.status === 'resolved').length,
        dismissed: blottersData.filter(b => b.status === 'dismissed').length
      });
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // If complainant is selected, auto-fill name
    if (name === 'complainantId') {
      const resident = residents.find(r => r.id === value);
      if (resident) {
        setFormData(prev => ({ ...prev, complainantName: resident.name }));
      }
    }
  };

  const handleAddBlotter = async (e) => {
    e.preventDefault();
    try {
      const blotterData = {
        complainant_id: formData.complainantId,
        complainant_name: formData.complainantName,
        respondent: formData.respondent,
        incident_date: formData.incidentDate,
        incident_location: formData.incidentLocation,
        complaint: formData.complaint,
        witnesses: formData.witnesses,
        status: formData.status,
        priority: formData.priority,
        created_by: "Admin"
      };
      
      await addBlotter(blotterData);
      
      await addActivityLog({
        action: "Blotter Added",
        description: `New blotter filed against ${formData.respondent}`,
        staff: "Admin User",
        type: "blotter"
      });

      resetForm();
      fetchData();
    } catch (error) {
      console.error("Error adding blotter:", error);
    }
  };

  const resetForm = () => {
    setShowAddForm(false);
    setFormData({
      blotterNumber: "",
      complainantId: "",
      complainantName: "",
      respondent: "",
      incidentDate: "",
      incidentLocation: "",
      complaint: "",
      witnesses: "",
      status: "pending",
      priority: "medium"
    });
  };

  const handleStatusUpdate = async (id, newStatus, notes = "") => {
    try {
      const blotter = blotters.find(b => b.id === id);
      
      await updateBlotterStatus(id, newStatus, "Admin User");
      
      await addActivityLog({
        action: `Blotter ${newStatus}`,
        description: `Updated blotter ${id} (${blotter?.blotter_number}) to ${newStatus}`,
        staff: "Admin User",
        type: "blotter"
      });

      fetchData();
    } catch (error) {
      console.error("Error updating blotter:", error);
    }
  };

  const handleResolve = async () => {
    if (!resolution) return;
    
    try {
      const blotter = selectedBlotter;
      
      await updateBlotter(selectedBlotter.id, {
        ...blotter,
        status: 'resolved',
        resolution: resolution,
        resolved_at: new Date().toISOString(),
        resolved_by: "Admin User"
      });
      
      await addActivityLog({
        action: "Blotter Resolved",
        description: `Blotter ${selectedBlotter.blotter_number} resolved. Resolution: ${resolution}`,
        staff: "Admin User",
        type: "blotter"
      });

      setShowResolveModal(false);
      setResolution("");
      fetchData();
    } catch (error) {
      console.error("Error resolving blotter:", error);
    }
  };

  const handleDismiss = async () => {
    if (!dismissReason) return;
    
    try {
      const blotter = selectedBlotter;
      
      await updateBlotter(selectedBlotter.id, {
        ...blotter,
        status: 'dismissed',
        dismiss_reason: dismissReason,
        dismissed_at: new Date().toISOString(),
        dismissed_by: "Admin User"
      });
      
      await addActivityLog({
        action: "Blotter Dismissed",
        description: `Blotter ${selectedBlotter.blotter_number} dismissed. Reason: ${dismissReason}`,
        staff: "Admin User",
        type: "blotter"
      });

      setShowDismissModal(false);
      setDismissReason("");
      fetchData();
    } catch (error) {
      console.error("Error dismissing blotter:", error);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteBlotter(selectedBlotter.id);
      
      await addActivityLog({
        action: "Blotter Deleted",
        description: `Blotter ${selectedBlotter.blotter_number} was deleted`,
        staff: "Admin User",
        type: "blotter"
      });

      setShowDeleteModal(false);
      fetchData();
    } catch (error) {
      console.error("Error deleting blotter:", error);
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

  const getComplainantName = (complainantId) => {
    const resident = residents.find(r => r.id === complainantId);
    return resident?.name || complainantId;
  };

  const filteredBlotters = blotters.filter(blotter => {
    if (statusFilter !== 'all' && blotter.status !== statusFilter) return false;
    if (activeTab !== 'all' && blotter.status !== activeTab) return false;
    
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const complainantName = getComplainantName(blotter.complainant_id).toLowerCase();
      return (
        complainantName.includes(searchLower) ||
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
    <div className="p-8 ml-64 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Blotter Management</h1>
          <p className="text-gray-600">Manage complaints, incidents, and disputes in the barangay</p>
        </div>
        
        <div className="flex gap-3">
          {/* UPDATED: PDF only export */}
          <ExportButton endpoint="blotters" filename="blotters" formats={['pdf']} />
          
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
          >
            <Plus size={18} />
            <span>New Blotter</span>
          </button>
        </div>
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

      <p className="text-sm text-gray-500 mb-4">{filteredBlotters.length} blotters found</p>

      {/* Blotters List */}
      <div className="space-y-4">
        {filteredBlotters.map((blotter) => {
          const complainantName = getComplainantName(blotter.complainant_id);
          
          return (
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
                  <p className="text-sm text-gray-600 mt-1">
                    <span className="font-medium">Complainant:</span> {complainantName}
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
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 text-sm">
                <div>
                  <span className="text-gray-400 block">Incident Date</span>
                  <p className="text-gray-700 flex items-center gap-1">
                    <Calendar size={14} className="text-gray-400" />
                    {new Date(blotter.incident_date).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <span className="text-gray-400 block">Location</span>
                  <p className="text-gray-700">{blotter.incident_location}</p>
                </div>
                <div>
                  <span className="text-gray-400 block">Filed On</span>
                  <p className="text-gray-700 flex items-center gap-1">
                    <Calendar size={14} className="text-gray-400" />
                    {new Date(blotter.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 mb-1">Complaint:</p>
                <p className="text-sm text-gray-700">{blotter.complaint}</p>
              </div>

              {blotter.witnesses && (
                <div className="mb-4">
                  <p className="text-xs text-gray-500 mb-1">Witnesses:</p>
                  <p className="text-sm text-gray-600">{blotter.witnesses}</p>
                </div>
              )}

              {blotter.resolution && blotter.status === 'resolved' && (
                <div className="mb-4 p-3 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-xs font-medium text-green-800 mb-1">Resolution:</p>
                  <p className="text-sm text-green-700">{blotter.resolution}</p>
                </div>
              )}

              {blotter.dismiss_reason && blotter.status === 'dismissed' && (
                <div className="mb-4 p-3 bg-red-50 rounded-lg border border-red-200">
                  <p className="text-xs font-medium text-red-800 mb-1">Dismissal Reason:</p>
                  <p className="text-sm text-red-700">{blotter.dismiss_reason}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap justify-end gap-2 pt-4 border-t border-gray-100">
                <button
                  onClick={() => {
                    setSelectedBlotter(blotter);
                    setShowDetails(true);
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
                      <span>Start Investigation</span>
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

                <button
                  onClick={() => {
                    setSelectedBlotter(blotter);
                    setShowDeleteModal(true);
                  }}
                  className="flex items-center gap-1 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                >
                  <Trash2 size={18} />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Blotter Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-gray-800">File New Blotter</h2>
              <button onClick={resetForm} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleAddBlotter} className="p-6">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Complainant <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="complainantId"
                    value={formData.complainantId}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                    required
                  >
                    <option value="">Select Resident</option>
                    {residents.map(resident => (
                      <option key={resident.id} value={resident.id}>{resident.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Respondent <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="respondent"
                    value={formData.respondent}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                    placeholder="Name of person complained against"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Incident Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="incidentDate"
                    value={formData.incidentDate}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Incident Location <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="incidentLocation"
                    value={formData.incidentLocation}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                    placeholder="Where did it happen?"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Priority
                  </label>
                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Witnesses
                  </label>
                  <input
                    type="text"
                    name="witnesses"
                    value={formData.witnesses}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                    placeholder="Names of witnesses (comma separated)"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Complaint Details <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="complaint"
                  value={formData.complaint}
                  onChange={handleInputChange}
                  rows="4"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  placeholder="Describe what happened..."
                  required
                ></textarea>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
                >
                  File Blotter
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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

      {/* Delete Modal */}
      {showDeleteModal && selectedBlotter && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">Delete Blotter</h2>
            </div>
            <div className="p-6">
              <p className="text-sm text-gray-600 mb-4">
                Are you sure you want to delete blotter #{selectedBlotter.blotter_number}? This action cannot be undone.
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
      {showDetails && selectedBlotter && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-gray-800">Blotter Details</h2>
              <button onClick={() => setShowDetails(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>

            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">Blotter #{selectedBlotter.blotter_number}</h3>
                  <p className="text-gray-600 mt-1">Filed on: {new Date(selectedBlotter.created_at).toLocaleString()}</p>
                </div>
                <span className={`text-xs px-3 py-1.5 rounded-full flex items-center gap-1 ${getStatusColor(selectedBlotter.status)}`}>
                  {getStatusIcon(selectedBlotter.status)}
                  {getStatusText(selectedBlotter.status)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Respondent</p>
                  <p className="font-medium">{selectedBlotter.respondent}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Priority</p>
                  <span className={`text-xs px-2 py-1 rounded-full inline-block mt-1 ${getPriorityColor(selectedBlotter.priority)}`}>
                    {selectedBlotter.priority?.toUpperCase()}
                  </span>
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
                  onClick={() => setShowDetails(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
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
          <div className="text-6xl mb-4">📋</div>
          <h3 className="text-xl font-medium text-gray-700 mb-2">No blotters found</h3>
          <p className="text-gray-500">There are no blotters matching your filters.</p>
        </div>
      )}
    </div>
  );
};

export default Blotters;