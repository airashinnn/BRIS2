const supabase = require('../config/supabase');
const { Parser } = require('json2csv');
const PDFDocument = require('pdfkit');

// Helper function for date formatting
const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-US', {
    month: '2-digit',
    day: '2-digit',
    year: 'numeric'
  });
};

// ==================== RESIDENTS EXPORTS ====================

exports.exportResidentsCSV = async (req, res) => {
  try {
    console.log('Fetching residents...');
    const { data: residents, error } = await supabase
      .from('residents')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase error:', error);
      throw error;
    }

    console.log(`Found ${residents.length} residents`);

    const formattedData = residents.map(r => ({
      'Name': r.name || '',
      'Age': r.age || '',
      'Gender': r.gender || '',
      'Civil Status': r.civil_status || '',
      'Occupation': r.occupation || '',
      'Phone': r.phone || '',
      'Address': r.address || '',
      'Voter': r.is_voter ? 'Yes' : 'No',
      'Senior Citizen': r.is_senior ? 'Yes' : 'No',
      'PWD': r.is_pwd ? 'Yes' : 'No',
      'Date Registered': formatDate(r.created_at)
    }));

    const json2csvParser = new Parser();
    const csv = json2csvParser.parse(formattedData);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=residents_${new Date().toISOString().split('T')[0]}.csv`);
    res.status(200).send(csv);
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.exportResidentsPDF = async (req, res) => {
  try {
    console.log('Fetching residents for PDF...');
    const { data: residents, error } = await supabase
      .from('residents')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase error:', error);
      throw error;
    }

    console.log(`Found ${residents.length} residents for PDF`);

    const doc = new PDFDocument({ margin: 30, size: 'A4' });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=residents_${new Date().toISOString().split('T')[0]}.pdf`);
    
    doc.pipe(res);

    // Header
    doc.fontSize(20).text('Barangay Pantal', { align: 'center' });
    doc.fontSize(16).text('Residents List', { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).text(`Generated on: ${new Date().toLocaleString()}`, { align: 'right' });
    doc.moveDown();

    // Table
    let y = 120;
    residents.forEach((r, index) => {
      if (y > 700) {
        doc.addPage();
        y = 50;
      }

      doc.fontSize(10)
         .text(`${index + 1}. ${r.name || 'N/A'}`, 50, y)
         .text(`Age: ${r.age || 'N/A'}`, 250, y)
         .text(`Status: ${r.civil_status || 'N/A'}`, 350, y)
         .text(`Voter: ${r.is_voter ? 'Yes' : 'No'}`, 450, y);
      
      doc.fontSize(9)
         .text(`Address: ${r.address || 'N/A'}`, 70, y + 15, { width: 500 });
      
      y += 40;
    });

    doc.end();
    console.log('PDF generated successfully');
  } catch (error) {
    console.error('PDF Export error:', error);
    res.status(500).json({ error: error.message });
  }
};

// ==================== HOUSEHOLDS EXPORTS ====================

exports.exportHouseholdsCSV = async (req, res) => {
  try {
    console.log('Fetching households...');
    const { data: households, error } = await supabase
      .from('households')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase error:', error);
      throw error;
    }

    console.log(`Found ${households.length} households`);

    const formattedData = households.map(h => ({
      'Household ID': h.id || '',
      'Head Name': h.name || '',
      'Address': h.address || '',
      'Members': h.members?.length || 0,
      'Status': h.status || 'Active'
    }));

    const json2csvParser = new Parser();
    const csv = json2csvParser.parse(formattedData);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=households_${new Date().toISOString().split('T')[0]}.csv`);
    res.status(200).send(csv);
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.exportHouseholdsPDF = async (req, res) => {
  try {
    console.log('Fetching households for PDF...');
    const { data: households, error } = await supabase
      .from('households')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase error:', error);
      throw error;
    }

    console.log(`Found ${households.length} households for PDF`);

    const doc = new PDFDocument({ margin: 30, size: 'A4' });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=households_${new Date().toISOString().split('T')[0]}.pdf`);
    
    doc.pipe(res);

    // Header
    doc.fontSize(20).text('Barangay Pantal', { align: 'center' });
    doc.fontSize(16).text('Households List', { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).text(`Generated on: ${new Date().toLocaleString()}`, { align: 'right' });
    doc.moveDown();

    // Table
    let y = 120;
    households.forEach((h, index) => {
      if (y > 700) {
        doc.addPage();
        y = 50;
      }

      doc.fontSize(10)
         .text(`${index + 1}. ${h.name || 'N/A'}`, 50, y)
         .text(`Address: ${h.address || 'N/A'}`, 200, y)
         .text(`Members: ${h.members?.length || 0}`, 400, y);
      
      y += 30;
    });

    doc.end();
    console.log('PDF generated successfully');
  } catch (error) {
    console.error('PDF Export error:', error);
    res.status(500).json({ error: error.message });
  }
};

