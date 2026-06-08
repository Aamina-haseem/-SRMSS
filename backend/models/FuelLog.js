const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const FuelLog = sequelize.define('FuelLog', {
  id:          { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  vehicleId:   { type: DataTypes.INTEGER, allowNull: false },
  litresUsed:  { type: DataTypes.FLOAT, allowNull: false },
  costPerLitre:{ type: DataTypes.FLOAT, allowNull: false },
  totalCost:   { type: DataTypes.FLOAT },
  date:        { type: DataTypes.STRING, allowNull: false },
  loggedBy:    { type: DataTypes.STRING },
}, { tableName: 'fuel_logs', timestamps: true });

module.exports = FuelLog;
