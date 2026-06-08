const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Schedule = sequelize.define('Schedule', {
  id:            { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  routeId:       { type: DataTypes.INTEGER, allowNull: false },
  driverId:      { type: DataTypes.INTEGER, allowNull: false },
  vehicleId:     { type: DataTypes.INTEGER, allowNull: false },
  departureTime: { type: DataTypes.STRING, allowNull: false },
  arrivalTime:   { type: DataTypes.STRING, allowNull: false },
  operatingDays: { type: DataTypes.STRING, defaultValue: 'Daily' },
  status:        { type: DataTypes.STRING, defaultValue: 'On-Time' },
  tripDate:      { type: DataTypes.STRING, allowNull: false },
}, { tableName: 'schedules', timestamps: true });

module.exports = Schedule;
