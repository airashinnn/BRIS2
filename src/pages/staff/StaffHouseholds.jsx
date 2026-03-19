import React, { useState, useEffect } from "react";
import { 
  Search, 
  Home,
  Users,
  Eye,
  Lock,
  MapPin,
  X
} from "lucide-react";
import { getHouseholds } from "../../supabase/services";

const StaffHouseholds = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [households, setHouseholds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedHousehold, setSelectedHousehold] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    fetchHouseholds();
  }, []);

  const fetchHouseholds = async () => {
    try {
      const data = await getHouseholds();
      setHouseholds(data);
    } catch (error) {
      console.error("Error fetching households:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredHouseholds = households.filter(h => 
    h.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.address?.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Households</h1>
        <p className="text-gray-600">View household information (read-only)</p>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search households by head or address..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Results Count */}
      <p className="text-sm text-gray-500 mb-4">{filteredHouseholds.length} households found</p>

      {/* Read-only Notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex items-center gap-2">
        <Lock size={18} className="text-blue-600" />
        <p className="text-sm text-blue-700">You have read-only access to household information.</p>
      </div>

      {/* Households List */}
      <div className="space-y-6">
        {filteredHouseholds.map((household) => (
          <div key={household.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
                    <Home size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">{household.name}</h2>
                    <p className="text-gray-600 flex items-center gap-1 mt-1">
                      <MapPin size={14} className="text-emerald-500" />
                      {household.address}
                    </p>
                  </div>
                </div>
                <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1">
                  <Users size={16} />
                  {household.members?.length || 0} Members
                </span>
              </div>

              <h3 className="text-lg font-semibold text-gray-700 mb-3">Family Members</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                {(household.members || []).map((member, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center text-gray-600 font-bold">
                      {member.name?.charAt(0) || '?'}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">{member.name}</p>
                      <p className="text-sm text-gray-600">
                        {member.age} yrs • {member.occupation}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-4 border-t border-gray-100">
                <button 
                  onClick={() => {
                    setSelectedHousehold(household);
                    setShowDetails(true);
                  }}
                  className="flex items-center gap-1 px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                >
                  <Eye size={18} />
                  <span>View Details</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Details Modal */}
      {showDetails && selectedHousehold && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-gray-800">Household Details</h2>
              <button onClick={() => setShowDetails(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-emerald-600 rounded-xl flex items-center justify-center text-white">
                  <Home size={32} />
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
                  <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
                    Active
                  </span>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400">Total Members</p>
                  <p className="font-medium">{selectedHousehold.members?.length || 0}</p>
                </div>
              </div>

              <h3 className="text-lg font-semibold text-gray-700 mb-3">Family Members</h3>
              <div className="space-y-3 mb-6">
                {(selectedHousehold.members || []).map((member, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-10 h-10 bg-emerald-200 rounded-full flex items-center justify-center text-emerald-700 font-bold">
                      {member.name?.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">{member.name}</p>
                      <p className="text-sm text-gray-600">
                        {member.age} yrs • {member.occupation}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  onClick={() => setShowDetails(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffHouseholds;