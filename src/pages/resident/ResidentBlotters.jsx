import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  Search,
  Clock,
  AlertCircle,
  ArrowLeft,
  Scale,
  Plus,
  X,
  Eye,
  CheckCircle,
  XCircle,
  Calendar,
  MapPin,
  User
} from "lucide-react";
import { getBlottersByResident, addBlotter, updateBlotter } from "../../supabase/services";
import { addNotification } from "../../supabase/services";

const ResidentBlotters = ({ residentId, residentName }) => {
  const [activeTab, setActiveTab] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [blotters, setBlotters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedBlotter, setSelectedBlotter] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    respondent: "",
    incidentDate: "",
    incidentLocation: "",
    complaint: "",
    witnesses: "",
    priority: "medium"
  });

  useEffect(() => {
    if (residentId) {
      fetchBlotters();
    }
  }, [residentId]);

  const fetchBlotters = async () => {
    try {
      const data = await getBlottersByResident(residentId);
      setBlotters(data);
    } catch (error) {
      console.error("Error fetching blotters:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmitBlotter = async (e) => {
    e.preventDefault();
    
    if (!formData.respondent || !formData.incidentDate || !formData.incidentLocation || !formData.complaint) {
      alert("Please fill in all required fields");
      return;
    }

    setSubmitting(true);
    try {
      const blotterData = {
        complainant_id: residentId,
        complainant_name: residentName || "Resident",
        respondent: formData.respondent,
        incident_date: formData.incidentDate,
        incident_location: formData.incidentLocation,
        complaint: formData.complaint,
        witnesses: formData.witnesses,
        priority: formData.priority,
        status: "pending"
      };
      
      const result = await addBlotter(blotterData);
      
      await addNotification({
        resident_id: residentId,
        title: "Blotter Filed",
        message: `Your complaint against ${formData.respondent} has been filed successfully. Your blotter number is ${result.blotter_number}.`,
        type: "blotter",
        blotter_id: result.id
      });
      
      alert(`✅ Blotter filed successfully! Your blotter number is ${result.blotter_number}`);
      setShowAddForm(false);
      resetForm();
      fetchBlotters();
      
      // Switch to all tab to show new blotter
      setTimeout(() => {
        setActiveTab("all");
      }, 1000);
      
    } catch (error) {
      console.error("Error filing blotter:", error);
      alert("❌ Failed to file blotter. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      respondent: "",
      incidentDate: "",
      incidentLocation: "",
      complaint: "",
      witnesses: "",
      priority: "medium"
    });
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
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'investigating': return 'bg-blue-100 text-blue-700';
      case 'scheduled': return 'bg-purple-100 text-purple-700';
      case 'resolved': return 'bg-green-100 text-green-700';
      case 'dismissed': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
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

  const getStatusText = (status) => {
    switch(status) {
      case 'pending': return 'Pending Review';
      case 'investigating': return 'Under Investigation';
      case 'scheduled': return 'Scheduled for Hearing';
      case 'resolved': return 'Resolved';
      case 'dismissed': return 'Dismissed';
      default: return status;
    }
  };

  // Filter blotters by status
  const pending = blotters.filter(b => b.status === 'pending');
  const investigating = blotters.filter(b => b.status === 'investigating');
  const scheduled = blotters.filter(b => b.status === 'scheduled');
  const resolved = blotters.filter(b => b.status === 'resolved');
  const dismissed = blotters.filter(b => b.status === 'dismissed');

  const filteredBlotters = activeTab === 'all' 
    ? blotters 
    : blotters.filter(b => b.status === activeTab);

  const stats = {
    total: blotters.length,
    pending: pending.length,
    investigating: investigating.length,
    scheduled: scheduled.length,
    resolved: resolved.length,
    dismissed: dismissed.length
  };

  if (loading) {
    return (
      <div className="ml-64 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your blotters...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="ml-64 bg-gray-50 min-h-screen">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/resident" className="text-gray-600 hover:text-emerald-600">
                <ArrowLeft size={20} />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  <Scale size={24} className="text-emerald-600" />
                  Barangay Blotter
                </h1>
                <p className="text-sm text-gray-500">File complaints and track your blotter records</p>
              </div>
            </div>
            <button
              onClick={() => setShowAddForm(true)}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
            >
              <Plus size={18} />
              <span>File Complaint</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-8">
        {/* Stats Summary */}
        <div className="bg-gradient-to-r from-emerald-600 to-emerald-500 rounded-xl shadow-lg p-6 text-white mb-8">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Scale size={24} />
                Blotter Summary
              </h2>
              <div className="grid grid-cols-5 gap-4">
                <div>
                  <p className="text-emerald-100 text-sm">Pending</p>
                  <p className="text-2xl font-bold">{stats.pending}</p>
                </div>
                <div>
                  <p className="text-emerald-100 text-sm">Investigating</p>
                  <p className="text-2xl font-bold">{stats.investigating}</p>
                </div>
                <div>
                  <p className="text-emerald-100 text-sm">Scheduled</p>
                  <p className="text-2xl font-bold">{stats.scheduled}</p>
                </div>
                <div>
                  <p className="text-emerald-100 text-sm">Resolved</p>
                  <p className="text-2xl font-bold">{stats.resolved}</p>
                </div>
                <div>
                  <p className="text-emerald-100 text-sm">Dismissed</p>
                  <p className="text-2xl font-bold">{stats.dismissed}</p>
                </div>
              </div>
            </div>
            <div className="text-6xl">📋</div>
          </div>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search by respondent or blotter number..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200 overflow-x-auto pb-2">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-4 py-2 font-medium text-sm whitespace-nowrap transition ${
              activeTab === "all"
                ? "text-emerald-600 border-b-2 border-emerald-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            All ({stats.total})
          </button>
          <button
            onClick={() => setActiveTab("pending")}
            className={`px-4 py-2 font-medium text-sm whitespace-nowrap transition flex items-center gap-1 ${
              activeTab === "pending"
                ? "text-yellow-600 border-b-2 border-yellow-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <Clock size={14} />
            Pending ({stats.pending})
          </button>
          <button
            onClick={() => setActiveTab("investigating")}
            className={`px-4 py-2 font-medium text-sm whitespace-nowrap transition flex items-center gap-1 ${
              activeTab === "investigating"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <Search size={14} />
            Investigating ({stats.investigating})
          </button>
          <button
            onClick={() => setActiveTab("scheduled")}
            className={`px-4 py-2 font-medium text-sm whitespace-nowrap transition flex items-center gap-1 ${
              activeTab === "scheduled"
                ? "text-purple-600 border-b-2 border-purple-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <Calendar size={14} />
            Scheduled ({stats.scheduled})
          </button>
          <button
            onClick={() => setActiveTab("resolved")}
            className={`px-4 py-2 font-medium text-sm whitespace-nowrap transition flex items-center gap-1 ${
              activeTab === "resolved"
                ? "text-green-600 border-b-2 border-green-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <CheckCircle size={14} />
            Resolved ({stats.resolved})
          </button>
          <button
            onClick={() => setActiveTab("dismissed")}
            className={`px-4 py-2 font-medium text-sm whitespace-nowrap transition flex items-center gap-1 ${
              activeTab === "dismissed"
                ? "text-red-600 border-b-2 border-red-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <XCircle size={14} />
            Dismissed ({stats.dismissed})
          </button>
        </div>

        {/* Blotters List */}
        <div className="space-y-4">
          {filteredBlotters.map((blotter) => (
            <div key={blotter.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition">
              <div className="p-6">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${
                      blotter.status === 'resolved' ? 'bg-green-100' :
                      blotter.status === 'dismissed' ? 'bg-red-100' :
                      blotter.status === 'scheduled' ? 'bg-purple-100' :
                      blotter.status === 'investigating' ? 'bg-blue-100' :
                      'bg-yellow-100'
                    }`}>
                      {getStatusIcon(blotter.status)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800 text-lg">Blotter #{blotter.blotter_number}</h3>
                      <p className="text-sm text-gray-600">Against: {blotter.respondent}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(blotter.priority)}`}>
                      {blotter.priority?.toUpperCase()}
                    </span>
                    <span className={`text-xs px-3 py-1.5 rounded-full font-medium flex items-center gap-1 ${getStatusColor(blotter.status)}`}>
                      {getStatusIcon(blotter.status)}
                      {getStatusText(blotter.status)}
                    </span>
                  </div>
                </div>

                <div className="mb-3 text-sm">
                  <span className="text-gray-400">Filed on: </span>
                  <span className="text-gray-600">{new Date(blotter.created_at).toLocaleDateString()}</span>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 mb-4">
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

                <button
                  onClick={() => {
                    setSelectedBlotter(blotter);
                    setShowDetailsModal(true);
                  }}
                  className="w-full border border-gray-300 py-2 rounded-lg hover:bg-gray-50 transition font-medium flex items-center justify-center gap-1"
                >
                  <Eye size={16} />
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add Blotter Modal */}
        {showAddForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white">
                <h2 className="text-xl font-bold text-gray-800">File a Complaint</h2>
                <button onClick={() => setShowAddForm(false)} className="text-gray-400 hover:text-gray-600">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleSubmitBlotter} className="p-6">
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Respondent <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="respondent"
                    value={formData.respondent}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                    placeholder="Name of person you're complaining against"
                    required
                  />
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
                </div>

                <div className="mb-4">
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

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Witnesses (Optional)
                  </label>
                  <input
                    type="text"
                    name="witnesses"
                    value={formData.witnesses}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                    placeholder="Names of witnesses, separated by commas"
                  />
                </div>

                <div className="mb-4 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div className="flex items-start gap-2">
                    <AlertCircle size={18} className="text-yellow-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-yellow-800 mb-1">Reminder:</p>
                      <p className="text-xs text-yellow-700">
                        Filing a false complaint may result in legal action. Please provide accurate information.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 bg-emerald-600 text-white py-3 rounded-lg hover:bg-emerald-700 transition font-medium disabled:opacity-50"
                  >
                    {submitting ? "Filing..." : "File Complaint"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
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
                    onClick={() => setShowDetailsModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {filteredBlotters.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-xl font-medium text-gray-700 mb-2">No blotters found</h3>
            <p className="text-gray-500">You haven't filed any {activeTab} complaints yet.</p>
            <button
              onClick={() => setShowAddForm(true)}
              className="inline-block mt-4 bg-emerald-600 text-white px-6 py-3 rounded-xl hover:bg-emerald-700 transition"
            >
              File a Complaint
            </button>
          </div>
        )}

        {/* Info Note */}
        {blotters.length === 0 && (
          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="text-blue-600 flex-shrink-0 mt-1" size={20} />
              <div>
                <h3 className="font-semibold text-gray-800 mb-1">About Barangay Blotter</h3>
                <p className="text-sm text-gray-600 mb-2">
                  The barangay blotter is an official record where you can file complaints about:
                </p>
                <ul className="text-sm text-gray-600 list-disc pl-5 space-y-1">
                  <li>Disputes with neighbors</li>
                  <li>Harassment or threats</li>
                  <li>Property issues</li>
                  <li>Other concerns within the barangay</li>
                </ul>
                <p className="text-sm text-gray-600 mt-2">
                  After filing, a barangay official will review your complaint and schedule a mediation if necessary.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ResidentBlotters;