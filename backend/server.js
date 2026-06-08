require('dotenv').config();
const express   = require('express');
const cors      = require('cors');
const bcrypt    = require('bcryptjs');
const sequelize = require('./config/database');

const User           = require('./models/User');
const Route          = require('./models/Route');
const Driver         = require('./models/Driver');
const Vehicle        = require('./models/Vehicle');
const Schedule       = require('./models/Schedule');
const FuelLog        = require('./models/FuelLog');
const MaintenanceLog = require('./models/MaintenanceLog');

const app = express();
app.use(cors());
app.use(express.json());

// ── API Routes ────────────────────────────────────────────────
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/routes',    require('./routes/routes'));
app.use('/api/drivers',   require('./routes/drivers'));
app.use('/api/vehicles',  require('./routes/vehicles'));
app.use('/api/schedules', require('./routes/schedules'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/logs',      require('./routes/logs'));
app.use('/api/reporting', require('./routes/reporting'));

app.get('/', (req, res) => res.json({ message: 'SRMSS API running ✓' }));

// ── Seed Data ─────────────────────────────────────────────────
async function seedDatabase() {
  const adminExists = await User.findOne({ where: { username: 'admin' } });
  if (!adminExists) {
    await User.bulkCreate([
      { username: 'admin',     password: await bcrypt.hash('admin123',  10), fullName: 'System Administrator', role: 'Administrator' },
      { username: 'shehan',    password: await bcrypt.hash('shehan123', 10), fullName: 'Shehan Perera',        role: 'Supervisor' },
      { username: 'nilanjana', password: await bcrypt.hash('nil123',    10), fullName: 'Nilanjana Silva',      role: 'Supervisor' },
      { username: 'imalshi',   password: await bcrypt.hash('imal123',   10), fullName: 'Imalshi Fernando',     role: 'Operational Staff' },
      { username: 'staff',     password: await bcrypt.hash('staff123',  10), fullName: 'Depot Staff',          role: 'Operational Staff' },
    ]);
    console.log('✓ Users seeded');
  }

  const routeExists = await Route.findOne();
  if (!routeExists) {
    await Route.bulkCreate([
      { routeCode: 'RT-001', startPoint: 'Colombo Fort', endPoint: 'Kandy',   stops: 'Kadawatha,Nittambuwa,Kegalle', distanceKm: 116, status: 'Active' },
      { routeCode: 'RT-002', startPoint: 'Galle',        endPoint: 'Matara',  stops: 'Hikkaduwa,Ambalangoda',       distanceKm: 42,  status: 'Active' },
      { routeCode: 'RT-003', startPoint: 'Negombo',      endPoint: 'Colombo', stops: 'Ja-Ela,Wattala',              distanceKm: 37,  status: 'Active' },
      { routeCode: 'RT-004', startPoint: 'Colombo',      endPoint: 'Galle',   stops: 'Moratuwa,Panadura,Kalutara', distanceKm: 126, status: 'Inactive' },
    ]);
    console.log('✓ Routes seeded');
  }

  const driverExists = await Driver.findOne();
  if (!driverExists) {
    await Driver.bulkCreate([
      { driverCode: 'D-101', fullName: 'Kamal Perera',   licenceNumber: 'LIC-2021-001', licenceExpiry: '2026-08-15', phone: '0771234567', status: 'Available' },
      { driverCode: 'D-102', fullName: 'Sunil Fernando', licenceNumber: 'LIC-2019-042', licenceExpiry: '2025-06-10', phone: '0779876543', status: 'Available' },
      { driverCode: 'D-103', fullName: 'Nimal Bandara',  licenceNumber: 'LIC-2022-018', licenceExpiry: '2027-01-20', phone: '0712345678', status: 'Available' },
      { driverCode: 'D-104', fullName: 'Rohan Silva',    licenceNumber: 'LIC-2020-033', licenceExpiry: '2026-11-05', phone: '0751234567', status: 'Available' },
      { driverCode: 'D-105', fullName: 'Amal Jayasena',  licenceNumber: 'LIC-2023-007', licenceExpiry: '2028-06-30', phone: '0761234567', status: 'Off Duty'  },
    ]);
    console.log('✓ Drivers seeded');
  }

  const vehicleExists = await Vehicle.findOne();
  if (!vehicleExists) {
    await Vehicle.bulkCreate([
      { regPlate: 'NB-1234', type: 'AC Bus',   capacity: 52, fuelType: 'Diesel', mileage: 124500, status: 'Available',   nextService: '2025-08-01' },
      { regPlate: 'NB-5678', type: 'Mini Bus', capacity: 28, fuelType: 'Diesel', mileage: 87300,  status: 'Available',   nextService: '2025-07-15' },
      { regPlate: 'NB-9012', type: 'AC Bus',   capacity: 52, fuelType: 'Diesel', mileage: 201000, status: 'Maintenance', nextService: '2025-06-20' },
      { regPlate: 'NB-3456', type: 'Standard', capacity: 40, fuelType: 'Diesel', mileage: 155200, status: 'Available',   nextService: '2025-09-10' },
      { regPlate: 'NB-7890', type: 'Mini Bus', capacity: 28, fuelType: 'Petrol', mileage: 63400,  status: 'Available',   nextService: '2025-10-01' },
    ]);
    console.log('✓ Vehicles seeded');
  }

  const schedExists = await Schedule.findOne();
  if (!schedExists) {
    const today = new Date().toISOString().split('T')[0];
    await Schedule.bulkCreate([
      { routeId: 1, driverId: 1, vehicleId: 1, departureTime: '06:00:00', arrivalTime: '09:30:00', operatingDays: 'Daily',    tripDate: today, status: 'Completed' },
      { routeId: 2, driverId: 2, vehicleId: 2, departureTime: '07:30:00', arrivalTime: '08:45:00', operatingDays: 'Daily',    tripDate: today, status: 'On-Time'   },
      { routeId: 3, driverId: 3, vehicleId: 4, departureTime: '08:00:00', arrivalTime: '09:00:00', operatingDays: 'Weekdays', tripDate: today, status: 'Delayed'   },
      { routeId: 1, driverId: 4, vehicleId: 5, departureTime: '10:00:00', arrivalTime: '13:30:00', operatingDays: 'Daily',    tripDate: today, status: 'On-Time'   },
    ]);
    console.log('✓ Schedules seeded');
  }

  const fuelExists = await FuelLog.findOne();
  if (!fuelExists) {
    const today = new Date().toISOString().split('T')[0];
    await FuelLog.bulkCreate([
      { vehicleId: 1, litresUsed: 45.5, costPerLitre: 320, totalCost: 14560, date: today,       loggedBy: 'Depot Staff' },
      { vehicleId: 2, litresUsed: 28.0, costPerLitre: 320, totalCost: 8960,  date: today,       loggedBy: 'Depot Staff' },
      { vehicleId: 4, litresUsed: 38.2, costPerLitre: 315, totalCost: 12033, date: today,       loggedBy: 'Depot Staff' },
      { vehicleId: 1, litresUsed: 50.0, costPerLitre: 318, totalCost: 15900, date: '2025-05-23', loggedBy: 'Depot Staff' },
      { vehicleId: 5, litresUsed: 22.5, costPerLitre: 322, totalCost: 7245,  date: '2025-05-22', loggedBy: 'Depot Staff' },
    ]);
    console.log('✓ Fuel logs seeded');
  }

  const maintExists = await MaintenanceLog.findOne();
  if (!maintExists) {
    await MaintenanceLog.bulkCreate([
      { vehicleId: 3, type: 'Corrective', description: 'Engine oil leak repaired. Replaced gasket and oil filter.', cost: 28500, technicianName: 'Samantha Auto Works', date: '2025-05-20', status: 'Completed' },
      { vehicleId: 1, type: 'Routine',    description: 'Scheduled 6-month service. Oil change, tyre rotation, brake check.', cost: 12000, technicianName: 'City Motors', date: '2025-05-15', status: 'Completed' },
      { vehicleId: 2, type: 'Routine',    description: 'Air filter replacement and AC service.', cost: 8500, technicianName: 'City Motors', date: '2025-05-10', status: 'Completed' },
      { vehicleId: 4, type: 'Corrective', description: 'Rear brake pads replaced. Front brake fluid topped up.', cost: 15000, technicianName: 'Samantha Auto Works', date: '2025-05-05', status: 'Completed' },
    ]);
    console.log('✓ Maintenance logs seeded');
  }
}

// ── Start ─────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
sequelize.sync({ force: false })
  .then(async () => {
    await seedDatabase();
    app.listen(PORT, () => console.log(`\n🚌 SRMSS API running on http://localhost:${PORT}\n`));
  })
  .catch(err => console.error('DB connection failed:', err));
