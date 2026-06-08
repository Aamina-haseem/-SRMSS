const router = require('express').Router();
const Route    = require('../models/Route');
const Driver   = require('../models/Driver');
const Vehicle  = require('../models/Vehicle');
const Schedule = require('../models/Schedule');
const auth     = require('../middleware/auth');
const { Op }   = require('sequelize');

router.get('/stats', auth(), async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const [totalRoutes, activeRoutes, totalDrivers, availableDrivers,
           totalVehicles, availableVehicles, tripsToday,
           onTime, delayed, completed] = await Promise.all([
      Route.count(),
      Route.count({ where: { status: 'Active' } }),
      Driver.count(),
      Driver.count({ where: { status: 'Available' } }),
      Vehicle.count(),
      Vehicle.count({ where: { status: 'Available' } }),
      Schedule.count({ where: { tripDate: today } }),
      Schedule.count({ where: { tripDate: today, status: 'On-Time' } }),
      Schedule.count({ where: { tripDate: today, status: 'Delayed' } }),
      Schedule.count({ where: { tripDate: today, status: 'Completed' } }),
    ]);

    // Licence alerts — drivers expiring within 30 days
    const thirtyDays = new Date();
    thirtyDays.setDate(thirtyDays.getDate() + 30);
    const licenceAlerts = await Driver.count({
      where: { licenceExpiry: { [Op.between]: [today, thirtyDays.toISOString().split('T')[0]] } }
    });

    res.json({ totalRoutes, activeRoutes, totalDrivers, availableDrivers,
               totalVehicles, availableVehicles, tripsToday,
               onTime, delayed, completed, licenceAlerts });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/trips-today', auth(), async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const Schedule = require('../models/Schedule');
    const Route    = require('../models/Route');
    const Driver   = require('../models/Driver');
    const Vehicle  = require('../models/Vehicle');
    Schedule.belongsTo(Route,   { foreignKey: 'routeId' });
    Schedule.belongsTo(Driver,  { foreignKey: 'driverId' });
    Schedule.belongsTo(Vehicle, { foreignKey: 'vehicleId' });
    const trips = await Schedule.findAll({
      where: { tripDate: today },
      include: [
        { model: Route,   attributes: ['routeCode', 'startPoint', 'endPoint'] },
        { model: Driver,  attributes: ['fullName'] },
        { model: Vehicle, attributes: ['regPlate'] },
      ],
      order: [['departureTime', 'ASC']],
    });
    res.json(trips);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
