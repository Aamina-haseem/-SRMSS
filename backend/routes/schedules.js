const router  = require('express').Router();
const Schedule = require('../models/Schedule');
const Route    = require('../models/Route');
const Driver   = require('../models/Driver');
const Vehicle  = require('../models/Vehicle');
const auth     = require('../middleware/auth');
const { Op }   = require('sequelize');

// ── Conflict + Duplicate detection ───────────────────────────
async function detectConflict(driverId, vehicleId, tripDate, departureTime, arrivalTime, excludeId=null) {
  const where = {
    tripDate,
    status: { [Op.notIn]: ['Cancelled','Completed'] },
    [Op.or]: [{ driverId }, { vehicleId }],
    [Op.and]: [
      { departureTime: { [Op.lt]: arrivalTime } },
      { arrivalTime:   { [Op.gt]: departureTime } },
    ],
  };
  if (excludeId) where.id = { [Op.ne]: excludeId };
  return Schedule.findOne({ where });
}

async function detectDuplicate(routeId, driverId, vehicleId, tripDate, departureTime, excludeId=null) {
  const where = { routeId, driverId, vehicleId, tripDate, departureTime };
  if (excludeId) where.id = { [Op.ne]: excludeId };
  return Schedule.findOne({ where });
}

// GET all schedules
router.get('/', auth(), async (req, res) => {
  try {
    Schedule.belongsTo(Route,   { foreignKey:'routeId'   });
    Schedule.belongsTo(Driver,  { foreignKey:'driverId'  });
    Schedule.belongsTo(Vehicle, { foreignKey:'vehicleId' });
    const schedules = await Schedule.findAll({
      include: [
        { model:Route,   attributes:['routeCode','startPoint','endPoint'] },
        { model:Driver,  attributes:['fullName','driverCode'] },
        { model:Vehicle, attributes:['regPlate','type'] },
      ],
      order: [['tripDate','DESC'],['departureTime','ASC']],
    });
    res.json(schedules);
  } catch(err) { res.status(500).json({ message:err.message }); }
});

// POST create schedule — checks conflicts AND duplicates
router.post('/', auth(['Administrator','Supervisor']), async (req, res) => {
  try {
    const { routeId, driverId, vehicleId, departureTime, arrivalTime, operatingDays, tripDate } = req.body;
    if (!routeId||!driverId||!vehicleId||!departureTime||!arrivalTime||!tripDate)
      return res.status(400).json({ message:'All fields are required' });

    // 1. Check duplicate first
    const duplicate = await detectDuplicate(routeId, driverId, vehicleId, tripDate, departureTime);
    if (duplicate)
      return res.status(409).json({ message:`Duplicate record detected: This exact schedule already exists (Route, Driver, Vehicle, Date and Departure Time are identical). Please check existing schedules before adding.`, type:'duplicate' });

    // 2. Check time conflict
    const conflict = await detectConflict(driverId, vehicleId, tripDate, departureTime, arrivalTime);
    if (conflict)
      return res.status(409).json({ message:`Schedule conflict detected: The driver or vehicle is already assigned to another trip at this time on ${tripDate}. Please choose a different time, driver, or vehicle.`, type:'conflict' });

    const schedule = await Schedule.create({ routeId, driverId, vehicleId, departureTime, arrivalTime, operatingDays, tripDate });
    res.status(201).json(schedule);
  } catch(err) { res.status(500).json({ message:err.message }); }
});

// PUT update trip status
router.put('/:id/status', auth(['Administrator','Supervisor']), async (req, res) => {
  try {
    const schedule = await Schedule.findByPk(req.params.id);
    if (!schedule) return res.status(404).json({ message:'Schedule not found' });
    const valid = ['On-Time','Delayed','Completed','Cancelled'];
    if (!valid.includes(req.body.status))
      return res.status(400).json({ message:'Invalid status' });
    await schedule.update({ status: req.body.status });
    res.json(schedule);
  } catch(err) { res.status(500).json({ message:err.message }); }
});

// PUT update full schedule — also checks conflicts and duplicates
router.put('/:id', auth(['Administrator','Supervisor']), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const schedule = await Schedule.findByPk(id);
    if (!schedule) return res.status(404).json({ message:'Schedule not found' });

    const { routeId, driverId, vehicleId, departureTime, arrivalTime, tripDate, operatingDays } = req.body;

    // Check duplicate (excluding self)
    const duplicate = await detectDuplicate(routeId, driverId, vehicleId, tripDate, departureTime, id);
    if (duplicate)
      return res.status(409).json({ message:`Duplicate record: This schedule already exists. Cannot save identical record.`, type:'duplicate' });

    // Check conflict (excluding self)
    const conflict = await detectConflict(driverId, vehicleId, tripDate, departureTime, arrivalTime, id);
    if (conflict)
      return res.status(409).json({ message:`Schedule conflict: The driver or vehicle is already assigned at this time. Please adjust the time, driver, or vehicle.`, type:'conflict' });

    await schedule.update(req.body);
    res.json(schedule);
  } catch(err) { res.status(500).json({ message:err.message }); }
});

// DELETE schedule
router.delete('/:id', auth(['Administrator']), async (req, res) => {
  try {
    const schedule = await Schedule.findByPk(req.params.id);
    if (!schedule) return res.status(404).json({ message:'Schedule not found' });
    await schedule.destroy();
    res.json({ message:'Schedule deleted' });
  } catch(err) { res.status(500).json({ message:err.message }); }
});

Schedule.belongsTo(Route,   { foreignKey:'routeId'   });
Schedule.belongsTo(Driver,  { foreignKey:'driverId'  });
Schedule.belongsTo(Vehicle, { foreignKey:'vehicleId' });

module.exports = router;
