const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Vehicle = sequelize.define('Vehicle', {
  id:          { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  regPlate:    { type: DataTypes.STRING, allowNull: false, unique: true },
  type:        { type: DataTypes.STRING, allowNull: false },
  capacity:    { type: DataTypes.INTEGER, allowNull: false },
  fuelType:    { type: DataTypes.STRING, defaultValue: 'Diesel' },
  mileage:     { type: DataTypes.FLOAT, defaultValue: 0 },
  status:      { type: DataTypes.STRING, defaultValue: 'Available' },
  nextService: { type: DataTypes.STRING },
}, { tableName: 'vehicles', timestamps: true });

module.exports = Vehicle;
