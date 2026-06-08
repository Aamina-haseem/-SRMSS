const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Route = sequelize.define('Route', {
  id:         { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  routeCode:  { type: DataTypes.STRING, allowNull: false, unique: true },
  startPoint: { type: DataTypes.STRING, allowNull: false },
  endPoint:   { type: DataTypes.STRING, allowNull: false },
  stops:      { type: DataTypes.TEXT },
  distanceKm: { type: DataTypes.FLOAT, allowNull: false },
  status:     { type: DataTypes.STRING, defaultValue: 'Active' },
}, { tableName: 'routes', timestamps: true });

module.exports = Route;
