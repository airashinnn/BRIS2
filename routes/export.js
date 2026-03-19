const express = require('express');
const router = express.Router();
const exportController = require('../controllers/exportController');

// Resident Exports
router.get('/residents/csv', exportController.exportResidentsCSV);
router.get('/residents/pdf', exportController.exportResidentsPDF);

// Household Exports
router.get('/households/csv', exportController.exportHouseholdsCSV);
router.get('/households/pdf', exportController.exportHouseholdsPDF);

// Request Exports
router.get('/requests/csv', exportController.exportRequestsCSV);
router.get('/requests/pdf', exportController.exportRequestsPDF);

// Blotter Exports
router.get('/blotters/csv', exportController.exportBlottersCSV);
router.get('/blotters/pdf', exportController.exportBlottersPDF);

module.exports = router;