// ==================== REQUESTS EXPORTS ====================

exports.exportRequestsCSV = async (req, res) => {
  try {
    console.log('Fetching requests...');
    const { data: requests, error } = await supabase
      .from('requests')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase error:', error);
      throw error;
    }

    console.log(`Found ${requests.length} requests`);

    const formattedData = requests.map(r => ({
      'Request ID': r.id?.slice(-8) || '',
      'Name': r.name || '',
      'Document Type': r.type || '',
      'Purpose': r.purpose || '',
      'Status': r.status || '',
      'Date Requested': formatDate(r.created_at)
    }));

    const json2csvParser = new Parser();
    const csv = json2csvParser.parse(formattedData);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=requests_${new Date().toISOString().split('T')[0]}.csv`);
    res.status(200).send(csv);
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.exportRequestsPDF = async (req, res) => {
  try {
    console.log('Fetching requests for PDF...');
    const { data: requests, error } = await supabase
      .from('requests')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase error:', error);
      throw error;
    }

    console.log(`Found ${requests.length} requests for PDF`);

    const doc = new PDFDocument({ margin: 30, size: 'A4' });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=requests_${new Date().toISOString().split('T')[0]}.pdf`);
    
    doc.pipe(res);

    // Header
    doc.fontSize(20).text('Barangay Pantal', { align: 'center' });
    doc.fontSize(16).text('Requests List', { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).text(`Generated on: ${new Date().toLocaleString()}`, { align: 'right' });
    doc.moveDown();

    // Table
    let y = 120;
    requests.forEach((r, index) => {
      if (y > 700) {
        doc.addPage();
        y = 50;
      }

      doc.fontSize(10)
         .text(`${index + 1}. ${r.name || 'N/A'}`, 50, y)
         .text(`Type: ${r.type || 'N/A'}`, 200, y)
         .text(`Status: ${r.status || 'N/A'}`, 350, y);
      
      doc.fontSize(9)
         .text(`Purpose: ${r.purpose || 'N/A'}`, 70, y + 15, { width: 500 });
      
      y += 40;
    });

    doc.end();
    console.log('PDF generated successfully');
  } catch (error) {
    console.error('PDF Export error:', error);
    res.status(500).json({ error: error.message });
  }
};

// ==================== BLOTTERS EXPORTS ====================

exports.exportBlottersCSV = async (req, res) => {
  try {
    console.log('Fetching blotters...');
    const { data: blotters, error } = await supabase
      .from('blotters')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase error:', error);
      throw error;
    }

    console.log(`Found ${blotters.length} blotters`);

    const formattedData = blotters.map(b => ({
      'Blotter No.': b.blotter_number || '',
      'Complainant': b.complainant_name || '',
      'Respondent': b.respondent || '',
      'Incident Date': formatDate(b.incident_date),
      'Location': b.incident_location || '',
      'Priority': b.priority?.toUpperCase() || '',
      'Status': b.status || '',
      'Date Filed': formatDate(b.created_at)
    }));

    const json2csvParser = new Parser();
    const csv = json2csvParser.parse(formattedData);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=blotters_${new Date().toISOString().split('T')[0]}.csv`);
    res.status(200).send(csv);
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.exportBlottersPDF = async (req, res) => {
  try {
    console.log('Fetching blotters for PDF...');
    const { data: blotters, error } = await supabase
      .from('blotters')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase error:', error);
      throw error;
    }

    console.log(`Found ${blotters.length} blotters for PDF`);

    const doc = new PDFDocument({ margin: 30, size: 'A4' });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=blotters_${new Date().toISOString().split('T')[0]}.pdf`);
    
    doc.pipe(res);

    // Header
    doc.fontSize(20).text('Barangay Pantal', { align: 'center' });
    doc.fontSize(16).text('Blotters List', { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).text(`Generated on: ${new Date().toLocaleString()}`, { align: 'right' });
    doc.moveDown();

    // Table
    let y = 120;
    blotters.forEach((b, index) => {
      if (y > 700) {
        doc.addPage();
        y = 50;
      }

      doc.fontSize(10)
         .text(`${index + 1}. Blotter #${b.blotter_number || 'N/A'}`, 50, y)
         .text(`Complainant: ${b.complainant_name || 'N/A'}`, 200, y)
         .text(`Status: ${b.status || 'N/A'}`, 400, y);
      
      doc.fontSize(9)
         .text(`Respondent: ${b.respondent || 'N/A'}`, 70, y + 15, { width: 500 });
      
      y += 40;
    });

    doc.end();
    console.log('PDF generated successfully');
  } catch (error) {
    console.error('PDF Export error:', error);
    res.status(500).json({ error: error.message });
  }
};