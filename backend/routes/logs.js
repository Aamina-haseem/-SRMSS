const router = require('express').Router();
const FuelLog = require('../models/FuelLog');
const MaintenanceLog = require('../models/MaintenanceLog');
const Vehicle = require('../models/Vehicle');
const auth = require('../middleware/auth');

// ── FUEL LOGS ─────────────────────────────────────────────────

// GET all fuel logs
router.get('/fuel', auth(), async (req, res) => {
  try {
    FuelLog.belongsTo(Vehicle, { foreignKey: 'vehicleId' });
    const logs = await FuelLog.findAll({
      include: [{ model: Vehicle, attributes: ['regPlate', 'type'] }],
      order: [['date', 'DESC']],
    });
    res.json(logs);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST create fuel log
router.post('/fuel', auth(), async (req, res) => {
  try {
    const { vehicleId, litresUsed, costPerLitre, date, loggedBy } = req.body;
    if (!vehicleId || !litresUsed || !costPerLitre || !date)
      return res.status(400).json({ message: 'All fields are required' });
    const totalCost = parseFloat(litresUsed) * parseFloat(costPerLitre);
    const log = await FuelLog.create({ vehicleId, litresUsed, costPerLitre, totalCost, date, loggedBy });
    res.status(201).json(log);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE fuel log (admin only)
router.delete('/fuel/:id', auth(['Administrator']), async (req, res) => {
  try {
    const log = await FuelLog.findByPk(req.params.id);
    if (!log) return res.status(404).json({ message: 'Log not found' });
    await log.destroy();
    res.json({ message: 'Fuel log deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ── MAINTENANCE LOGS ──────────────────────────────────────────

// GET all maintenance logs
router.get('/maintenance', auth(), async (req, res) => {
  try {
    MaintenanceLog.belongsTo(Vehicle, { foreignKey: 'vehicleId' });
    const logs = await MaintenanceLog.findAll({
      include: [{ model: Vehicle, attributes: ['regPlate', 'type'] }],
      order: [['date', 'DESC']],
    });
    res.json(logs);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST create maintenance log
router.post('/maintenance', auth(), async (req, res) => {
  try {
    const { vehicleId, type, description, cost, technicianName, date, status } = req.body;
    if (!vehicleId || !type || !description || !date)
      return res.status(400).json({ message: 'All fields are required' });
    const log = await MaintenanceLog.create({ vehicleId, type, description, cost: cost || 0, technicianName, date, status: status || 'Completed' });
    res.status(201).json(log);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE maintenance log (admin only)
router.delete('/maintenance/:id', auth(['Administrator']), async (req, res) => {
  try {
    const log = await MaintenanceLog.findByPk(req.params.id);
    if (!log) return res.status(404).json({ message: 'Log not found' });
    await log.destroy();
    res.json({ message: 'Maintenance log deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ── FUEL SUMMARY (for reporting) ──────────────────────────────
router.get('/fuel-summary', auth(), async (req, res) => {
  try {
    const logs = await FuelLog.findAll();
    const totalLitres = logs.reduce((s, l) => s + l.litresUsed, 0);
    const totalCost   = logs.reduce((s, l) => s + (l.totalCost || 0), 0);
    res.json({ totalLitres: totalLitres.toFixed(1), totalCost: totalCost.toFixed(2), totalEntries: logs.length });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
