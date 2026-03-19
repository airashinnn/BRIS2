import React, { useState, useEffect } from "react";
import { 
  Search, 
  Plus, 
  Users, 
  Edit, 
  Eye,
  User,
  Briefcase,
  Home as HomeIcon,
  MoreVertical,
  MapPin,
  X,
  Trash2,
  Download,
  Filter,
  ChevronDown,
  Calendar,
  Phone,
  Mail,
  Award
} from "lucide-react";
import { getHouseholds, addHousehold, updateHousehold, deleteHousehold, getResidents } from "../../supabase/services";
import ExportButton from "../../components/ExportButton";

const Households = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [households, setHouseholds] = useState([]);
  const [residents, setResidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingHousehold, setEditingHousehold] = useState(null);
  const [selectedHousehold, setSelectedHousehold] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [errors, setErrors] = useState({});
  const [filterHead, setFilterHead] = useState("all");
  const [formData, setFormData] = useState({
    head: "",
    headId: "",
    address: "",
    members: [],
    totalMembers: 0,
    status: "Active",
    dateEstablished: "",
    contactNumber: "",
    email: "",
    notes: ""
  });
  const [membersInput, setMembersInput] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [householdsData, residentsData] = await Promise.all([
        getHouseholds(),
        getResidents()
      ]);
      setHouseholds(householdsData);
      setResidents(residentsData);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const validateName = (name) => {
    const nameRegex = /^[a-zA-Z\s.-]+$/;
    return nameRegex.test(name);
  };

  const validateAddress = (address) => {
    return address.length > 5;
  };

  const validatePhone = (phone) => {
    if (!phone) return true;
    const phoneRegex = /^(09|\+639)\d{9}$/;
    return phoneRegex.test(phone);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.head.trim()) {
      newErrors.head = "Head of household name is required";
    } else if (!validateName(formData.head)) {
      newErrors.head = "Name can only contain letters, spaces, dots, and hyphens";
    }

    if (!formData.address.trim()) {
      newErrors.address = "Address is required";
    } else if (!validateAddress(formData.address)) {
      newErrors.address = "Please enter a valid address";
    }

    if (formData.contactNumber && !validatePhone(formData.contactNumber)) {
      newErrors.contactNumber = "Please enter a valid Philippine mobile number";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name === "head") {
      const sanitizedValue = value.replace(/[^a-zA-Z\s.-]/g, '');
      setFormData(prev => ({ ...prev, [name]: sanitizedValue }));
    } else if (name === "contactNumber") {
      const numericValue = value.replace(/\D/g, '');
      setFormData(prev => ({ ...prev, [name]: numericValue }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleMembersChange = (e) => {
    setMembersInput(e.target.value);
    if (errors.members) {
      setErrors(prev => ({ ...prev, members: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    let members = [];
    if (membersInput.trim()) {
      try {
        members = JSON.parse(membersInput);
      } catch {
        setErrors(prev => ({ ...prev, members: "Invalid JSON format" }));
        return;
      }
    }

    const updatedFormData = {
      ...formData,
      members,
      total_members: members.length
    };
    
    setFormData(updatedFormData);

    if (!validateForm()) {
      return;
    }

    try {
      if (editingHousehold) {
        await updateHousehold(editingHousehold.id, {
          name: updatedFormData.head,
          address: updatedFormData.address,
          members: updatedFormData.members
        });
      } else {
        await addHousehold({
          name: updatedFormData.head,
          address: updatedFormData.address,
          members: updatedFormData.members
        });
      }
      fetchData();
      resetForm();
    } catch (error) {
      console.error("Error saving household:", error);
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingHousehold(null);
    setErrors({});
    setFormData({
      head: "",
      headId: "",
      address: "",
      members: [],
      totalMembers: 0,
      status: "Active",
      dateEstablished: "",
      contactNumber: "",
      email: "",
      notes: ""
    });
    setMembersInput("");
  };

  const handleEdit = (household) => {
    setEditingHousehold(household);
    setFormData({
      head: household.name || "",
      headId: household.head_id || "",
      address: household.address || "",
      members: household.members || [],
      totalMembers: household.total_members || household.members?.length || 0,
      status: household.status || "Active",
      dateEstablished: household.date_established || "",
      contactNumber: household.contact_number || "",
      email: household.email || "",
      notes: household.notes || ""
    });
    setMembersInput(JSON.stringify(household.members || [], null, 2));
    setErrors({});
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this household?")) {
      try {
        await deleteHousehold(id);
        fetchData();
      } catch (error) {
        console.error("Error deleting household:", error);
      }
    }
  };

  const filteredHouseholds = households.filter(h => {
    const matchesSearch = h.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         h.address?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterHead === "all";
    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className="ml-64 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading households...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 ml-64 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Households Management</h1>
          <p className="text-gray-600">Manage household records and family members</p>
        </div>
        
        <div className="flex gap-3">
          <ExportButton endpoint="households" filename="households" formats={['pdf']} />
          
          <button
            onClick={() => {
              setEditingHousehold(null);
              setErrors({});
              setFormData({
                head: "",
                headId: "",
                address: "",
                members: [],
                totalMembers: 0,
                status: "Active",
                dateEstablished: "",
                contactNumber: "",
                email: "",
                notes: ""
              });
              setMembersInput("");
              setShowForm(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
          >
            <Plus size={18} />
            <span>Add Household</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-gray-800">
                {editingHousehold ? 'Edit Household' : 'Add New Household'}
              </h2>
              <button onClick={resetForm} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Head of Household *
                  </label>
                  <input
                    type="text"
                    name="head"
                    value={formData.head}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none ${
                      errors.head ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="e.g., Juan dela Cruz"
                    required
                  />
                  {errors.head && (
                    <p className="text-red-500 text-xs mt-1">{errors.head}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date Established
                  </label>
                  <input
                    type="date"
                    name="dateEstablished"
                    value={formData.dateEstablished}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address *
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none ${
                    errors.address ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., Block 1, Lot 5, Pantal, Dagupan City"
                  required
                />
                {errors.address && (
                  <p className="text-red-500 text-xs mt-1">{errors.address}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contact Number
                  </label>
                  <div className="relative">
                    <Phone size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      name="contactNumber"
                      value={formData.contactNumber}
                      onChange={handleInputChange}
                      className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none ${
                        errors.contactNumber ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="09171234567"
                      maxLength="11"
                    />
                  </div>
                  {errors.contactNumber && (
                    <p className="text-red-500 text-xs mt-1">{errors.contactNumber}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                      placeholder="household@email.com"
                    />
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Members (JSON format)
                </label>
                <textarea
                  value={membersInput}
                  onChange={handleMembersChange}
                  rows="6"
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-mono text-sm ${
                    errors.members ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder='[
  {
    "name": "Juan dela Cruz",
    "age": 45,
    "occupation": "Fisherman",
    "role": "Head",
    "residentId": "R123"
  }
]'
                />
                {errors.members && (
                  <p className="text-red-500 text-xs mt-1">{errors.members}</p>
                )}
                <p className="text-xs text-gray-400 mt-2">
                  Required fields: name, age, occupation. Optional: role, residentId
                </p>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Additional Notes
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  rows="3"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  placeholder="Any additional information about the household..."
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
                >
                  {editingHousehold ? 'Update Household' : 'Add Household'}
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

      <div className="flex flex-wrap gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search households by head or address..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <select
          value={filterHead}
          onChange={(e) => setFilterHead(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
        >
          <option value="all">All Households</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
          <Filter size={18} />
          <span>More Filters</span>
        </button>
      </div>

      <p className="text-sm text-gray-600 mb-4">{filteredHouseholds.length} Households found</p>

      <div className="space-y-6">
        {filteredHouseholds.map((household) => (
          <div key={household.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-emerald-50 to-indigo-50">
              <div className="flex justify-between items-start">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 bg-emerald-600 rounded-xl flex items-center justify-center text-white">
                    <HomeIcon size={32} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800">{household.name}</h2>
                    <p className="text-gray-600 mt-1 flex items-center gap-2">
                      <MapPin size={16} className="text-emerald-500" />
                      {household.address}
                    </p>
                    {household.contact_number && (
                      <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                        <Phone size={14} />
                        {household.contact_number}
                      </p>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1">
                    <Users size={16} />
                    {household.members?.length || 0} Members
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    household.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {household.status || 'Active'}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
                  <Users size={20} className="text-emerald-600" />
                  Family Members
                </h3>
                <span className="text-sm text-gray-400">
                  {household.members?.length || 0} members
                </span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                {(household.members || []).map((member, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                    <div className="w-10 h-10 bg-emerald-200 rounded-full flex items-center justify-center text-emerald-700 font-bold">
                      {member.name?.charAt(0) || '?'}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-800">{member.name}</span>
                        {member.role === "Head" && (
                          <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                            Head
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">
                        {member.age} yrs • {member.occupation}
                      </p>
                      {member.residentId && (
                        <p className="text-xs text-gray-400 mt-1">ID: {member.residentId}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {household.notes && (
                <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400 mb-1">Notes</p>
                  <p className="text-sm text-gray-600">{household.notes}</p>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                <button
                  onClick={() => {
                    setSelectedHousehold(household);
                    setShowDetails(true);
                  }}
                  className="flex items-center gap-1 px-3 py-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                >
                  <Eye size={18} />
                  <span>View Details</span>
                </button>
                <button
                  onClick={() => handleEdit(household)}
                  className="flex items-center gap-1 px-3 py-2 text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition"
                >
                  <Edit size={18} />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDelete(household.id)}
                  className="flex items-center gap-1 px-3 py-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                >
                  <Trash2 size={18} />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showDetails && selectedHousehold && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-gray-800">Household Details</h2>
              <button onClick={() => setShowDetails(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-emerald-600 rounded-xl flex items-center justify-center text-white">
                  <HomeIcon size={32} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">{selectedHousehold.name}</h3>
                  <p className="text-gray-500">Household ID: {selectedHousehold.id}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Address</p>
                  <p className="font-medium">{selectedHousehold.address}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Status</p>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    selectedHousehold.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {selectedHousehold.status || 'Active'}
                  </span>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Total Members</p>
                  <p className="font-medium">{selectedHousehold.members?.length || 0}</p>
                </div>
                {selectedHousehold.contact_number && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-400">Contact Number</p>
                    <p className="font-medium">{selectedHousehold.contact_number}</p>
                  </div>
                )}
                {selectedHousehold.email && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-400">Email</p>
                    <p className="font-medium">{selectedHousehold.email}</p>
                  </div>
                )}
                {selectedHousehold.date_established && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-400">Date Established</p>
                    <p className="font-medium">{selectedHousehold.date_established}</p>
                  </div>
                )}
              </div>

              <h3 className="text-lg font-semibold text-gray-700 mb-3">Family Members</h3>
              <div className="space-y-3 mb-6">
                {(selectedHousehold.members || []).map((member, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-10 h-10 bg-emerald-200 rounded-full flex items-center justify-center text-emerald-700 font-bold">
                      {member.name?.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-800">{member.name}</span>
                        {member.role && (
                          <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                            {member.role}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">
                        {member.age} yrs • {member.occupation}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {selectedHousehold.notes && (
                <div className="mb-6 p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400 mb-1">Notes</p>
                  <p className="text-sm text-gray-600">{selectedHousehold.notes}</p>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  onClick={() => setShowDetails(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    setShowDetails(false);
                    handleEdit(selectedHousehold);
                  }}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
                >
                  Edit Household
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {filteredHouseholds.length === 0 && (
        <div className="text-center py-12">
          <HomeIcon size={64} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-medium text-gray-700 mb-2">No Households Found</h3>
          <p className="text-gray-500 mb-6">Get started by adding a new household</p>
          <button 
            onClick={() => {
              setEditingHousehold(null);
              setErrors({});
              setFormData({
                head: "",
                headId: "",
                address: "",
                members: [],
                totalMembers: 0,
                status: "Active",
                dateEstablished: "",
                contactNumber: "",
                email: "",
                notes: ""
              });
              setMembersInput("");
              setShowForm(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
          >
            <Plus size={18} />
            Add Household
          </button>
        </div>
      )}
    </div>
  );
};

export default Households;