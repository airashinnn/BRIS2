import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  ArrowLeft,
  User,
  MapPin,
  Calendar,
  Heart,
  Briefcase,
  FileText,
  AlertCircle,
  CheckCircle,
  X,
  Upload,
  DollarSign,
  Clock,
  Mail,
  Phone,
  Search,
  Inbox,
  Package,
  RefreshCw,
  Eye,
  Download
} from "lucide-react";
import { 
  addRequest, 
  getRequestsByResident, 
  uploadFile, 
  updateRequest, 
  addNotification,
  getResidentById  // <- ADD THIS IMPORT
} from "../../supabase/services";

const ResidentRequests = ({ residentId, residentData }) => {
  const [activeTab, setActiveTab] = useState("my-requests"); // "new-request" or "my-requests"
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState(null);
  const [errors, setErrors] = useState({});
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [localResidentData, setLocalResidentData] = useState(residentData);

  // Request types with their specific fields and requirements
  const requestTypes = [
    { 
      id: "barangay_clearance", 
      name: "Barangay Clearance", 
      description: "Official document proving you are a resident with no criminal record",
      fee: "₱50.00",
      requirements: ["Valid ID", "Proof of Residency", "1x1 ID Picture (2 pcs)"],
      requiresIncome: false,
      requiresYearsResidency: true,
      icon: "📜"
    },
    { 
      id: "certificate_indigency", 
      name: "Certificate of Indigency", 
      description: "Certification for financial assistance and aid programs",
      fee: "Free",
      requirements: ["Barangay Clearance", "Valid ID"],
      requiresIncome: true,
      requiresYearsResidency: true,
      icon: "🤝"
    },
    { 
      id: "certificate_residency", 
      name: "Certificate of Residency", 
      description: "Proof that you are a resident of Barangay Pantal",
      fee: "₱30.00",
      requirements: ["Valid ID", "Proof of Residency"],
      requiresIncome: false,
      requiresYearsResidency: true,
      icon: "🏠"
    },
    { 
      id: "business_clearance", 
      name: "Business Clearance", 
      description: "Permit for businesses operating in the barangay",
      fee: "₱500.00 - ₱1,500.00",
      requirements: ["DTI/SEC Registration", "Proof of Business Address", "Valid IDs"],
      requiresIncome: false,
      requiresYearsResidency: false,
      icon: "🏢"
    },
    { 
      id: "good_moral", 
      name: "Certificate of Good Moral", 
      description: "Certification of good moral character",
      fee: "₱50.00",
      requirements: ["Barangay Clearance", "2 Valid IDs"],
      requiresIncome: false,
      requiresYearsResidency: true,
      icon: "⭐"
    },
    { 
      id: "barangay_id", 
      name: "Barangay ID", 
      description: "Official identification card from the barangay",
      fee: "₱100.00",
      requirements: ["Birth Certificate", "Valid ID", "2 pcs 1x1 ID Picture"],
      requiresIncome: false,
      requiresYearsResidency: true,
      icon: "🪪"
    }
  ];

  // Purpose options
  const purposeOptions = [
    "Employment",
    "School Requirement",
    "Financial Assistance",
    "Business Permit",
    "Scholarship",
    "Government Transaction",
    "Travel",
    "Other"
  ];

  // Form data state
  const [formData, setFormData] = useState({
    // Personal Information
    fullName: localResidentData?.name || "",
    address: localResidentData?.address || "",
    dateOfBirth: localResidentData?.birthdate || "",
    civilStatus: localResidentData?.civil_status || "",
    contactNumber: localResidentData?.phone || "",
    email: localResidentData?.email || "",
    
    // Type of Request
    requestType: "",
    
    // Purpose
    purpose: "",
    otherPurpose: "",
    
    // Additional Details
    yearsOfResidency: "",
    occupation: localResidentData?.occupation || "",
    monthlyIncome: "",
    
    // Upload Requirements
    uploadedFiles: []
  });

  // Fetch resident data if not provided
  useEffect(() => {
    if (residentId && !localResidentData) {
      fetchResidentData();
    } else if (localResidentData) {
      // Update form when residentData changes
      setFormData(prev => ({
        ...prev,
        fullName: localResidentData.name || "",
        address: localResidentData.address || "",
        dateOfBirth: localResidentData.birthdate || "",
        civilStatus: localResidentData.civil_status || "",
        contactNumber: localResidentData.phone || "",
        email: localResidentData.email || "",
        occupation: localResidentData.occupation || ""
      }));
    }
    
    if (residentId) {
      fetchRequests();
    }
  }, [residentId, localResidentData]);

  const fetchResidentData = async () => {
    setLoading(true);
    try {
      const data = await getResidentById(residentId);
      if (data) {
        setLocalResidentData(data);
      }
    } catch (error) {
      console.error("Error fetching resident data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRequests = async () => {
    try {
      const data = await getRequestsByResident(residentId);
      setRequests(data);
    } catch (error) {
      console.error("Error fetching requests:", error);
    }
  };

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  // Handle file upload
  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    setFormData(prev => ({
      ...prev,
      uploadedFiles: [...prev.uploadedFiles, ...files]
    }));
  };

  const removeFile = (index) => {
    setFormData(prev => ({
      ...prev,
      uploadedFiles: prev.uploadedFiles.filter((_, i) => i !== index)
    }));
  };

  // Get selected request type details
  const selectedRequestType = requestTypes.find(type => type.id === formData.requestType);

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    // Personal Information
    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    }
    if (!formData.address.trim()) {
      newErrors.address = "Address is required";
    }
    if (!formData.dateOfBirth) {
      newErrors.dateOfBirth = "Date of birth is required";
    }
    if (!formData.civilStatus) {
      newErrors.civilStatus = "Civil status is required";
    }
    if (!formData.contactNumber.trim()) {
      newErrors.contactNumber = "Contact number is required";
    }

    // Request Type
    if (!formData.requestType) {
      newErrors.requestType = "Please select a request type";
    }

    // Purpose
    if (!formData.purpose) {
      newErrors.purpose = "Please select a purpose";
    }
    if (formData.purpose === "Other" && !formData.otherPurpose.trim()) {
      newErrors.otherPurpose = "Please specify your purpose";
    }

    // Additional Details (based on request type)
    if (selectedRequestType?.requiresYearsResidency && !formData.yearsOfResidency) {
      newErrors.yearsOfResidency = "Years of residency is required for this request";
    }
    if (selectedRequestType?.requiresIncome && !formData.monthlyIncome) {
      newErrors.monthlyIncome = "Monthly income is required for Certificate of Indigency";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    try {
      // Upload files if any
      const uploadedFileURLs = [];
      if (formData.uploadedFiles.length > 0) {
        for (const file of formData.uploadedFiles) {
          const fileData = await uploadFile(file, `requests/${residentId}/${Date.now()}_${file.name}`);
          uploadedFileURLs.push(fileData);
        }
      }

      // Prepare request data
      const finalPurpose = formData.purpose === "Other" 
        ? formData.otherPurpose 
        : formData.purpose;

      const requestData = {
        user_id: residentId,
        name: formData.fullName,
        type: selectedRequestType.name,
        purpose: finalPurpose,
        years_of_residency: formData.yearsOfResidency,
        occupation: formData.occupation,
        monthly_income: formData.monthlyIncome,
        status: "pending",
        date: new Date().toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        }),
        uploaded_files: uploadedFileURLs
      };

      // Submit to Supabase
      const result = await addRequest(requestData);
      
      setSubmittedRequest({
        id: result.id,
        serviceName: selectedRequestType.name,
        date: requestData.date
      });
      
      setShowSuccessModal(true);
      
      // Refresh requests list
      await fetchRequests();
      
      // Reset form
      setFormData(prev => ({
        ...prev,
        requestType: "",
        purpose: "",
        otherPurpose: "",
        yearsOfResidency: "",
        monthlyIncome: "",
        uploadedFiles: []
      }));
      
      // Switch to My Requests tab after 2 seconds
      setTimeout(() => {
        setShowSuccessModal(false);
        setActiveTab("my-requests");
      }, 2000);
      
    } catch (error) {
      console.error("Error submitting request:", error);
      alert("Failed to submit request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkAsPickedUp = async (request) => {
    if (window.confirm("Have you picked up this document from the Barangay Hall?")) {
      setSubmitting(true);
      try {
        const updatedRequest = {
          ...request,
          status: "completed",
          picked_up_at: new Date().toISOString(),
          history: [
            ...(request.history || []),
            {
              status: "completed",
              date: new Date().toISOString(),
              note: "Resident picked up document"
            }
          ]
        };
        
        await updateRequest(request.id, updatedRequest);
        
        await addNotification({
          user_id: residentId,
          title: "Document Picked Up",
          message: `Thank you! Your ${request.type} has been marked as picked up.`,
          type: "request"
        });
        
        alert("✅ Thank you! Document marked as picked up.");
        fetchRequests();
      } catch (error) {
        console.error("Error updating request:", error);
        alert("❌ Failed to update. Please try again.");
      } finally {
        setSubmitting(false);
      }
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'processing': return 'bg-purple-100 text-purple-700';
      case 'for_pickup': return 'bg-indigo-100 text-indigo-700';
      case 'completed': return 'bg-green-100 text-green-700';
      case 'rejected': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'pending': return <Clock size={16} className="text-yellow-600" />;
      case 'processing': return <RefreshCw size={16} className="text-purple-600" />;
      case 'for_pickup': return <Package size={16} className="text-indigo-600" />;
      case 'completed': return <CheckCircle size={16} className="text-green-600" />;
      case 'rejected': return <AlertCircle size={16} className="text-red-600" />;
      default: return null;
    }
  };

  // Stats
  const pending = requests.filter(r => r.status === 'pending');
  const processing = requests.filter(r => r.status === 'processing');
  const forPickup = requests.filter(r => r.status === 'for_pickup');
  const completed = requests.filter(r => r.status === 'completed');

  const filteredRequests = requests.filter(r => 
    r.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.purpose?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="ml-64 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="ml-64 bg-gray-50 min-h-screen">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="px-8 py-4">
          <div className="flex items-center gap-4">
            <Link to="/resident" className="text-gray-600 hover:text-emerald-600">
              <ArrowLeft size={20} />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <FileText size={24} className="text-emerald-600" />
                Document Requests
              </h1>
              <p className="text-sm text-gray-500">Request documents and track their status</p>
            </div>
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
                <Inbox size={24} />
                Requests Summary
              </h2>
              <div className="grid grid-cols-4 gap-6">
                <div>
                  <p className="text-emerald-100 text-sm">Pending</p>
                  <p className="text-3xl font-bold">{pending.length}</p>
                </div>
                <div>
                  <p className="text-emerald-100 text-sm">Processing</p>
                  <p className="text-3xl font-bold">{processing.length}</p>
                </div>
                <div>
                  <p className="text-emerald-100 text-sm">For Pickup</p>
                  <p className="text-3xl font-bold">{forPickup.length}</p>
                </div>
                <div>
                  <p className="text-emerald-100 text-sm">Completed</p>
                  <p className="text-3xl font-bold">{completed.length}</p>
                </div>
              </div>
            </div>
            <div className="text-6xl">📋</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200">
          <button
            onClick={() => setActiveTab("new-request")}
            className={`px-6 py-3 font-medium text-sm transition flex items-center gap-2 ${
              activeTab === "new-request"
                ? "text-emerald-600 border-b-2 border-emerald-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <FileText size={18} />
            + New Request
          </button>
          <button
            onClick={() => setActiveTab("my-requests")}
            className={`px-6 py-3 font-medium text-sm transition flex items-center gap-2 ${
              activeTab === "my-requests"
                ? "text-emerald-600 border-b-2 border-emerald-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <Inbox size={18} />
            My Requests ({requests.length})
          </button>
        </div>

        {/* NEW REQUEST TAB */}
        {activeTab === "new-request" && (
          <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
            {/* Progress Steps */}
            <div className="mb-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center text-white font-bold text-sm">1</div>
                  <span className="ml-2 text-sm font-medium text-gray-700">Personal Info</span>
                </div>
                <div className="flex-1 h-0.5 mx-4 bg-gray-300"></div>
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center text-white font-bold text-sm">2</div>
                  <span className="ml-2 text-sm font-medium text-gray-700">Request Details</span>
                </div>
                <div className="flex-1 h-0.5 mx-4 bg-gray-300"></div>
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-gray-600 font-bold text-sm">3</div>
                  <span className="ml-2 text-sm font-medium text-gray-500">Submit</span>
                </div>
              </div>
            </div>

            {/* Personal Information Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <User size={20} className="text-emerald-600" />
                1. Personal Information
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none ${
                      errors.fullName ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Juan Dela Cruz"
                    readOnly={!!localResidentData}
                  />
                  {errors.fullName && (
                    <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <MapPin size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none ${
                        errors.address ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Block 1, Lot 5, Pantal, Dagupan City"
                    />
                  </div>
                  {errors.address && (
                    <p className="text-red-500 text-xs mt-1">{errors.address}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date of Birth <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Calendar size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <input
                        type="date"
                        name="dateOfBirth"
                        value={formData.dateOfBirth}
                        onChange={handleInputChange}
                        className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none ${
                          errors.dateOfBirth ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                    </div>
                    {errors.dateOfBirth && (
                      <p className="text-red-500 text-xs mt-1">{errors.dateOfBirth}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Civil Status <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="civilStatus"
                      value={formData.civilStatus}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none ${
                        errors.civilStatus ? 'border-red-500' : 'border-gray-300'
                      }`}
                    >
                      <option value="">Select Civil Status</option>
                      <option value="Single">Single</option>
                      <option value="Married">Married</option>
                      <option value="Widowed">Widowed</option>
                      <option value="Separated">Separated</option>
                    </select>
                    {errors.civilStatus && (
                      <p className="text-red-500 text-xs mt-1">{errors.civilStatus}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Contact Number <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        name="contactNumber"
                        value={formData.contactNumber}
                        onChange={handleInputChange}
                        className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none ${
                          errors.contactNumber ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="09171234567"
                      />
                    </div>
                    {errors.contactNumber && (
                      <p className="text-red-500 text-xs mt-1">{errors.contactNumber}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email (Optional)
                    </label>
                    <div className="relative">
                      <Mail size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                        placeholder="juan@email.com"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Type of Request Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <FileText size={20} className="text-emerald-600" />
                2. Type of Request
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Select Document <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {requestTypes.map((type) => (
                      <label
                        key={type.id}
                        className={`p-4 border rounded-xl cursor-pointer transition ${
                          formData.requestType === type.id
                            ? 'border-emerald-500 bg-emerald-50'
                            : 'border-gray-200 hover:border-emerald-300 hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="requestType"
                          value={type.id}
                          checked={formData.requestType === type.id}
                          onChange={handleInputChange}
                          className="hidden"
                        />
                        <div className="flex items-start gap-3">
                          <div className="text-2xl">{type.icon}</div>
                          <div>
                            <p className="font-medium text-gray-800">{type.name}</p>
                            <p className="text-xs text-gray-500 mt-1">{type.description}</p>
                            <p className="text-xs font-medium text-emerald-600 mt-1">{type.fee}</p>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                  {errors.requestType && (
                    <p className="text-red-500 text-xs mt-2">{errors.requestType}</p>
                  )}
                </div>

                {selectedRequestType && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm font-medium text-gray-700 mb-2">Requirements:</p>
                    <ul className="list-disc pl-5 text-sm text-gray-600 space-y-1">
                      {selectedRequestType.requirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Purpose of Request Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Heart size={20} className="text-emerald-600" />
                3. Purpose of Request
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Select Purpose <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {purposeOptions.map((option) => (
                      <label
                        key={option}
                        className={`p-3 border rounded-lg cursor-pointer transition ${
                          formData.purpose === option
                            ? 'border-emerald-500 bg-emerald-50'
                            : 'border-gray-200 hover:border-emerald-300 hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="purpose"
                          value={option}
                          checked={formData.purpose === option}
                          onChange={handleInputChange}
                          className="hidden"
                        />
                        <span className="text-sm text-gray-700">{option}</span>
                      </label>
                    ))}
                  </div>
                  {errors.purpose && (
                    <p className="text-red-500 text-xs mt-2">{errors.purpose}</p>
                  )}
                </div>

                {formData.purpose === "Other" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Please specify your purpose <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="otherPurpose"
                      value={formData.otherPurpose}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none ${
                        errors.otherPurpose ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="e.g., For travel abroad, For employment application, etc."
                    />
                    {errors.otherPurpose && (
                      <p className="text-red-500 text-xs mt-1">{errors.otherPurpose}</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Additional Details Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Briefcase size={20} className="text-emerald-600" />
                4. Additional Details
              </h2>

              <div className="space-y-4">
                {selectedRequestType?.requiresYearsResidency && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Years of Residency in Barangay <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="yearsOfResidency"
                      value={formData.yearsOfResidency}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none ${
                        errors.yearsOfResidency ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="e.g., 5"
                      min="0"
                      max="100"
                    />
                    {errors.yearsOfResidency && (
                      <p className="text-red-500 text-xs mt-1">{errors.yearsOfResidency}</p>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Occupation
                  </label>
                  <input
                    type="text"
                    name="occupation"
                    value={formData.occupation}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                    placeholder="e.g., Fisherman, Teacher, Vendor"
                  />
                </div>

                {selectedRequestType?.requiresIncome && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Monthly Income <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <DollarSign size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <input
                        type="number"
                        name="monthlyIncome"
                        value={formData.monthlyIncome}
                        onChange={handleInputChange}
                        className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none ${
                          errors.monthlyIncome ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="e.g., 5000"
                        min="0"
                      />
                    </div>
                    {errors.monthlyIncome && (
                      <p className="text-red-500 text-xs mt-1">{errors.monthlyIncome}</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Upload Requirements Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Upload size={20} className="text-emerald-600" />
                5. Upload Requirements (Optional)
              </h2>

              <div className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-emerald-500 transition">
                  <input
                    type="file"
                    id="file-upload"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                  <label
                    htmlFor="file-upload"
                    className="cursor-pointer inline-flex flex-col items-center"
                  >
                    <Upload size={32} className="text-gray-400 mb-2" />
                    <span className="text-sm font-medium text-gray-700">Click to upload files</span>
                    <span className="text-xs text-gray-500 mt-1">PDF, JPG, PNG (Max 10MB each)</span>
                  </label>
                </div>

                {formData.uploadedFiles.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-gray-700">Uploaded Files:</p>
                    {formData.uploadedFiles.map((file, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <FileText size={16} className="text-gray-400" />
                          <span className="text-sm text-gray-700">{file.name}</span>
                          <span className="text-xs text-gray-400">
                            ({(file.size / 1024).toFixed(2)} KB)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFile(index)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <p className="text-xs text-gray-400">
                  Note: You can also bring physical copies of requirements when claiming your document.
                </p>
              </div>
            </div>

            {/* Request Date (Auto-generated) */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Calendar size={20} className="text-emerald-600" />
                6. Request Date
              </h2>

              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-700">
                  {new Date().toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  This will be automatically recorded as your request date.
                </p>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 bg-emerald-600 text-white py-4 rounded-xl hover:bg-emerald-700 transition font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Submitting...
                  </span>
                ) : (
                  "Submit Request"
                )}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("my-requests")}
                className="px-8 py-4 border border-gray-300 rounded-xl hover:bg-gray-50 transition font-semibold text-gray-700"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* MY REQUESTS TAB */}
        {activeTab === "my-requests" && (
          <div>
            {/* Search */}
            <div className="mb-6">
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search requests..."
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* Requests List */}
            <div className="space-y-4">
              {filteredRequests.map((request) => (
                <div key={request.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition">
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${
                          request.status === 'completed' ? 'bg-green-100' :
                          request.status === 'for_pickup' ? 'bg-indigo-100' :
                          request.status === 'processing' ? 'bg-purple-100' :
                          request.status === 'rejected' ? 'bg-red-100' :
                          'bg-yellow-100'
                        }`}>
                          {getStatusIcon(request.status)}
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-800 text-lg">{request.type}</h3>
                          <p className="text-sm text-gray-600">Purpose: {request.purpose}</p>
                        </div>
                      </div>
                      <span className={`text-xs px-3 py-1.5 rounded-full font-medium flex items-center gap-1 ${getStatusColor(request.status)}`}>
                        {getStatusIcon(request.status)}
                        {request.status?.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>

                    {request.rejection_reason && request.status === 'rejected' && (
                      <div className="mb-4 p-3 bg-red-50 rounded-lg border border-red-200">
                        <p className="text-xs font-medium text-red-800 mb-1">Reason for rejection:</p>
                        <p className="text-sm text-red-700">{request.rejection_reason}</p>
                      </div>
                    )}

                    <div className="mb-3 text-sm">
                      <span className="text-gray-400">Request ID: </span>
                      <span className="text-gray-600 font-mono">{request.id?.slice(-6) || request.id}</span>
                    </div>

                    {/* Action Buttons based on status */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setSelectedRequest(request);
                          setShowDetailsModal(true);
                        }}
                        className="flex-1 border border-gray-300 py-2 rounded-lg hover:bg-gray-50 transition font-medium flex items-center justify-center gap-1"
                      >
                        <Eye size={16} />
                        View Details
                      </button>

                      {/* FOR PICKUP - Resident picks up document */}
                      {request.status === 'for_pickup' && (
                        <button
                          onClick={() => handleMarkAsPickedUp(request)}
                          className="flex-1 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition font-medium flex items-center justify-center gap-1"
                        >
                          <Package size={16} />
                          I Picked Up
                        </button>
                      )}

                      {/* COMPLETED - Download option */}
                      {request.status === 'completed' && request.uploaded_files && request.uploaded_files.length > 0 && (
                        <a
                          href={request.uploaded_files[0]?.url}
                          download
                          className="flex-1 bg-emerald-600 text-white py-2 rounded-lg hover:bg-emerald-700 transition font-medium flex items-center justify-center gap-1"
                        >
                          <Download size={16} />
                          Download
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Empty State */}
            {filteredRequests.length === 0 && (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📭</div>
                <h3 className="text-xl font-medium text-gray-700 mb-2">No requests found</h3>
                <p className="text-gray-500">You haven't made any requests yet.</p>
                <button
                  onClick={() => setActiveTab("new-request")}
                  className="inline-block mt-4 bg-emerald-600 text-white px-6 py-3 rounded-xl hover:bg-emerald-700 transition"
                >
                  + Create New Request
                </button>
              </div>
            )}
          </div>
        )}

        {/* Success Modal */}
        {showSuccessModal && submittedRequest && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={40} className="text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Request Submitted!</h2>
              <p className="text-gray-600 mb-4">
                Your request for <span className="font-semibold">{submittedRequest.serviceName}</span> has been submitted successfully.
              </p>
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <p className="text-sm text-gray-500">Request ID</p>
                <p className="text-lg font-mono font-semibold text-gray-800">{submittedRequest.id?.slice(-8)}</p>
                <p className="text-xs text-gray-400 mt-2">Submitted on: {submittedRequest.date}</p>
              </div>
              <p className="text-sm text-gray-500">
                Redirecting to My Requests...
              </p>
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
                  <span className={`text-xs px-3 py-1.5 rounded-full font-medium flex items-center gap-1 ${getStatusColor(selectedRequest.status)}`}>
                    {getStatusIcon(selectedRequest.status)}
                    {selectedRequest.status?.replace('_', ' ').toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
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
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Note */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-start gap-2">
            <AlertCircle size={18} className="text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-gray-700">
                After submission, your request will be reviewed by the admin. You can track its status in the "My Requests" section.
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Processing time: 1-3 business days depending on the document type.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ResidentRequests;