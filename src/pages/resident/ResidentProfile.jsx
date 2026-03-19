import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  Mail,
  Phone,
  MapPin,
  Calendar,
  Users,
  CheckCircle,
  XCircle,
  LogOut,
  ArrowLeft,
  User,
  Briefcase,
  Heart,
  Award,
  Home,
  Camera,
  Upload,
  X
} from "lucide-react";
import { 
  getResidentById, 
  updateProfilePicture, // <- Changed from updateResident
  uploadProfilePicture 
} from "../../supabase/services";

const ResidentProfile = ({ residentData = {} }) => {
  const navigate = useNavigate();
  const [resident, setResident] = useState({
    id: residentData?.id || "",
    name: residentData?.name || "Juan dela Cruz",
    age: residentData?.age || 45,
    gender: residentData?.gender || "Male",
    civilStatus: residentData?.civil_status || "Married",
    occupation: residentData?.occupation || "Fisherman",
    phone: residentData?.phone || "09171234567",
    address: residentData?.address || "Block 1, Lot 5, Pantal, Dagupan City",
    householdId: residentData?.household_id || "H1",
    voterStatus: residentData?.is_voter ? "Registered" : "Unregistered",
    seniorCitizen: residentData?.is_senior || false,
    pwd: residentData?.is_pwd || false,
    email: residentData?.email || "juan.delacruz@email.com",
    birthdate: residentData?.birthdate || "January 15, 1981",
    profile_picture: residentData?.profile_picture || null
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    if (residentData?.id) {
      fetchResidentData();
    }
  }, [residentData?.id]);

  const fetchResidentData = async () => {
    setLoading(true);
    try {
      const data = await getResidentById(residentData.id);
      if (data) {
        setResident({
          ...resident,
          id: data.id,
          name: data.name,
          age: data.age,
          gender: data.gender,
          address: data.address,
          occupation: data.occupation,
          phone: data.phone,
          email: data.email,
          civilStatus: data.civil_status,
          householdId: data.household_id,
          voterStatus: data.is_voter ? "Registered" : "Unregistered",
          seniorCitizen: data.is_senior || false,
          pwd: data.is_pwd || false,
          birthdate: data.birthdate || "Not set",
          profile_picture: data.profile_picture || null
        });
      }
    } catch (error) {
      console.error("Error fetching resident data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        alert("Image size should be less than 2MB");
        return;
      }

      // Check file type
      if (!file.type.startsWith('image/')) {
        alert("Please upload an image file");
        return;
      }

      setSelectedFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadProfilePicture = async () => {
    if (!selectedFile) return;

    setUploading(true);
    try {
      // Upload to Supabase Storage using profiles bucket
      const uploadedFile = await uploadProfilePicture(selectedFile, resident.id);
      
      // Use updateProfilePicture instead of updateResident
      await updateProfilePicture(resident.id, uploadedFile.url);

      // Update local state
      setResident(prev => ({
        ...prev,
        profile_picture: uploadedFile.url
      }));

      setShowImageModal(false);
      setSelectedFile(null);
      setPreviewUrl(null);
      
      alert("✅ Profile picture updated successfully!");
    } catch (error) {
      console.error("Error uploading profile picture:", error);
      alert("❌ Failed to upload profile picture. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveProfilePicture = async () => {
    if (window.confirm("Are you sure you want to remove your profile picture?")) {
      setUploading(true);
      try {
        // Use updateProfilePicture with null to remove
        await updateProfilePicture(resident.id, null);

        // Update local state
        setResident(prev => ({
          ...prev,
          profile_picture: null
        }));

        setShowImageModal(false);
        alert("✅ Profile picture removed successfully!");
      } catch (error) {
        console.error("Error removing profile picture:", error);
        alert("❌ Failed to remove profile picture. Please try again.");
      } finally {
        setUploading(false);
      }
    }
  };

  const handleLogout = () => {
    // Clear user data from localStorage
    localStorage.removeItem('user');
    localStorage.removeItem('userRole');
    navigate("/login");
  };

  const getInitials = (name) => {
    if (!name) return "R";
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  if (loading) {
    return (
      <div className="ml-64 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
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
                <User size={24} className="text-emerald-600" />
                My Profile
              </h1>
              <p className="text-sm text-gray-500">Your personal information</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-8">
        {/* Profile Header with Picture */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center gap-6">
            {/* Profile Picture */}
            <div className="relative group">
              <div className="w-24 h-24 rounded-full overflow-hidden bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg">
                {resident.profile_picture ? (
                  <img 
                    src={resident.profile_picture} 
                    alt={resident.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.style.display = 'none';
                      e.target.parentElement.innerHTML = `<span class="text-white font-bold text-3xl">${getInitials(resident.name)}</span>`;
                    }}
                  />
                ) : (
                  <span className="text-white font-bold text-3xl">
                    {getInitials(resident.name)}
                  </span>
                )}
              </div>
              
              {/* Camera button for uploading */}
              <button
                onClick={() => setShowImageModal(true)}
                className="absolute bottom-0 right-0 bg-emerald-600 text-white p-2 rounded-full shadow-lg hover:bg-emerald-700 transition group-hover:scale-110"
                title="Change profile picture"
              >
                <Camera size={16} />
              </button>
            </div>

            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-800">{resident.name}</h2>
              <p className="text-gray-600 flex items-center gap-1 mt-1">
                <Briefcase size={16} className="text-emerald-600" />
                {resident.occupation}
              </p>
              <div className="flex items-center gap-2 mt-3">
                <span className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full flex items-center gap-1">
                  <Award size={12} />
                  {resident.voterStatus} Voter
                </span>
                {resident.seniorCitizen && (
                  <span className="text-xs bg-orange-100 text-orange-700 px-3 py-1 rounded-full">
                    Senior Citizen
                  </span>
                )}
                {resident.pwd && (
                  <span className="text-xs bg-purple-100 text-purple-700 px-3 py-1 rounded-full">
                    PWD
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Personal Information */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <User size={20} className="text-emerald-600" />
            Personal Information
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-400">Full Name</p>
              <p className="text-gray-800 font-medium">{resident.name}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-400">Age</p>
              <p className="text-gray-800 font-medium">{resident.age} years old</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-400">Birthdate</p>
              <p className="text-gray-800 font-medium">{resident.birthdate}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-400">Gender</p>
              <p className="text-gray-800 font-medium">{resident.gender}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-400">Civil Status</p>
              <p className="text-gray-800 font-medium">{resident.civilStatus}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-400">Occupation</p>
              <p className="text-gray-800 font-medium">{resident.occupation}</p>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Heart size={20} className="text-emerald-600" />
            Contact Information
          </h3>
          
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <Phone size={18} className="text-emerald-600" />
              <div>
                <p className="text-xs text-gray-400">Phone Number</p>
                <p className="text-gray-800 font-medium">{resident.phone}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <MapPin size={18} className="text-emerald-600" />
              <div>
                <p className="text-xs text-gray-400">Address</p>
                <p className="text-gray-800 font-medium">{resident.address}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <Mail size={18} className="text-emerald-600" />
              <div>
                <p className="text-xs text-gray-400">Email</p>
                <p className="text-gray-800 font-medium">{resident.email}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Household Information */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Home size={20} className="text-emerald-600" />
            Household Information
          </h3>
          
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-400">Household ID</p>
            <p className="text-gray-800 font-medium">{resident.householdId}</p>
          </div>
        </div>

        {/* Classification & Status */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Classification & Status</h3>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <span className="text-gray-600">Voter Registration</span>
              <span className="flex items-center gap-1 text-green-600 font-medium">
                <CheckCircle size={16} />
                {resident.voterStatus}
              </span>
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <span className="text-gray-600">Senior Citizen</span>
              {resident.seniorCitizen ? (
                <span className="flex items-center gap-1 text-green-600 font-medium">
                  <CheckCircle size={16} />
                  Yes
                </span>
              ) : (
                <span className="flex items-center gap-1 text-gray-400">
                  <XCircle size={16} />
                  No
                </span>
              )}
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <span className="text-gray-600">Person with Disability</span>
              {resident.pwd ? (
                <span className="flex items-center gap-1 text-green-600 font-medium">
                  <CheckCircle size={16} />
                  Yes
                </span>
              ) : (
                <span className="flex items-center gap-1 text-gray-400">
                  <XCircle size={16} />
                  No
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Need to Update Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-6">
          <h3 className="font-semibold text-gray-800 mb-2">Need to Update Your Information?</h3>
          <p className="text-sm text-gray-600 mb-4">
            Please visit the Barangay Hall to update your personal information or contact us for assistance.
          </p>
          <div className="space-y-2 text-sm text-gray-600">
            <p className="flex items-center gap-2">📍 Barangay Hall, Pantal, Dagupan City</p>
            <p className="flex items-center gap-2">📞 (075) 123-4567</p>
            <p className="flex items-center gap-2">🕒 Mon-Fri, 8:00 AM - 5:00 PM</p>
          </div>
        </div>

        {/* Logout Button */}
        <button 
          onClick={handleLogout}
          className="w-full bg-white border border-red-200 text-red-600 py-3 rounded-xl hover:bg-red-50 transition font-medium flex items-center justify-center gap-2"
        >
          <LogOut size={18} />
          Logout
        </button>
      </main>

      {/* Profile Picture Upload Modal */}
      {showImageModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-800">Profile Picture</h2>
              <button 
                onClick={() => {
                  setShowImageModal(false);
                  setSelectedFile(null);
                  setPreviewUrl(null);
                }} 
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6">
              {/* Current/Preview Image */}
              <div className="flex justify-center mb-6">
                <div className="w-32 h-32 rounded-full overflow-hidden bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg">
                  {previewUrl ? (
                    <img 
                      src={previewUrl} 
                      alt="Preview" 
                      className="w-full h-full object-cover"
                    />
                  ) : resident.profile_picture ? (
                    <img 
                      src={resident.profile_picture} 
                      alt={resident.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-white font-bold text-4xl">
                      {getInitials(resident.name)}
                    </span>
                  )}
                </div>
              </div>

              {/* Upload Area */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 mb-4">
                <input
                  type="file"
                  id="profile-upload"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <label
                  htmlFor="profile-upload"
                  className="cursor-pointer flex flex-col items-center"
                >
                  <Upload size={32} className="text-gray-400 mb-2" />
                  <span className="text-sm font-medium text-gray-700">Click to choose image</span>
                  <span className="text-xs text-gray-500 mt-1">PNG, JPG up to 2MB</span>
                </label>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                {selectedFile ? (
                  <button
                    onClick={handleUploadProfilePicture}
                    disabled={uploading}
                    className="flex-1 bg-emerald-600 text-white py-3 rounded-lg hover:bg-emerald-700 transition font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {uploading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Uploading...
                      </>
                    ) : (
                      'Upload Picture'
                    )}
                  </button>
                ) : (
                  resident.profile_picture && (
                    <button
                      onClick={handleRemoveProfilePicture}
                      disabled={uploading}
                      className="flex-1 bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition font-medium disabled:opacity-50"
                    >
                      Remove Picture
                    </button>
                  )
                )}
                <button
                  onClick={() => {
                    setShowImageModal(false);
                    setSelectedFile(null);
                    setPreviewUrl(null);
                  }}
                  className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResidentProfile;