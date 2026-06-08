const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MaintenanceLog = sequelize.define('MaintenanceLog', {
  id:          { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  vehicleId:   { type: DataTypes.INTEGER, allowNull: false },
  type:        { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  cost:        { type: DataTypes.FLOAT, defaultValue: 0 },
  technicianName: { type: DataTypes.STRING },
  date:        { type: DataTypes.STRING, allowNull: false },
  status:      { type: DataTypes.STRING, defaultValue: 'Completed' },
}, { tableName: 'maintenance_logs', timestamps: true });

module.exports = MaintenanceLog;
