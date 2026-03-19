import React, { useState, useEffect } from "react";
import { 
  BarChart3, 
  Download, 
  Calendar, 
  Users, 
  Home, 
  FileText, 
  CheckCircle, 
  User, 
  Briefcase,
  PieChart,
  TrendingUp,
  Award,
  Heart,
  Clock,
  DollarSign,
  Printer,
  Eye,
  Filter,
  X,
  ChevronDown,
  Save,
  RefreshCw,
  XCircle
} from "lucide-react";
import { getResidents, getHouseholds, getRequests, getServices, getUsers } from "../../supabase/services";

const Reports = () => {
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState("month");
  const [reportType, setReportType] = useState("demographic");
  const [reports, setReports] = useState([]);
  const [summary, setSummary] = useState({
    totalPopulation: 0,
    totalHouseholds: 0,
    totalRequests: 0,
    completedRequests: 0,
    pendingRequests: 0,
    processingRequests: 0,
    rejectedRequests: 0,
    totalStaff: 0,
    activeStaff: 0,
    totalServices: 0
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [residents, households, requests, services, users] = await Promise.all([
        getResidents(),
        getHouseholds(),
        getRequests(),
        getServices(),
        getUsers()
      ]);

      // Generate demographic reports
      const seniorCitizens = residents.filter(r => r.is_senior).length;
      const voters = residents.filter(r => r.is_voter).length;
      const minors = residents.filter(r => r.age < 18).length;
      const pwd = residents.filter(r => r.is_pwd === true).length;
      const male = residents.filter(r => r.gender === 'Male').length;
      const female = residents.filter(r => r.gender === 'Female').length;

      setReports([
        { 
          type: "Senior Citizens", 
          count: seniorCitizens, 
          icon: <Users size={20} />, 
          color: "orange",
          description: "Residents aged 60 and above"
        },
        { 
          type: "Voters", 
          count: voters, 
          icon: <CheckCircle size={20} />, 
          color: "blue",
          description: "Registered voters"
        },
        { 
          type: "Minors", 
          count: minors, 
          icon: <Users size={20} />, 
          color: "yellow",
          description: "Residents below 18 years old"
        },
        { 
          type: "PWD", 
          count: pwd, 
          icon: <Heart size={20} />, 
          color: "purple",
          description: "Persons with Disability"
        },
        { 
          type: "Male", 
          count: male, 
          icon: <User size={20} />, 
          color: "blue",
          description: "Male residents"
        },
        { 
          type: "Female", 
          count: female, 
          icon: <User size={20} />, 
          color: "pink",
          description: "Female residents"
        },
        { 
          type: "Households", 
          count: households.length, 
          icon: <Home size={20} />, 
          color: "green",
          description: "Total households"
        },
      ]);

      setSummary({
        totalPopulation: residents.length,
        totalHouseholds: households.length,
        totalRequests: requests.length,
        completedRequests: requests.filter(r => r.status === 'completed').length,
        pendingRequests: requests.filter(r => r.status === 'pending').length,
        processingRequests: requests.filter(r => r.status === 'processing').length,
        rejectedRequests: requests.filter(r => r.status === 'rejected').length,
        totalStaff: users.length,
        activeStaff: users.filter(s => s.status === 'Active' || s.status === 'active').length,
        totalServices: services.length
      });
    } catch (error) {
      console.error("Error fetching reports data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getColorClass = (color) => {
    const colors = {
      blue: "bg-blue-50 text-blue-600 border-blue-200",
      green: "bg-green-50 text-green-600 border-green-200",
      yellow: "bg-yellow-50 text-yellow-600 border-yellow-200",
      purple: "bg-purple-50 text-purple-600 border-purple-200",
      pink: "bg-pink-50 text-pink-600 border-pink-200",
      indigo: "bg-indigo-50 text-indigo-600 border-indigo-200",
      orange: "bg-orange-50 text-orange-600 border-orange-200",
      red: "bg-red-50 text-red-600 border-red-200",
      emerald: "bg-emerald-50 text-emerald-600 border-emerald-200"
    };
    return colors[color] || colors.blue;
  };

  const exportToCSV = (type = 'all') => {
    let headers, data;

    if (type === 'demographic' || reportType === 'demographic') {
      headers = ["Report Type", "Count", "Percentage", "Description"];
      data = reports.map(r => [
        r.type, 
        r.count, 
        `${Math.round((r.count / (summary.totalPopulation || 1)) * 100)}%`,
        r.description
      ]);
    } else if (type === 'requests' || reportType === 'requests') {
      headers = ["Status", "Count", "Percentage"];
      data = [
        ["Pending", summary.pendingRequests, `${Math.round((summary.pendingRequests / (summary.totalRequests || 1)) * 100)}%`],
        ["Processing", summary.processingRequests, `${Math.round((summary.processingRequests / (summary.totalRequests || 1)) * 100)}%`],
        ["Completed", summary.completedRequests, `${Math.round((summary.completedRequests / (summary.totalRequests || 1)) * 100)}%`],
        ["Rejected", summary.rejectedRequests, `${Math.round((summary.rejectedRequests / (summary.totalRequests || 1)) * 100)}%`]
      ];
    } else if (type === 'staff' || reportType === 'staff') {
      headers = ["Category", "Count"];
      data = [
        ["Total Staff", summary.totalStaff],
        ["Active Staff", summary.activeStaff],
        ["Inactive Staff", summary.totalStaff - summary.activeStaff]
      ];
    }

    const csvContent = [
      headers.join(','),
      ...data.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${type}-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const exportToPDF = () => {
    // This would typically use a PDF library
    // For now, we'll just create a printable version
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Barangay Report - ${new Date().toLocaleDateString()}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { color: #10b981; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background: #f3f4f6; text-align: left; padding: 10px; }
            td { padding: 10px; border-bottom: 1px solid #e5e7eb; }
            .summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 20px 0; }
            .card { background: #f9fafb; padding: 15px; border-radius: 8px; }
          </style>
        </head>
        <body>
          <h1>Barangay Pantal - Official Report</h1>
          <p>Generated on: ${new Date().toLocaleString()}</p>
          
          <h2>Summary Statistics</h2>
          <div class="summary">
            <div class="card">
              <strong>Total Population</strong>
              <p style="font-size: 24px; margin: 5px 0;">${summary.totalPopulation}</p>
            </div>
            <div class="card">
              <strong>Households</strong>
              <p style="font-size: 24px; margin: 5px 0;">${summary.totalHouseholds}</p>
            </div>
            <div class="card">
              <strong>Total Requests</strong>
              <p style="font-size: 24px; margin: 5px 0;">${summary.totalRequests}</p>
            </div>
            <div class="card">
              <strong>Completed Requests</strong>
              <p style="font-size: 24px; margin: 5px 0;">${summary.completedRequests}</p>
            </div>
          </div>

          <h2>Demographic Report</h2>
          <table>
            <thead>
              <tr>
                <th>Report Type</th>
                <th>Count</th>
                <th>Percentage</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              ${reports.map(r => `
                <tr>
                  <td>${r.type}</td>
                  <td>${r.count}</td>
                  <td>${Math.round((r.count / (summary.totalPopulation || 1)) * 100)}%</td>
                  <td>${r.description}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <h2>Request Status Report</h2>
          <table>
            <thead>
              <tr>
                <th>Status</th>
                <th>Count</th>
                <th>Percentage</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Pending</td><td>${summary.pendingRequests}</td><td>${Math.round((summary.pendingRequests / (summary.totalRequests || 1)) * 100)}%</td></tr>
              <tr><td>Processing</td><td>${summary.processingRequests}</td><td>${Math.round((summary.processingRequests / (summary.totalRequests || 1)) * 100)}%</td></tr>
              <tr><td>Completed</td><td>${summary.completedRequests}</td><td>${Math.round((summary.completedRequests / (summary.totalRequests || 1)) * 100)}%</td></tr>
              <tr><td>Rejected</td><td>${summary.rejectedRequests}</td><td>${Math.round((summary.rejectedRequests / (summary.totalRequests || 1)) * 100)}%</td></tr>
            </tbody>
          </table>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  if (loading) {
    return (
      <div className="ml-64 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 ml-64 bg-gray-50 min-h-screen">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Reports & Analytics</h1>
          <p className="text-gray-600">View and generate comprehensive barangay reports</p>
        </div>
        
        <div className="flex gap-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
          >
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
            <option value="all">All Time</option>
          </select>
          
          <button
            onClick={exportToPDF}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          >
            <Printer size={18} />
            <span>Print</span>
          </button>
          
          <button
            onClick={() => exportToCSV(reportType)}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
          >
            <Download size={18} />
            <span>Export</span>
          </button>
        </div>
      </div>

      <div className="flex gap-4 mb-8">
        <button
          onClick={() => setReportType('demographic')}
          className={`px-6 py-3 rounded-lg font-medium transition flex items-center gap-2 ${
            reportType === 'demographic' 
              ? 'bg-emerald-600 text-white' 
              : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
          }`}
        >
          <Users size={20} />
          Demographic Reports
        </button>
        <button
          onClick={() => setReportType('requests')}
          className={`px-6 py-3 rounded-lg font-medium transition flex items-center gap-2 ${
            reportType === 'requests' 
              ? 'bg-emerald-600 text-white' 
              : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
          }`}
        >
          <FileText size={20} />
          Request Reports
        </button>
        <button
          onClick={() => setReportType('staff')}
          className={`px-6 py-3 rounded-lg font-medium transition flex items-center gap-2 ${
            reportType === 'staff' 
              ? 'bg-emerald-600 text-white' 
              : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
          }`}
        >
          <Briefcase size={20} />
          Staff Reports
        </button>
        <button
          onClick={() => setReportType('financial')}
          className={`px-6 py-3 rounded-lg font-medium transition flex items-center gap-2 ${
            reportType === 'financial' 
              ? 'bg-emerald-600 text-white' 
              : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
          }`}
        >
          <DollarSign size={20} />
          Financial Reports
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Users className="text-blue-600" size={24} />
            </div>
            <span className="text-sm text-gray-500">Total Population</span>
          </div>
          <p className="text-3xl font-bold text-gray-800">{summary.totalPopulation}</p>
          <p className="text-xs text-gray-400 mt-1">
            {Math.round((summary.totalPopulation / 1000) * 100) / 100}K residents
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-50 rounded-lg">
              <Home className="text-green-600" size={24} />
            </div>
            <span className="text-sm text-gray-500">Households</span>
          </div>
          <p className="text-3xl font-bold text-gray-800">{summary.totalHouseholds}</p>
          <p className="text-xs text-gray-400 mt-1">
            Avg. {Math.round(summary.totalPopulation / (summary.totalHouseholds || 1))} members/household
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-yellow-50 rounded-lg">
              <FileText className="text-yellow-600" size={24} />
            </div>
            <span className="text-sm text-gray-500">Total Requests</span>
          </div>
          <p className="text-3xl font-bold text-gray-800">{summary.totalRequests}</p>
          <p className="text-xs text-gray-400 mt-1">
            {summary.completedRequests} completed ({Math.round((summary.completedRequests / (summary.totalRequests || 1)) * 100)}%)
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-50 rounded-lg">
              <TrendingUp className="text-purple-600" size={24} />
            </div>
            <span className="text-sm text-gray-500">Active Staff</span>
          </div>
          <p className="text-3xl font-bold text-gray-800">{summary.activeStaff}</p>
          <p className="text-xs text-gray-400 mt-1">
            out of {summary.totalStaff} total staff
          </p>
        </div>
      </div>

      {reportType === 'demographic' && (
        <>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-8">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
              <h2 className="font-semibold text-gray-800">Demographic Reports</h2>
              <button
                onClick={() => exportToCSV('demographic')}
                className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
              >
                <Download size={16} />
                Export CSV
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
              {reports.map((report, index) => (
                <div key={index} className={`p-4 rounded-lg border ${getColorClass(report.color)}`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-full bg-${report.color}-100`}>
                        {report.icon}
                      </div>
                      <span className="font-medium text-gray-800">{report.type}</span>
                    </div>
                    <span className="text-xl font-bold text-gray-800">{report.count}</span>
                  </div>
                  <p className="text-xs text-gray-500 mb-2">{report.description}</p>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`bg-${report.color}-500 h-2 rounded-full`} 
                      style={{ width: `${(report.count / (summary.totalPopulation || 1)) * 100}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    {Math.round((report.count / (summary.totalPopulation || 1)) * 100)}% of population
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-800 mb-4">Age Distribution</h3>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>0-17 (Minors)</span>
                    <span className="font-medium">{reports.find(r => r.type === 'Minors')?.count || 0}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-yellow-500 h-2 rounded-full" style={{ 
                      width: `${((reports.find(r => r.type === 'Minors')?.count || 0) / summary.totalPopulation) * 100}%` 
                    }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>18-59 (Adults)</span>
                    <span className="font-medium">
                      {summary.totalPopulation - (reports.find(r => r.type === 'Minors')?.count || 0) - (reports.find(r => r.type === 'Senior Citizens')?.count || 0)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-500 h-2 rounded-full" style={{ 
                      width: `${((summary.totalPopulation - (reports.find(r => r.type === 'Minors')?.count || 0) - (reports.find(r => r.type === 'Senior Citizens')?.count || 0)) / summary.totalPopulation) * 100}%` 
                    }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>60+ (Seniors)</span>
                    <span className="font-medium">{reports.find(r => r.type === 'Senior Citizens')?.count || 0}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-orange-500 h-2 rounded-full" style={{ 
                      width: `${((reports.find(r => r.type === 'Senior Citizens')?.count || 0) / summary.totalPopulation) * 100}%` 
                    }}></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-800 mb-4">Gender Distribution</h3>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Male</span>
                    <span className="font-medium">{reports.find(r => r.type === 'Male')?.count || 0}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-500 h-2 rounded-full" style={{ 
                      width: `${((reports.find(r => r.type === 'Male')?.count || 0) / summary.totalPopulation) * 100}%` 
                    }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Female</span>
                    <span className="font-medium">{reports.find(r => r.type === 'Female')?.count || 0}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-pink-500 h-2 rounded-full" style={{ 
                      width: `${((reports.find(r => r.type === 'Female')?.count || 0) / summary.totalPopulation) * 100}%` 
                    }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {reportType === 'requests' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
            <h2 className="font-semibold text-gray-800">Request Status Report</h2>
            <button
              onClick={() => exportToCSV('requests')}
              className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
            >
              <Download size={16} />
              Export CSV
            </button>
          </div>
          
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <p className="text-sm text-yellow-600 mb-1">Pending</p>
                <p className="text-3xl font-bold text-yellow-700">{summary.pendingRequests}</p>
              </div>
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-600 mb-1">Processing</p>
                <p className="text-3xl font-bold text-blue-700">{summary.processingRequests}</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <p className="text-sm text-green-600 mb-1">Completed</p>
                <p className="text-3xl font-bold text-green-700">{summary.completedRequests}</p>
              </div>
              <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                <p className="text-sm text-red-600 mb-1">Rejected</p>
                <p className="text-3xl font-bold text-red-700">{summary.rejectedRequests}</p>
              </div>
            </div>

            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Count</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Percentage</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Visual</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm">
                      <Clock size={14} />
                      Pending
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{summary.pendingRequests}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {Math.round((summary.pendingRequests / (summary.totalRequests || 1)) * 100)}%
                  </td>
                  <td className="px-6 py-4">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div className="bg-yellow-500 h-2 rounded-full" style={{ 
                        width: `${(summary.pendingRequests / (summary.totalRequests || 1)) * 100}%` 
                      }}></div>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                      <RefreshCw size={14} />
                      Processing
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{summary.processingRequests}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {Math.round((summary.processingRequests / (summary.totalRequests || 1)) * 100)}%
                  </td>
                  <td className="px-6 py-4">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div className="bg-blue-500 h-2 rounded-full" style={{ 
                        width: `${(summary.processingRequests / (summary.totalRequests || 1)) * 100}%` 
                      }}></div>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                      <CheckCircle size={14} />
                      Completed
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{summary.completedRequests}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {Math.round((summary.completedRequests / (summary.totalRequests || 1)) * 100)}%
                  </td>
                  <td className="px-6 py-4">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ 
                        width: `${(summary.completedRequests / (summary.totalRequests || 1)) * 100}%` 
                      }}></div>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 rounded-full text-sm">
                      <XCircle size={14} />
                      Rejected
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{summary.rejectedRequests}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {Math.round((summary.rejectedRequests / (summary.totalRequests || 1)) * 100)}%
                  </td>
                  <td className="px-6 py-4">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div className="bg-red-500 h-2 rounded-full" style={{ 
                        width: `${(summary.rejectedRequests / (summary.totalRequests || 1)) * 100}%` 
                      }}></div>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {reportType === 'staff' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
            <h2 className="font-semibold text-gray-800">Staff Report</h2>
            <button
              onClick={() => exportToCSV('staff')}
              className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
            >
              <Download size={16} />
              Export CSV
            </button>
          </div>
          
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-600 mb-1">Total Staff</p>
                <p className="text-3xl font-bold text-blue-700">{summary.totalStaff}</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <p className="text-sm text-green-600 mb-1">Active</p>
                <p className="text-3xl font-bold text-green-700">{summary.activeStaff}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <p className="text-sm text-gray-600 mb-1">Inactive</p>
                <p className="text-3xl font-bold text-gray-700">{summary.totalStaff - summary.activeStaff}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium text-gray-700 mb-3">Staff by Role</h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Administrators</span>
                    <span className="font-medium">2</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Staff</span>
                    <span className="font-medium">5</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Secretaries</span>
                    <span className="font-medium">2</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Others</span>
                    <span className="font-medium">3</span>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="font-medium text-gray-700 mb-3">Staff by Department</h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Administration</span>
                    <span className="font-medium">3</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Records</span>
                    <span className="font-medium">4</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Finance</span>
                    <span className="font-medium">2</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Operations</span>
                    <span className="font-medium">3</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {reportType === 'financial' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Financial Reports (Coming Soon)</h2>
          <p className="text-gray-500">Financial reporting features are currently under development.</p>
        </div>
      )}
    </div>
  );
};

export default Reports;