const router = require('express').Router();
const Vehicle = require('../models/Vehicle');
const auth = require('../middleware/auth');

router.get('/', auth(), async (req, res) => {
  try {
    const vehicles = await Vehicle.findAll({ order: [['regPlate', 'ASC']] });
    res.json(vehicles);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/', auth(['Administrator']), async (req, res) => {
  try {
    const vehicle = await Vehicle.create(req.body);
    res.status(201).json(vehicle);
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError')
      return res.status(400).json({ message: 'Registration plate already exists' });
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', auth(['Administrator', 'Supervisor']), async (req, res) => {
  try {
    const vehicle = await Vehicle.findByPk(req.params.id);
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
    await vehicle.update(req.body);
    res.json(vehicle);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.delete('/:id', auth(['Administrator']), async (req, res) => {
  try {
    const vehicle = await Vehicle.findByPk(req.params.id);
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
    await vehicle.destroy();
    res.json({ message: 'Vehicle deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
