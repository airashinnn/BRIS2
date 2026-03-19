import React, { useState, useEffect } from "react";
import { 
  Plus, 
  Edit, 
  Trash2,
  Clock,
  X,
  Search,
  Eye,
  Calendar,
  HeartPulse,
  Shield,
  HandHeart,
  Trees,
  Gavel
} from "lucide-react";
import { getServices, addService, updateService, deleteService } from "../../supabase/services";

const Services = () => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingService, setEditingService] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "Health Services",
    schedule: "",
    contactInfo: "",
    icon: "❤️",
    status: "Active"
  });

  const categories = [
    { id: "health", name: "Health Services", icon: <HeartPulse size={16} />, color: "green" },
    { id: "peace", name: "Peace and Order", icon: <Shield size={16} />, color: "red" },
    { id: "social", name: "Social Services", icon: <HandHeart size={16} />, color: "purple" },
    { id: "community", name: "Community Programs", icon: <Trees size={16} />, color: "emerald" },
    { id: "complaint", name: "Complaint and Dispute Settlement", icon: <Gavel size={16} />, color: "orange" }
  ];

  // SERVICES - mga programa at serbisyo ng barangay (HINDI documents)
  const predefinedServices = [
    // HEALTH SERVICES
    {
      name: "Medical Check-up",
      description: "Libreng konsultasyon sa doktor at basic health check-up para sa lahat ng residente. Kasama dito ang pagkuha ng blood pressure, temperature, at iba pang vital signs.",
      category: "Health Services",
      schedule: "Lunes at Huwebes, 8:00 AM - 12:00 PM",
      contact_info: "Barangay Health Center",
      icon: "🩺",
      status: "Active"
    },
    {
      name: "Vaccination Program",
      description: "Libreng bakuna para sa mga bata (baby vaccines) at adults (flu vaccine, anti-rabies). Sundin ang schedule ng barangay health center.",
      category: "Health Services",
      schedule: "Martes at Biyernes, 8:00 AM - 12:00 PM",
      contact_info: "Barangay Health Center",
      icon: "💉",
      status: "Active"
    },
    {
      name: "Vitamin Distribution",
      description: "Libreng bitamina para sa mga bata, buntis, at senior citizens. Magdala lamang ng reseta kung may maintenance.",
      category: "Health Services",
      schedule: "Araw-araw, 8:00 AM - 5:00 PM",
      contact_info: "Barangay Health Center",
      icon: "💊",
      status: "Active"
    },
    {
      name: "Health Seminar",
      description: "Free seminar tungkol sa nutrisyon, family planning, at iba pang health topics. May free snacks at vitamins.",
      category: "Health Services",
      schedule: "Every last Friday ng buwan, 9:00 AM",
      contact_info: "Barangay Hall - Session Hall",
      icon: "📢",
      status: "Active"
    },

    // PEACE AND ORDER
    {
      name: "Barangay Tanod Patrol",
      description: "24/7 na pagpapatrol ng mga tanod para sa kaligtasan ng barangay. Makipag-ugnayan sa tanod kung may emergency.",
      category: "Peace and Order",
      schedule: "24/7",
      contact_info: "Barangay Tanod Headquarters",
      icon: "🚓",
      status: "Active"
    },
    {
      name: "Emergency Response",
      description: "Mabilis na pagtugon sa mga emergency tulad ng sunog, aksidente, at medical emergencies. Tumawag lamang sa hotline.",
      category: "Peace and Order",
      schedule: "24/7",
      contact_info: "Emergency Hotline: (075) 123-4567",
      icon: "🚑",
      status: "Active"
    },
    {
      name: "Security Monitoring",
      description: "CCTV monitoring at security surveillance ng barangay premises.",
      category: "Peace and Order",
      schedule: "24/7",
      contact_info: "Barangay Hall - Security Office",
      icon: "📹",
      status: "Active"
    },

    // SOCIAL SERVICES
    {
      name: "Senior Citizen Assistance",
      description: "Tulong sa mga senior citizen para sa kanilang benefits, pension, at iba pang pangangailangan.",
      category: "Social Services",
      schedule: "Lunes-Miyerkules, 8:00 AM - 5:00 PM",
      contact_info: "Barangay Hall - Social Services Section",
      icon: "👴",
      status: "Active"
    },
    {
      name: "PWD Support Program",
      description: "Suporta at tulong para sa Persons with Disability, kabilang ang assistance sa benefits at livelihood programs.",
      category: "Social Services",
      schedule: "Martes at Huwebes, 8:00 AM - 5:00 PM",
      contact_info: "Barangay Hall - PWD Affairs Desk",
      icon: "❤️",
      status: "Active"
    },
    {
      name: "Solo Parent Support",
      description: "Tulong at assistance para sa mga solo parent, kabilang ang livelihood programs at iba pang benepisyo.",
      category: "Social Services",
      schedule: "Miyerkoles at Biyernes, 8:00 AM - 5:00 PM",
      contact_info: "Barangay Hall - Social Services Section",
      icon: "👤",
      status: "Active"
    },
    {
      name: "Relief Distribution",
      description: "Pamamahagi ng relief goods sa panahon ng kalamidad at emergency.",
      category: "Social Services",
      schedule: "During disasters/emergencies",
      contact_info: "Barangay Hall - Disaster Response Team",
      icon: "📦",
      status: "Active"
    },

    // COMMUNITY PROGRAMS
    {
      name: "Clean-up Drive",
      description: "Lingguhang paglilinis ng barangay. Sama-sama tayong maglinis ng ating kapaligiran.",
      category: "Community Programs",
      schedule: "Every Saturday, 6:00 AM",
      contact_info: "Meet at Barangay Hall",
      icon: "🧹",
      status: "Active"
    },
    {
      name: "Tree Planting Activity",
      description: "Tree planting para sa kalikasan. Libre ang seedlings. Magdala lamang ng sariling tubig at pang-proteksyon sa araw.",
      category: "Community Programs",
      schedule: "Every first Sunday ng buwan, 6:00 AM",
      contact_info: "Meet at Barangay Hall",
      icon: "🌳",
      status: "Active"
    },
    {
      name: "Youth Sports Program",
      description: "Mga sports activities para sa kabataan (basketball, volleyball, at iba pa).",
      category: "Community Programs",
      schedule: "Sabado at Linggo, 3:00 PM - 6:00 PM",
      contact_info: "Barangay Covered Court",
      icon: "🏀",
      status: "Active"
    },

    // COMPLAINT AND DISPUTE SETTLEMENT
    {
      name: "Barangay Mediation",
      description: "Pagtulong sa pag-aayos ng mga hindi pagkakaunawaan ng magkakapitbahay o magkakapamilya sa pamamagitan ng barangay mediation.",
      category: "Complaint and Dispute Settlement",
      schedule: "Lunes-Biyernes, 8:00 AM - 5:00 PM",
      contact_info: "Barangay Hall - Lupong Tagapamayapa",
      icon: "🤝",
      status: "Active"
    },
    {
      name: "Barangay Blotter",
      description: "Pagtatala ng mga reklamo at insidente sa barangay blotter.",
      category: "Complaint and Dispute Settlement",
      schedule: "24/7",
      contact_info: "Barangay Hall - Tanod Office",
      icon: "📒",
      status: "Active"
    }
  ];

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const data = await getServices();
      
      if (data.length === 0) {
        for (const service of predefinedServices) {
          await addService({
            ...service,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });
        }
        const updatedData = await getServices();
        setServices(updatedData);
      } else {
        setServices(data);
      }
    } catch (error) {
      console.error("Error fetching services:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const serviceData = {
        name: formData.name,
        description: formData.description,
        category: formData.category,
        schedule: formData.schedule,
        contact_info: formData.contactInfo,
        icon: formData.icon,
        status: formData.status,
        updated_at: new Date().toISOString()
      };

      if (editingService) {
        await updateService(editingService.id, serviceData);
      } else {
        await addService({
          ...serviceData,
          created_at: new Date().toISOString()
        });
      }
      fetchServices();
      resetForm();
    } catch (error) {
      console.error("Error saving service:", error);
    }
  };

  const resetForm = () => {
    setShowAddForm(false);
    setEditingService(null);
    setFormData({
      name: "",
      description: "",
      category: "Health Services",
      schedule: "",
      contactInfo: "",
      icon: "❤️",
      status: "Active"
    });
  };

  const handleEdit = (service) => {
    setEditingService(service);
    setFormData({
      name: service.name,
      description: service.description,
      category: service.category || "Health Services",
      schedule: service.schedule || "",
      contactInfo: service.contact_info || "",
      icon: service.icon || "❤️",
      status: service.status || "Active"
    });
    setShowAddForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this service?")) {
      try {
        await deleteService(id);
        fetchServices();
      } catch (error) {
        console.error("Error deleting service:", error);
      }
    }
  };

  const getCategoryIcon = (categoryName) => {
    const category = categories.find(c => c.name === categoryName);
    return category?.icon || <HeartPulse size={16} />;
  };

  const filteredServices = services.filter(service => {
    const matchesSearch = service.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         service.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || service.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const servicesByCategory = {};
  filteredServices.forEach(service => {
    if (!servicesByCategory[service.category]) {
      servicesByCategory[service.category] = [];
    }
    servicesByCategory[service.category].push(service);
  });

  const stats = {
    total: services.length,
    health: services.filter(s => s.category === "Health Services").length,
    peace: services.filter(s => s.category === "Peace and Order").length,
    social: services.filter(s => s.category === "Social Services").length,
    community: services.filter(s => s.category === "Community Programs").length,
    complaint: services.filter(s => s.category === "Complaint and Dispute Settlement").length
  };

  if (loading) {
    return (
      <div className="ml-64 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading services...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 ml-64 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Barangay Services & Programs</h1>
          <p className="text-gray-600">Mga serbisyong pangkalusugan, pangkapayapaan, at iba pang programa ng barangay</p>
        </div>
        
        <button 
          onClick={() => {
            setEditingService(null);
            resetForm();
            setShowAddForm(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
        >
          <Plus size={18} />
          <span>Add Program</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Total Programs</p>
          <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Health Services</p>
          <p className="text-2xl font-bold text-green-600">{stats.health}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Peace & Order</p>
          <p className="text-2xl font-bold text-red-600">{stats.peace}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Social Services</p>
          <p className="text-2xl font-bold text-purple-600">{stats.social}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Community Programs</p>
          <p className="text-2xl font-bold text-emerald-600">{stats.community}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Maghanap ng serbisyo o programa..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none min-w-[200px]"
        >
          <option value="all">All Categories</option>
          {categories.map(category => (
            <option key={category.id} value={category.name}>{category.name}</option>
          ))}
        </select>
      </div>

      <p className="text-sm text-gray-500 mb-4">{filteredServices.length} programs found</p>

      {Object.entries(servicesByCategory).map(([category, categoryServices]) => (
        <div key={category} className="mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            {getCategoryIcon(category)}
            <span>{category}</span>
            <span className="text-sm font-normal text-gray-500 ml-2">({categoryServices.length})</span>
          </h2>
          
          <div className="grid grid-cols-1 gap-4">
            {categoryServices.map((service) => (
              <div key={service.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="text-3xl">{service.icon || "❤️"}</div>
                        <h3 className="text-xl font-semibold text-gray-800">{service.name}</h3>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          service.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                        }`}>
                          {service.status}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm mb-3">{service.description}</p>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => {setSelectedService(service); setShowDetails(true);}} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                        <Eye size={18} />
                      </button>
                      <button onClick={() => handleEdit(service)} className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg">
                        <Edit size={18} />
                      </button>
                      <button onClick={() => handleDelete(service.id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    {service.schedule && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <Clock size={16} className="text-emerald-600" />
                        <span className="font-medium">Schedule:</span>
                        <span>{service.schedule}</span>
                      </div>
                    )}
                    {service.contact_info && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <span>📍</span>
                        <span className="font-medium">Contact:</span>
                        <span>{service.contact_info}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Add/Edit Form Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-gray-800">{editingService ? 'Edit Program' : 'Add New Program'}</h2>
              <button onClick={resetForm} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Program Name *</label>
                <input type="text" name="name" value={formData.name} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" required />
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                  <select name="category" value={formData.category} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" required>
                    {categories.map(category => (<option key={category.id} value={category.name}>{category.name}</option>))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Icon (emoji)</label>
                  <input type="text" name="icon" value={formData.icon} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
                <textarea name="description" value={formData.description} onChange={handleInputChange} rows="3" className="w-full px-4 py-2 border border-gray-300 rounded-lg" required></textarea>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Schedule</label>
                  <input type="text" name="schedule" value={formData.schedule} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Contact Info</label>
                  <input type="text" name="contactInfo" value={formData.contactInfo} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select name="status" value={formData.status} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div className="flex gap-4 pt-4">
                <button type="submit" className="px-6 py-2 bg-emerald-600 text-white rounded-lg">{editingService ? 'Update' : 'Add'}</button>
                <button type="button" onClick={resetForm} className="px-6 py-2 border border-gray-300 rounded-lg">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {showDetails && selectedService && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-gray-800">Program Details</h2>
              <button onClick={() => setShowDetails(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="text-4xl">{selectedService.icon || "❤️"}</div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">{selectedService.name}</h3>
                  <span className={`inline-block text-xs px-2 py-1 rounded-full mt-1 ${selectedService.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                    {selectedService.status}
                  </span>
                </div>
              </div>
              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <p className="text-gray-700">{selectedService.description}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                {selectedService.schedule && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-400">Schedule</p>
                    <p className="font-medium">{selectedService.schedule}</p>
                  </div>
                )}
                {selectedService.contact_info && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-400">Contact</p>
                    <p className="font-medium">{selectedService.contact_info}</p>
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button onClick={() => setShowDetails(false)} className="px-4 py-2 border border-gray-300 rounded-lg">Close</button>
                <button onClick={() => {setShowDetails(false); handleEdit(selectedService);}} className="px-4 py-2 bg-emerald-600 text-white rounded-lg">Edit Program</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Services;