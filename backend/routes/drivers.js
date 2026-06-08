const router = require('express').Router();
const Driver = require('../models/Driver');
const auth = require('../middleware/auth');
const { Op } = require('sequelize');

router.get('/', auth(), async (req, res) => {
  try {
    const { search, status } = req.query;
    const where = {};
    if (status) where.status = status;
    if (search) where.fullName = { [Op.like]: `%${search}%` };
    const drivers = await Driver.findAll({ where, order: [['fullName', 'ASC']] });
    // Flag expiring licences (within 30 days)
    const today = new Date();
    const flagged = drivers.map(d => {
      const exp = new Date(d.licenceExpiry);
      const daysLeft = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
      return { ...d.toJSON(), licenceAlert: daysLeft <= 30 && daysLeft >= 0, daysLeft };
    });
    res.json(flagged);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/:id', auth(), async (req, res) => {
  try {
    const driver = await Driver.findByPk(req.params.id);
    if (!driver) return res.status(404).json({ message: 'Driver not found' });
    res.json(driver);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/', auth(['Administrator']), async (req, res) => {
  try {
    const driver = await Driver.create(req.body);
    res.status(201).json(driver);
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError')
      return res.status(400).json({ message: 'Driver code already exists' });
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', auth(['Administrator', 'Supervisor']), async (req, res) => {
  try {
    const driver = await Driver.findByPk(req.params.id);
    if (!driver) return res.status(404).json({ message: 'Driver not found' });
    await driver.update(req.body);
    res.json(driver);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.delete('/:id', auth(['Administrator']), async (req, res) => {
  try {
    const driver = await Driver.findByPk(req.params.id);
    if (!driver) return res.status(404).json({ message: 'Driver not found' });
    await driver.destroy();
    res.json({ message: 'Driver deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
