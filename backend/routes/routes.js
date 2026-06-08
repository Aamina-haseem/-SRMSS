const router = require('express').Router();
const Route = require('../models/Route');
const auth = require('../middleware/auth');

// GET all routes
router.get('/', auth(), async (req, res) => {
  try {
    const routes = await Route.findAll({ order: [['createdAt', 'DESC']] });
    res.json(routes);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET single route
router.get('/:id', auth(), async (req, res) => {
  try {
    const route = await Route.findByPk(req.params.id);
    if (!route) return res.status(404).json({ message: 'Route not found' });
    res.json(route);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST create route (Admin only)
router.post('/', auth(['Administrator']), async (req, res) => {
  try {
    const { routeCode, startPoint, endPoint, stops, distanceKm } = req.body;
    if (!routeCode || !startPoint || !endPoint || !distanceKm)
      return res.status(400).json({ message: 'All fields are required' });
    const route = await Route.create({ routeCode, startPoint, endPoint, stops, distanceKm });
    res.status(201).json(route);
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError')
      return res.status(400).json({ message: 'Route code already exists' });
    res.status(500).json({ message: err.message });
  }
});

// PUT update route (Admin only)
router.put('/:id', auth(['Administrator']), async (req, res) => {
  try {
    const route = await Route.findByPk(req.params.id);
    if (!route) return res.status(404).json({ message: 'Route not found' });
    await route.update(req.body);
    res.json(route);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE route (Admin only)
router.delete('/:id', auth(['Administrator']), async (req, res) => {
  try {
    const route = await Route.findByPk(req.params.id);
    if (!route) return res.status(404).json({ message: 'Route not found' });
    await route.destroy();
    res.json({ message: 'Route deleted successfully' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
