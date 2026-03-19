import React, { useState, useEffect } from "react";
import { 
  Megaphone, 
  Plus, 
  Edit, 
  Trash2, 
  Calendar,
  Clock,
  Search,
  Filter,
  X,
  Eye,
  Users,
  Home,
  Bell,
  AlertCircle,
  CheckCircle,
  Copy,
  Download,
  Pin,
  Send,
  Save,
  Upload,
  Image as ImageIcon,
  FileText
} from "lucide-react";
import { 
  getAnnouncements, 
  addAnnouncement, 
  updateAnnouncement, 
  deleteAnnouncement,
  uploadFile,
  getFileUrl
} from "../../supabase/services";

const Announcements = () => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    category: "Event",
    content: "",
    priority: "medium",
    targetAudience: "all",
    startDate: "",
    endDate: "",
    location: "",
    contactInfo: "",
    image: "",
    imageFile: null,
    attachments: [],
    isPinned: false,
    isUrgent: false
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [stats, setStats] = useState({
    total: 0,
    pinned: 0,
    urgent: 0,
    active: 0,
    withImages: 0
  });

  const categories = [
    "Event",
    "Health",
    "Meeting",
    "Emergency",
    "Reminder",
    "News",
    "Community",
    "Infrastructure",
    "Education",
    "Environment"
  ];

  const targetAudiences = [
    { value: "all", label: "All Residents" },
    { value: "seniors", label: "Senior Citizens" },
    { value: "pwd", label: "PWD" },
    { value: "youth", label: "Youth" },
    { value: "parents", label: "Parents" },
    { value: "business", label: "Business Owners" },
    { value: "staff", label: "Staff Only" }
  ];

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const data = await getAnnouncements();
      setAnnouncements(data);
      
      const now = new Date().toISOString();
      setStats({
        total: data.length,
        pinned: data.filter(a => a.is_pinned).length,
        urgent: data.filter(a => a.is_urgent || a.priority === 'high').length,
        active: data.filter(a => {
          if (a.end_date && a.end_date < now) return false;
          return a.status !== 'archived';
        }).length,
        withImages: data.filter(a => a.image_url || a.image).length
      });
    } catch (error) {
      console.error("Error fetching announcements:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : value 
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert("Image size should be less than 5MB");
        return;
      }

      // Check file type
      if (!file.type.startsWith('image/')) {
        alert("Please upload an image file");
        return;
      }

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);

      setFormData(prev => ({ 
        ...prev, 
        imageFile: file,
        image: "" // Clear any existing image URL
      }));
    }
  };

  const removeImage = () => {
    setImagePreview(null);
    setFormData(prev => ({ 
      ...prev, 
      imageFile: null,
      image: ""
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploadingImage(true);
    
    try {
      let imageUrl = formData.image;

      // Upload image if there's a new file
      if (formData.imageFile) {
        const fileName = `announcements/${Date.now()}_${formData.imageFile.name}`;
        const uploadedFile = await uploadFile(formData.imageFile, fileName);
        imageUrl = uploadedFile.url;
      }

      const announcementData = {
        title: formData.title,
        content: formData.content,
        category: formData.category,
        priority: formData.priority,
        target_audience: formData.targetAudience,
        start_date: formData.startDate,
        end_date: formData.endDate,
        location: formData.location,
        contact_info: formData.contactInfo,
        image_url: imageUrl, // Save as image_url instead of image
        attachments: formData.attachments,
        is_pinned: formData.isPinned,
        is_urgent: formData.isUrgent,
        author: "Admin",
        status: "Published",
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        timestamp: Date.now()
      };

      if (editingAnnouncement) {
        await updateAnnouncement(editingAnnouncement.id, announcementData);
      } else {
        await addAnnouncement(announcementData);
      }
      
      fetchAnnouncements();
      resetForm();
    } catch (error) {
      console.error("Error saving announcement:", error);
      alert("Failed to save announcement. Please try again.");
    } finally {
      setUploadingImage(false);
    }
  };

  const resetForm = () => {
    setShowCreateForm(false);
    setEditingAnnouncement(null);
    setImagePreview(null);
    setFormData({
      title: "",
      category: "Event",
      content: "",
      priority: "medium",
      targetAudience: "all",
      startDate: "",
      endDate: "",
      location: "",
      contactInfo: "",
      image: "",
      imageFile: null,
      attachments: [],
      isPinned: false,
      isUrgent: false
    });
  };

  const handleEdit = (announcement) => {
    setEditingAnnouncement(announcement);
    setFormData({
      title: announcement.title,
      category: announcement.category || "Event",
      content: announcement.content,
      priority: announcement.priority || "medium",
      targetAudience: announcement.target_audience || "all",
      startDate: announcement.start_date || "",
      endDate: announcement.end_date || "",
      location: announcement.location || "",
      contactInfo: announcement.contact_info || "",
      image: announcement.image_url || announcement.image || "",
      imageFile: null,
      attachments: announcement.attachments || [],
      isPinned: announcement.is_pinned || false,
      isUrgent: announcement.is_urgent || false
    });
    setImagePreview(announcement.image_url || announcement.image || null);
    setShowCreateForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this announcement? This action cannot be undone.")) {
      try {
        await deleteAnnouncement(id);
        fetchAnnouncements();
      } catch (error) {
        console.error("Error deleting announcement:", error);
      }
    }
  };

  const handleArchive = async (id) => {
    try {
      await updateAnnouncement(id, { status: 'archived' });
      fetchAnnouncements();
    } catch (error) {
      console.error("Error archiving announcement:", error);
    }
  };

  const handlePin = async (id, isPinned) => {
    try {
      await updateAnnouncement(id, { is_pinned: !isPinned });
      fetchAnnouncements();
    } catch (error) {
      console.error("Error pinning announcement:", error);
    }
  };

  const handleDuplicate = async (announcement) => {
    const duplicateData = {
      ...announcement,
      title: `${announcement.title} (Copy)`,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      timestamp: Date.now(),
      is_pinned: false
    };
    delete duplicateData.id;
    
    try {
      await addAnnouncement(duplicateData);
      fetchAnnouncements();
    } catch (error) {
      console.error("Error duplicating announcement:", error);
    }
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high':
      case 'urgent':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-700 border-green-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const filteredAnnouncements = announcements.filter(a => {
    const matchesSearch = a.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         a.content?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         a.location?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = categoryFilter === "all" || a.category === categoryFilter;
    const matchesPriority = priorityFilter === "all" || a.priority === priorityFilter;
    
    return matchesSearch && matchesCategory && matchesPriority;
  });

  if (loading) {
    return (
      <div className="ml-64 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading announcements...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 ml-64 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Announcements Management</h1>
          <p className="text-gray-600">Create and manage barangay announcements and notifications</p>
        </div>
        
        <button 
          onClick={() => {
            setEditingAnnouncement(null);
            setFormData({
              title: "",
              category: "Event",
              content: "",
              priority: "medium",
              targetAudience: "all",
              startDate: "",
              endDate: "",
              location: "",
              contactInfo: "",
              image: "",
              imageFile: null,
              attachments: [],
              isPinned: false,
              isUrgent: false
            });
            setImagePreview(null);
            setShowCreateForm(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
        >
          <Plus size={18} />
          <span>New Announcement</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Total Announcements</p>
          <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Pinned</p>
          <p className="text-2xl font-bold text-purple-600">{stats.pinned}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Urgent</p>
          <p className="text-2xl font-bold text-red-600">{stats.urgent}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Active</p>
          <p className="text-2xl font-bold text-green-600">{stats.active}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-500">With Images</p>
          <p className="text-2xl font-bold text-emerald-600">{stats.withImages}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search announcements..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
        >
          <option value="all">All Categories</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
        >
          <option value="all">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
          <Filter size={18} />
          <span>More Filters</span>
        </button>
      </div>

      <p className="text-sm text-gray-500 mb-4">{filteredAnnouncements.length} announcements found</p>

      <div className="space-y-6">
        {filteredAnnouncements.map((announcement) => (
          <div key={announcement.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    {announcement.is_pinned && (
                      <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full flex items-center gap-1">
                        <Pin size={12} />
                        Pinned
                      </span>
                    )}
                    {announcement.is_urgent && announcement.priority === 'high' && (
                      <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full flex items-center gap-1">
                        <AlertCircle size={12} />
                        Urgent
                      </span>
                    )}
                    <h2 className="text-xl font-bold text-gray-800">{announcement.title}</h2>
                    <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(announcement.priority)}`}>
                      {announcement.priority?.toUpperCase() || 'MEDIUM'}
                    </span>
                    <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">
                      {announcement.category}
                    </span>
                  </div>
                  
                  {/* Display image if available */}
                  {(announcement.image_url || announcement.image) && (
                    <div className="mt-3 mb-3 max-w-md">
                      <img 
                        src={announcement.image_url || announcement.image} 
                        alt={announcement.title}
                        className="rounded-lg max-h-48 w-auto object-cover border border-gray-200"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "https://via.placeholder.com/400x200?text=Image+not+available";
                        }}
                      />
                    </div>
                  )}
                  
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Calendar size={16} />
                      {announcement.date || new Date(announcement.created_at).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={16} />
                      Posted by {announcement.author || 'Admin'}
                    </span>
                    {announcement.target_audience && announcement.target_audience !== 'all' && (
                      <span className="flex items-center gap-1">
                        <Users size={16} />
                        {targetAudiences.find(t => t.value === announcement.target_audience)?.label}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => {
                      setSelectedAnnouncement(announcement);
                      setShowDetails(true);
                    }}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                    title="View Details"
                  >
                    <Eye size={18} />
                  </button>
                  <button
                    onClick={() => handlePin(announcement.id, announcement.is_pinned)}
                    className={`p-2 rounded-lg transition ${announcement.is_pinned ? 'text-purple-600 hover:bg-purple-50' : 'text-gray-400 hover:text-purple-600 hover:bg-purple-50'}`}
                    title={announcement.is_pinned ? 'Unpin' : 'Pin'}
                  >
                    <Pin size={18} />
                  </button>
                  <button
                    onClick={() => handleDuplicate(announcement)}
                    className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition"
                    title="Duplicate"
                  >
                    <Copy size={18} />
                  </button>
                  <button
                    onClick={() => handleEdit(announcement)}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                    title="Edit"
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(announcement.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                    title="Delete"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              <p className="text-gray-600 mb-4 line-clamp-3">
                {announcement.content}
              </p>

              {announcement.location && (
                <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
                  <span>📍</span>
                  <span>{announcement.location}</span>
                </div>
              )}

              {announcement.contact_info && (
                <div className="mb-4 flex items-center gap-2 text-sm text-gray-500">
                  <span>📞</span>
                  <span>{announcement.contact_info}</span>
                </div>
              )}

              {announcement.start_date && announcement.end_date && (
                <div className="mb-4 flex items-center gap-2 text-sm text-gray-500">
                  <Calendar size={16} />
                  <span>{announcement.start_date} to {announcement.end_date}</span>
                </div>
              )}

              <div className="flex items-center gap-4 pt-4 border-t border-gray-100">
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <Eye size={14} />
                  {announcement.views || 0} views
                </span>
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <Bell size={14} />
                  {announcement.likes || 0} reactions
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <Megaphone className="text-emerald-600" size={24} />
                {editingAnnouncement ? 'Edit Announcement' : 'Create New Announcement'}
              </h2>
              <button onClick={resetForm} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Title *
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="e.g., Community Clean-Up Drive"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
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
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Target Audience
                  </label>
                  <select
                    name="targetAudience"
                    value={formData.targetAudience}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  >
                    {targetAudiences.map(audience => (
                      <option key={audience.value} value={audience.value}>{audience.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date
                  </label>
                  <input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Date
                  </label>
                  <input
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location
                  </label>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    placeholder="e.g., Barangay Hall"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contact Information
                  </label>
                  <input
                    type="text"
                    name="contactInfo"
                    value={formData.contactInfo}
                    onChange={handleInputChange}
                    placeholder="e.g., 09171234567"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  />
                </div>
              </div>

              {/* Image Upload Section */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Announcement Image (Optional)
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                  {imagePreview ? (
                    <div className="relative">
                      <img 
                        src={imagePreview} 
                        alt="Preview" 
                        className="max-h-48 mx-auto rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <div className="text-center">
                      <input
                        type="file"
                        id="image-upload"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                      <label
                        htmlFor="image-upload"
                        className="cursor-pointer inline-flex flex-col items-center"
                      >
                        <Upload size={32} className="text-gray-400 mb-2" />
                        <span className="text-sm font-medium text-gray-700">Click to upload image</span>
                        <span className="text-xs text-gray-500 mt-1">PNG, JPG, GIF up to 5MB</span>
                      </label>
                    </div>
                  )}
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Content *
                </label>
                <textarea
                  name="content"
                  value={formData.content}
                  onChange={handleInputChange}
                  rows="6"
                  placeholder="Write your announcement content here..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  required
                ></textarea>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="isPinned"
                    checked={formData.isPinned}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                  />
                  <label className="text-sm text-gray-700">Pin this announcement</label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="isUrgent"
                    checked={formData.isUrgent}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                  />
                  <label className="text-sm text-gray-700">Mark as urgent</label>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  disabled={uploadingImage}
                  className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {uploadingImage ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Uploading...
                    </>
                  ) : (
                    editingAnnouncement ? 'Update Announcement' : 'Publish Announcement'
                  )}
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

      {showDetails && selectedAnnouncement && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-gray-800">Announcement Details</h2>
              <button onClick={() => setShowDetails(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
                  <Megaphone size={24} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">{selectedAnnouncement.title}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(selectedAnnouncement.priority)}`}>
                      {selectedAnnouncement.priority?.toUpperCase()}
                    </span>
                    <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">
                      {selectedAnnouncement.category}
                    </span>
                  </div>
                </div>
              </div>

              {/* Display image in details */}
              {(selectedAnnouncement.image_url || selectedAnnouncement.image) && (
                <div className="mb-6">
                  <img 
                    src={selectedAnnouncement.image_url || selectedAnnouncement.image} 
                    alt={selectedAnnouncement.title}
                    className="rounded-lg max-h-96 w-auto mx-auto border border-gray-200"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "https://via.placeholder.com/800x400?text=Image+not+available";
                    }}
                  />
                </div>
              )}

              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <p className="text-gray-700 whitespace-pre-wrap">{selectedAnnouncement.content}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Posted By</p>
                  <p className="font-medium">{selectedAnnouncement.author || 'Admin'}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Date Posted</p>
                  <p className="font-medium">{selectedAnnouncement.date || new Date(selectedAnnouncement.created_at).toLocaleDateString()}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Target Audience</p>
                  <p className="font-medium">
                    {targetAudiences.find(t => t.value === selectedAnnouncement.target_audience)?.label || 'All Residents'}
                  </p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Status</p>
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                    {selectedAnnouncement.status || 'Published'}
                  </span>
                </div>
                {selectedAnnouncement.location && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-400">Location</p>
                    <p className="font-medium">{selectedAnnouncement.location}</p>
                  </div>
                )}
                {selectedAnnouncement.contact_info && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-400">Contact</p>
                    <p className="font-medium">{selectedAnnouncement.contact_info}</p>
                  </div>
                )}
              </div>

              {selectedAnnouncement.start_date && selectedAnnouncement.end_date && (
                <div className="mb-6 p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Event Period</p>
                  <p className="font-medium">{selectedAnnouncement.start_date} to {selectedAnnouncement.end_date}</p>
                </div>
              )}

              <div className="flex items-center gap-4 mb-6">
                <span className="text-sm text-gray-500 flex items-center gap-1">
                  <Eye size={16} />
                  {selectedAnnouncement.views || 0} views
                </span>
                <span className="text-sm text-gray-500 flex items-center gap-1">
                  <Bell size={16} />
                  {selectedAnnouncement.likes || 0} reactions
                </span>
              </div>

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
                    handleEdit(selectedAnnouncement);
                  }}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
                >
                  Edit Announcement
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Announcements;