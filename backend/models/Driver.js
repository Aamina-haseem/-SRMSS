const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Driver = sequelize.define('Driver', {
  id:            { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  driverCode:    { type: DataTypes.STRING, allowNull: false, unique: true },
  fullName:      { type: DataTypes.STRING, allowNull: false },
  licenceNumber: { type: DataTypes.STRING, allowNull: false },
  licenceExpiry: { type: DataTypes.STRING, allowNull: false },
  phone:         { type: DataTypes.STRING },
  status:        { type: DataTypes.STRING, defaultValue: 'Available' },
  workingHours:  { type: DataTypes.FLOAT, defaultValue: 0 },
}, { tableName: 'drivers', timestamps: true });

module.exports = Driver;
