import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  Search,
  Clock,
  AlertCircle,
  ArrowLeft,
  FileText,
  DollarSign,
  X,
  CheckCircle,
  RefreshCw,
  Package,
  Eye,
  Users,
  Briefcase,
  Heart,
  GraduationCap,
  Stethoscope,
  HandHeart,
  Sprout,
  Home,
  Trophy
} from "lucide-react";
import { getRequestsByResident } from "../../supabase/services";

const ResidentServices = ({ residentId, residentName }) => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [showProgramModal, setShowProgramModal] = useState(false);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("available");
  const [applications, setApplications] = useState([]);

  // PROGRAMS AND SERVICES
  const programs = [
    // 🔹 SCHOLARSHIP & EDUCATION
    {
      id: "prog1",
      category: "Education",
      icon: <GraduationCap size={24} />,
      color: "bg-blue-100 text-blue-600",
      title: "Barangay College Scholarship Program",
      description: "Financial assistance para sa mga college students ng Barangay Pantal.",
      details: "Open sa lahat ng college students na may academic excellence at good moral character.",
      requirements: [
        "Form 138 (Report Card)",
        "Good Moral Certificate",
        "Barangay Clearance",
        "Certificate of Indigency (kung applicable)"
      ],
      deadline: "May 30, 2026",
      slots: "20 slots",
      status: "open"
    },
    {
      id: "prog2",
      category: "Education",
      icon: <GraduationCap size={24} />,
      color: "bg-blue-100 text-blue-600",
      title: "High School Educational Assistance",
      description: "Allowance at school supplies para sa high school students.",
      details: "Para sa mga high school students na may magandang academic standing.",
      requirements: [
        "Report Card",
        "Barangay Clearance",
        "Good Moral Certificate"
      ],
      deadline: "June 15, 2026",
      slots: "30 slots",
      status: "open"
    },

    // 🔹 EMPLOYMENT & LIVELIHOOD
    {
      id: "prog3",
      category: "Livelihood",
      icon: <Briefcase size={24} />,
      color: "bg-green-100 text-green-600",
      title: "TUPAD (Tulong Panghanapbuhay sa Ating Disadvantaged/Displaced Workers)",
      description: "Emergency employment para sa mga underemployed o displaced workers.",
      details: "10 araw na trabaho na may minimum wage. Open sa lahat ng empleyadong nawalan ng trabaho.",
      requirements: [
        "Valid ID",
        "Barangay Clearance",
        "Certificate of Indigency",
        "1x1 Picture"
      ],
      deadline: "March 30, 2026",
      slots: "50 slots",
      status: "open"
    },
    {
      id: "prog4",
      category: "Livelihood",
      icon: <Briefcase size={24} />,
      color: "bg-green-100 text-green-600",
      title: "Livelihood Skills Training",
      description: "Free training sa baking, dressmaking, at iba pang skills.",
      details: "15-day training with free materials at certificate.",
      requirements: [
        "Barangay Clearance",
        "Valid ID",
        "2 pcs 1x1 Picture"
      ],
      deadline: "April 10, 2026",
      slots: "40 slots",
      status: "open"
    },
    {
      id: "prog5",
      category: "Livelihood",
      icon: <Sprout size={24} />,
      color: "bg-green-100 text-green-600",
      title: "Urban Gardening Program",
      description: "Free seeds, gardening materials, at training para sa home gardening.",
      details: "Para sa mga residenteng gustong mag-urban gardening sa kanilang bakuran.",
      requirements: [
        "Barangay Clearance",
        "Proof of Residency",
        "Lot photo (kung may gardening area)"
      ],
      deadline: "April 25, 2026",
      slots: "100 slots",
      status: "open"
    },

    // 🔹 HEALTH & MEDICAL
    {
      id: "prog6",
      category: "Health",
      icon: <Stethoscope size={24} />,
      color: "bg-red-100 text-red-600",
      title: "Medical Mission",
      description: "Free check-up, laboratory tests, at gamot.",
      details: "May mga doktor, dentista, at libreng gamot para sa lahat ng residente.",
      requirements: [
        "Barangay Clearance",
        "Valid ID",
        "Medical records (kung mayroon)"
      ],
      date: "April 5, 2026",
      venue: "Barangay Health Center",
      status: "upcoming"
    },
    {
      id: "prog7",
      category: "Health",
      icon: <Heart size={24} />,
      color: "bg-red-100 text-red-600",
      title: "Feeding Program",
      description: "Supplemental feeding para sa mga batang 2-5 years old.",
      details: "6 months feeding program para sa malnourished children.",
      requirements: [
        "Birth Certificate",
        "Barangay Clearance",
        "Medical Assessment"
      ],
      deadline: "March 25, 2026",
      slots: "50 kids",
      status: "open"
    },

    // 🔹 SOCIAL SERVICES
    {
      id: "prog8",
      category: "Social",
      icon: <Users size={24} />,
      color: "bg-purple-100 text-purple-600",
      title: "Senior Citizen's Day",
      description: "Free check-up, groceries, at social activities para sa senior citizens.",
      details: "Monthly gathering with free meals, check-up, at entertainment.",
      requirements: [
        "Senior Citizen ID",
        "Barangay Clearance"
      ],
      date: "April 15, 2026",
      venue: "Barangay Hall",
      status: "upcoming"
    },
    {
      id: "prog9",
      category: "Social",
      icon: <HandHeart size={24} />,
      color: "bg-purple-100 text-purple-600",
      title: "PWD Support Program",
      description: "Assistance at support para sa Persons with Disability.",
      details: "Monthly allowance at medical assistance para sa mga rehistradong PWD.",
      requirements: [
        "PWD ID",
        "Barangay Clearance",
        "Medical Certificate"
      ],
      deadline: "March 30, 2026",
      slots: "Unlimited",
      status: "open"
    },

    // 🔹 YOUTH & SPORTS
    {
      id: "prog10",
      category: "Youth",
      icon: <Trophy size={24} />,
      color: "bg-yellow-100 text-yellow-600",
      title: "Barangay Sports League",
      description: "Basketball, volleyball, at iba pang sports tournament.",
      details: "Open sa lahat ng kabataan ng barangay. May cash prizes at trophies.",
      requirements: [
        "Barangay Clearance",
        "Medical Clearance",
        "2 pcs 1x1 Picture"
      ],
      deadline: "April 20, 2026",
      venue: "Barangay Court",
      status: "open"
    },
    {
      id: "prog11",
      category: "Youth",
      icon: <Trophy size={24} />,
      color: "bg-yellow-100 text-yellow-600",
      title: "Summer Youth Camp",
      description: "5-day camp with leadership training at sports activities.",
      details: "Libreng pagkain, t-shirt, at certificate para sa mga kabataan.",
      requirements: [
        "Parent's Consent",
        "Barangay Clearance",
        "Medical Clearance"
      ],
      deadline: "April 30, 2026",
      slots: "100 kids",
      status: "open"
    },

    // 🔹 HOUSING & SETTLEMENT
    {
      id: "prog12",
      category: "Housing",
      icon: <Home size={24} />,
      color: "bg-orange-100 text-orange-600",
      title: "Housing Assistance Program",
      description: "Tulong para sa mga gustong mag-ayos ng bahay.",
      details: "Financial assistance para sa home repair o improvement.",
      requirements: [
        "Barangay Clearance",
        "Certificate of Indigency",
        "Photos of house",
        "Estimate of repairs"
      ],
      deadline: "May 15, 2026",
      slots: "20 families",
      status: "open"
    }
  ];

  useEffect(() => {
    if (residentId) {
      fetchRequests();
    }
  }, [residentId]);

  const fetchRequests = async () => {
    try {
      const data = await getRequestsByResident(residentId);
      setRequests(data);
    } catch (error) {
      console.error("Error fetching requests:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyClick = (program) => {
    // Check if user already applied
    const alreadyApplied = applications.some(app => app.programId === program.id);
    if (alreadyApplied) {
      alert("You have already applied to this program.");
      return;
    }
    setSelectedProgram(program);
    setShowProgramModal(true);
  };

  const handleConfirmApplication = () => {
    // Add to applications
    setApplications([...applications, {
      programId: selectedProgram.id,
      programTitle: selectedProgram.title,
      dateApplied: new Date().toLocaleDateString(),
      status: "pending"
    }]);
    
    setShowProgramModal(false);
    alert(`✅ Application submitted for ${selectedProgram.title}!`);
    
    // Switch to My Applications tab after 2 seconds
    setTimeout(() => {
      setActiveTab("my-applications");
    }, 2000);
  };

  const categories = [
    { name: "Education", icon: <GraduationCap size={20} />, color: "blue" },
    { name: "Livelihood", icon: <Briefcase size={20} />, color: "green" },
    { name: "Health", icon: <Stethoscope size={20} />, color: "red" },
    { name: "Social", icon: <Users size={20} />, color: "purple" },
    { name: "Youth", icon: <Trophy size={20} />, color: "yellow" },
    { name: "Housing", icon: <Home size={20} />, color: "orange" }
  ];

  const filteredPrograms = searchTerm
    ? programs.filter(p => 
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : programs;

  if (loading) {
    return (
      <div className="ml-64 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading programs...</p>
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
                <HandHeart size={24} className="text-emerald-600" />
                Barangay Programs & Services
              </h1>
              <p className="text-sm text-gray-500">Mga programa at serbisyong handog ng Barangay Pantal</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-8">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200 overflow-x-auto pb-2">
          <button
            onClick={() => setActiveTab("available")}
            className={`px-4 py-2 font-medium text-sm whitespace-nowrap transition ${
              activeTab === "available"
                ? "text-emerald-600 border-b-2 border-emerald-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Available Programs
          </button>
          <button
            onClick={() => setActiveTab("my-applications")}
            className={`px-4 py-2 font-medium text-sm whitespace-nowrap transition flex items-center gap-1 ${
              activeTab === "my-applications"
                ? "text-emerald-600 border-b-2 border-emerald-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            My Applications
            {applications.length > 0 && (
              <span className="ml-1 bg-emerald-100 text-emerald-700 text-xs px-2 py-0.5 rounded-full">
                {applications.length}
              </span>
            )}
          </button>
        </div>

        {/* AVAILABLE PROGRAMS TAB */}
        {activeTab === "available" && (
          <>
            {/* Search Bar */}
            <div className="mb-6">
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Maghanap ng programa..."
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* Category Filters */}
            <div className="flex flex-wrap gap-2 mb-6">
              {categories.map(cat => (
                <button
                  key={cat.name}
                  className={`px-4 py-2 rounded-full text-sm font-medium flex items-center gap-1
                    bg-${cat.color}-100 text-${cat.color}-700 hover:bg-${cat.color}-200 transition`}
                >
                  {cat.icon}
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Results count */}
            <p className="text-sm text-gray-500 mb-4">{filteredPrograms.length} programs available</p>

            {/* Programs Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredPrograms.map((program) => (
                <div key={program.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition">
                  <div className="p-6">
                    <div className="flex items-start gap-4 mb-4">
                      <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${program.color}`}>
                        {program.icon}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-xs px-2 py-1 rounded-full ${program.color}`}>
                            {program.category}
                          </span>
                          {program.status === 'open' ? (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                              Open
                            </span>
                          ) : (
                            <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full">
                              Upcoming
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-semibold text-gray-800">{program.title}</h3>
                      </div>
                    </div>

                    <p className="text-gray-600 text-sm mb-4">{program.description}</p>

                    <div className="space-y-2 mb-4 text-sm">
                      {program.deadline && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <Clock size={16} className="text-gray-400" />
                          <span className="font-medium">Deadline:</span>
                          <span>{program.deadline}</span>
                        </div>
                      )}
                      {program.slots && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <Users size={16} className="text-gray-400" />
                          <span className="font-medium">Slots:</span>
                          <span>{program.slots}</span>
                        </div>
                      )}
                      {program.venue && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <Home size={16} className="text-gray-400" />
                          <span className="font-medium">Venue:</span>
                          <span>{program.venue}</span>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => handleApplyClick(program)}
                      disabled={program.status !== 'open'}
                      className={`w-full py-3 rounded-xl font-medium transition ${
                        program.status === 'open'
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      {program.status === 'open' ? 'Apply Now' : 'Coming Soon'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* MY APPLICATIONS TAB */}
        {activeTab === "my-applications" && (
          <div>
            {applications.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
                <div className="text-6xl mb-4">📋</div>
                <h3 className="text-lg font-medium text-gray-700 mb-2">No applications yet</h3>
                <p className="text-gray-500">Apply to programs to see them here.</p>
                <button
                  onClick={() => setActiveTab("available")}
                  className="inline-block mt-4 bg-emerald-600 text-white px-6 py-3 rounded-xl hover:bg-emerald-700 transition"
                >
                  Browse Programs
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {applications.map((app, index) => (
                  <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-800">{app.programTitle}</h3>
                        <p className="text-sm text-gray-500 mt-1">Applied: {app.dateApplied}</p>
                      </div>
                      <span className="text-xs bg-yellow-100 text-yellow-700 px-3 py-1.5 rounded-full">
                        Pending Review
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Application Confirmation Modal */}
        {showProgramModal && selectedProgram && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl max-w-lg w-full">
              <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-800">Confirm Application</h2>
                <button onClick={() => setShowProgramModal(false)} className="text-gray-400 hover:text-gray-600">
                  <X size={24} />
                </button>
              </div>
              <div className="p-6">
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">{selectedProgram.title}</h3>
                  <p className="text-gray-600 mb-4">{selectedProgram.details}</p>
                  
                  <div className="bg-yellow-50 rounded-lg p-4 mb-4">
                    <p className="text-sm font-medium text-yellow-800 mb-2">Requirements to prepare:</p>
                    <ul className="list-disc pl-4 text-sm text-yellow-700 space-y-1">
                      {selectedProgram.requirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ul>
                    <p className="text-xs text-yellow-600 mt-2">
                      Please bring these requirements if you are selected.
                    </p>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Deadline:</span> {selectedProgram.deadline || selectedProgram.date}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      <span className="font-medium">Slots available:</span> {selectedProgram.slots}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleConfirmApplication}
                    className="flex-1 bg-emerald-600 text-white py-3 rounded-lg hover:bg-emerald-700 transition font-medium"
                  >
                    Confirm Application
                  </button>
                  <button
                    onClick={() => setShowProgramModal(false)}
                    className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Info Note */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="text-blue-600 flex-shrink-0 mt-1" size={20} />
            <div>
              <h3 className="font-semibold text-gray-800 mb-1">Paano mag-apply:</h3>
              <ol className="text-sm text-gray-600 list-decimal pl-4 space-y-1">
                <li>Pumili ng program na gusto mong salihan</li>
                <li>I-click ang "Apply Now" at kumpirmahin ang application</li>
                <li>Hintayin ang tawag o text mula sa barangay para sa schedule ng interview</li>
                <li>Dalhin ang mga requirements kapag kayo ay napili</li>
              </ol>
              <p className="text-sm text-gray-600 mt-2">
                <span className="font-medium">Barangay Hall Hours:</span> Monday-Friday, 8:00 AM - 5:00 PM
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ResidentServices;