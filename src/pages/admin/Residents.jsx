import React, { useState, useEffect } from "react";
import { 
  Search, 
  MoreVertical, 
  UserPlus, 
  Filter, 
  Mail, 
  Phone, 
  MapPin, 
  Award, 
  Heart, 
  Briefcase, 
  X,
  Download,
  Printer,
  Eye,
  Edit,
  Trash2,
  ChevronDown,
  Calendar,
  Users,
  Home,
  FileText,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import { getResidents, addResident, updateResident, deleteResident } from "../../supabase/services";
import ExportButton from "../../components/ExportButton";

const Residents = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [residents, setResidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingResident, setEditingResident] = useState(null);
  const [errors, setErrors] = useState({});
  const [selectedResident, setSelectedResident] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "",
    address: "",
    category: "Voter",
    status: "Active",
    phone: "",
    email: "",
    civilStatus: "",
    occupation: "",
    voterStatus: "Registered",
    seniorCitizen: false,
    pwd: false,
    birthdate: "",
    emergencyContact: "",
    emergencyPhone: "",
    householdId: ""
  });

  useEffect(() => {
    fetchResidents();
  }, []);

  const fetchResidents = async () => {
    try {
      const data = await getResidents();
      setResidents(data);
    } catch (error) {
      console.error("Error fetching residents:", error);
    } finally {
      setLoading(false);
    }
  };

  // Validation functions
  const validatePhone = (phone) => {
    const phoneRegex = /^(09|\+639)\d{9}$/;
    return phoneRegex.test(phone);
  };

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateAge = (age) => {
    const ageNum = parseInt(age);
    return !isNaN(ageNum) && ageNum > 0 && ageNum < 150;
  };

  const validateName = (name) => {
    const nameRegex = /^[a-zA-Z\s.-]+$/;
    return nameRegex.test(name);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    } else if (!validateName(formData.name)) {
      newErrors.name = "Name can only contain letters, spaces, dots, and hyphens";
    }

    if (!formData.age) {
      newErrors.age = "Age is required";
    } else if (!validateAge(formData.age)) {
      newErrors.age = "Please enter a valid age (1-149)";
    }

    if (formData.phone && !validatePhone(formData.phone)) {
      newErrors.phone = "Please enter a valid Philippine mobile number (e.g., 09171234567)";
    }

    if (formData.email && !validateEmail(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.address.trim()) {
      newErrors.address = "Address is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name === "phone") {
      const numericValue = value.replace(/\D/g, '');
      setFormData(prev => ({ ...prev, [name]: numericValue }));
    } else if (name === "age") {
      const numericValue = value.replace(/\D/g, '');
      setFormData(prev => ({ ...prev, [name]: numericValue }));
    } else if (name === "name") {
      const sanitizedValue = value.replace(/[^a-zA-Z\s.-]/g, '');
      setFormData(prev => ({ ...prev, [name]: sanitizedValue }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handlePhoneKeyDown = (e) => {
    const invalidChars = ['e', 'E', '+', '-', '.'];
    if (invalidChars.includes(e.key)) {
      e.preventDefault();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      if (editingResident) {
        await updateResident(editingResident.id, {
          name: formData.name,
          age: formData.age,
          gender: formData.gender,
          address: formData.address,
          occupation: formData.occupation,
          is_voter: formData.voterStatus === 'Registered',
          is_senior: formData.seniorCitizen,
          is_pwd: formData.pwd
        });
      } else {
        await addResident({
          name: formData.name,
          age: formData.age,
          gender: formData.gender,
          address: formData.address,
          occupation: formData.occupation,
          is_voter: formData.voterStatus === 'Registered',
          is_senior: formData.seniorCitizen,
          is_pwd: formData.pwd
        });
      }
      fetchResidents();
      resetForm();
    } catch (error) {
      console.error("Error saving resident:", error);
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingResident(null);
    setErrors({});
    setFormData({
      name: "",
      age: "",
      gender: "",
      address: "",
      category: "Voter",
      status: "Active",
      phone: "",
      email: "",
      civilStatus: "",
      occupation: "",
      voterStatus: "Registered",
      seniorCitizen: false,
      pwd: false,
      birthdate: "",
      emergencyContact: "",
      emergencyPhone: "",
      householdId: ""
    });
  };

  const handleEdit = (resident) => {
    setEditingResident(resident);
    setFormData({
      name: resident.name || "",
      age: resident.age || "",
      gender: resident.gender || "",
      address: resident.address || "",
      category: "Voter",
      status: "Active",
      phone: resident.phone || "",
      email: resident.email || "",
      civilStatus: resident.civil_status || "",
      occupation: resident.occupation || "",
      voterStatus: resident.is_voter ? "Registered" : "Unregistered",
      seniorCitizen: resident.is_senior || false,
      pwd: resident.is_pwd || false,
      birthdate: resident.birthdate || "",
      emergencyContact: resident.emergency_contact || "",
      emergencyPhone: resident.emergency_phone || "",
      householdId: resident.household_id || ""
    });
    setErrors({});
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this resident?")) {
      try {
        await deleteResident(id);
        fetchResidents();
      } catch (error) {
        console.error("Error deleting resident:", error);
      }
    }
  };

  const getCategoryColor = (resident) => {
    if (resident.is_senior) return 'bg-orange-100 text-orange-700';
    if (resident.is_pwd) return 'bg-green-100 text-green-700';
    if (resident.is_voter) return 'bg-blue-100 text-blue-700';
    return 'bg-gray-100 text-gray-700';
  };

  const getCategoryLabel = (resident) => {
    if (resident.is_senior) return 'Senior';
    if (resident.is_pwd) return 'PWD';
    if (resident.is_voter) return 'Voter';
    return 'Resident';
  };

  const filteredResidents = residents.filter(r => {
    const matchesSearch = r.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         r.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         r.phone?.includes(searchTerm);
    
    return matchesSearch;
  });

  if (loading) {
    return (
      <div className="ml-64 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading residents...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 ml-64 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Residents Management</h1>
          <p className="text-gray-600">Manage and view all resident information</p>
        </div>
        
        <div className="flex gap-3">
          <ExportButton endpoint="residents" filename="residents" formats={['pdf']} />
          
          <button
            onClick={() => {
              setEditingResident(null);
              setErrors({});
              setFormData({
                name: "",
                age: "",
                gender: "",
                address: "",
                category: "Voter",
                status: "Active",
                phone: "",
                email: "",
                civilStatus: "",
                occupation: "",
                voterStatus: "Registered",
                seniorCitizen: false,
                pwd: false,
                birthdate: "",
                emergencyContact: "",
                emergencyPhone: "",
                householdId: ""
              });
              setShowForm(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
          >
            <UserPlus size={18} />
            <span>Add New Resident</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-gray-800">
                {editingResident ? 'Edit Resident' : 'Add New Resident'}
              </h2>
              <button onClick={resetForm} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none ${
                      errors.name ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Juan Dela Cruz"
                    required
                  />
                  {errors.name && (
                    <p className="text-red-500 text-xs mt-1">{errors.name}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Age *
                  </label>
                  <input
                    type="text"
                    name="age"
                    value={formData.age}
                    onChange={handleInputChange}
                    onKeyDown={handlePhoneKeyDown}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none ${
                      errors.age ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="45"
                    required
                    maxLength="3"
                  />
                  {errors.age && (
                    <p className="text-red-500 text-xs mt-1">{errors.age}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Birthdate</label>
                  <input
                    type="date"
                    name="birthdate"
                    value={formData.birthdate}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  >
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Civil Status</label>
                  <select
                    name="civilStatus"
                    value={formData.civilStatus}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  >
                    <option value="">Select</option>
                    <option value="Single">Single</option>
                    <option value="Married">Married</option>
                    <option value="Widowed">Widowed</option>
                    <option value="Separated">Separated</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Occupation</label>
                  <input
                    type="text"
                    name="occupation"
                    value={formData.occupation}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                    placeholder="Fisherman"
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
                  placeholder="Block 1, Lot 5, Pantal, Dagupan City"
                  required
                />
                {errors.address && (
                  <p className="text-red-500 text-xs mt-1">{errors.address}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone (11 digits)
                  </label>
                  <div className="relative">
                    <Phone size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      onKeyDown={handlePhoneKeyDown}
                      className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none ${
                        errors.phone ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="09171234567"
                      maxLength="11"
                    />
                  </div>
                  {errors.phone && (
                    <p className="text-red-500 text-xs mt-1">{errors.phone}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none ${
                        errors.email ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="juan@email.com"
                    />
                  </div>
                  {errors.email && (
                    <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Emergency Contact</label>
                  <input
                    type="text"
                    name="emergencyContact"
                    value={formData.emergencyContact}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                    placeholder="Maria Dela Cruz"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Emergency Phone</label>
                  <input
                    type="text"
                    name="emergencyPhone"
                    value={formData.emergencyPhone}
                    onChange={handleInputChange}
                    onKeyDown={handlePhoneKeyDown}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                    placeholder="09171234568"
                    maxLength="11"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Household ID</label>
                  <input
                    type="text"
                    name="householdId"
                    value={formData.householdId}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                    placeholder="H001"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Voter Status</label>
                  <select
                    name="voterStatus"
                    value={formData.voterStatus}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  >
                    <option value="Registered">Registered</option>
                    <option value="Unregistered">Unregistered</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="seniorCitizen"
                    checked={formData.seniorCitizen}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                  />
                  <label className="text-sm text-gray-700">Senior Citizen</label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="pwd"
                    checked={formData.pwd}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                  />
                  <label className="text-sm text-gray-700">Person with Disability</label>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
                >
                  {editingResident ? 'Update Resident' : 'Add Resident'}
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
            placeholder="Search by name, address, or phone..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
          <Filter size={18} />
          <span>More Filters</span>
        </button>
      </div>

      <p className="text-sm text-gray-600 mb-4">{filteredResidents.length} Results found</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredResidents.map((resident) => (
          <div key={resident.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition">
            <div className="p-4 border-b border-gray-100 flex justify-between items-start bg-gradient-to-r from-emerald-50 to-indigo-50">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold text-lg ${
                  resident.gender === 'Male' ? 'bg-blue-500' : 'bg-pink-500'
                }`}>
                  {resident.name?.split(' ').map(n => n[0]).join('') || '?'}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">{resident.name}</h3>
                  <p className="text-xs text-gray-500">ID: {resident.id?.slice(-6)}</p>
                </div>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => {
                    setSelectedResident(resident);
                    setShowDetails(true);
                  }}
                  className="p-1 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                >
                  <Eye size={16} />
                </button>
                <button
                  onClick={() => handleEdit(resident)}
                  className="p-1 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded"
                >
                  <Edit size={16} />
                </button>
                <button
                  onClick={() => handleDelete(resident.id)}
                  className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <div className="p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <Award size={16} className="text-emerald-500" />
                <span className="text-gray-500">Age:</span>
                <span className="text-gray-800">{resident.age} yrs old</span>
              </div>
              
              <div className="flex items-start gap-2">
                <MapPin size={16} className="text-emerald-500 flex-shrink-0 mt-1" />
                <span className="text-gray-800 text-sm flex-1">{resident.address}</span>
              </div>

              {resident.occupation && (
                <div className="flex items-center gap-2 text-sm">
                  <Briefcase size={16} className="text-emerald-500" />
                  <span className="text-gray-800">{resident.occupation}</span>
                </div>
              )}

              <div className="flex items-center gap-2">
                <span className={`text-xs px-2 py-1 rounded-full ${getCategoryColor(resident)}`}>
                  {getCategoryLabel(resident)}
                </span>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  resident.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {resident.status || 'Active'}
                </span>
              </div>

              {resident.phone && (
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Phone size={12} />
                  <span>{resident.phone}</span>
                </div>
              )}
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100 flex gap-2">
              <button className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition">
                <Mail size={16} />
                Message
              </button>
              <button className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-sm text-green-600 hover:bg-green-50 rounded-lg transition">
                <Phone size={16} />
                Call
              </button>
            </div>
          </div>
        ))}
      </div>

      {showDetails && selectedResident && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-gray-800">Resident Details</h2>
              <button onClick={() => setShowDetails(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className={`w-16 h-16 rounded-xl flex items-center justify-center text-white font-bold text-2xl ${
                  selectedResident.gender === 'Male' ? 'bg-blue-500' : 'bg-pink-500'
                }`}>
                  {selectedResident.name?.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">{selectedResident.name}</h3>
                  <p className="text-gray-500">Resident ID: {selectedResident.id}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Age</p>
                  <p className="font-medium">{selectedResident.age} years old</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Gender</p>
                  <p className="font-medium">{selectedResident.gender || 'N/A'}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Civil Status</p>
                  <p className="font-medium">{selectedResident.civil_status || 'N/A'}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Occupation</p>
                  <p className="font-medium">{selectedResident.occupation || 'N/A'}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg col-span-2">
                  <p className="text-xs text-gray-400">Address</p>
                  <p className="font-medium">{selectedResident.address}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Phone</p>
                  <p className="font-medium">{selectedResident.phone || 'N/A'}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Email</p>
                  <p className="font-medium">{selectedResident.email || 'N/A'}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Category</p>
                  <span className={`text-xs px-2 py-1 rounded-full ${getCategoryColor(selectedResident)}`}>
                    {getCategoryLabel(selectedResident)}
                  </span>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Voter Status</p>
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                    {selectedResident.is_voter ? 'Registered' : 'Unregistered'}
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
                <button
                  onClick={() => setShowDetails(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    setShowDetails(false);
                    handleEdit(selectedResident);
                  }}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
                >
                  Edit Resident
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Residents;