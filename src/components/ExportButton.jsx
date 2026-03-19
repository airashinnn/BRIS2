import React, { useState } from 'react';
import { Download } from 'lucide-react';

const ExportButton = ({ endpoint, filename = 'export', formats = ['pdf'] }) => {
  const [isOpen, setIsOpen] = useState(false);
  const API_URL = 'http://localhost:3001/api/export';

  const handleExport = async (format) => {
    try {
      const response = await fetch(`${API_URL}/${endpoint}/${format}`);
      
      if (!response.ok) {
        throw new Error('Export failed');
      }
      
      const blob = await response.blob();
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${filename}_${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      alert('✅ PDF downloaded successfully!');
      setIsOpen(false);
    } catch (error) {
      console.error('Export failed:', error);
      alert('❌ Export failed. Please try again.');
    }
  };

  // If only one format, show single button without dropdown
  if (formats.length === 1) {
    return (
      <button
        onClick={() => handleExport(formats[0])}
        className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
      >
        <Download size={18} />
        <span>Export PDF</span>
      </button>
    );
  }

  // Multiple formats - show dropdown
  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
      >
        <Download size={18} />
        <span>Export</span>
      </button>
      
      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
          {formats.includes('pdf') && (
            <button
              onClick={() => handleExport('pdf')}
              className="w-full text-left px-4 py-3 text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition"
            >
              Export as PDF
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ExportButton;