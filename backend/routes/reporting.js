const router  = require('express').Router();
const Route   = require('../models/Route');
const Driver  = require('../models/Driver');
const Vehicle = require('../models/Vehicle');
const Schedule= require('../models/Schedule');
const FuelLog = require('../models/FuelLog');
const MaintenanceLog = require('../models/MaintenanceLog');
const auth    = require('../middleware/auth');
const { Op }  = require('sequelize');

Schedule.belongsTo(Route,   { foreignKey:'routeId'   });
Schedule.belongsTo(Driver,  { foreignKey:'driverId'  });
Schedule.belongsTo(Vehicle, { foreignKey:'vehicleId' });
FuelLog.belongsTo(Vehicle,  { foreignKey:'vehicleId' });

router.get('/summary', auth(), async (req, res) => {
  try {
    const { period, routeId, from, to } = req.query;
    const today = new Date();
    let startDate, endDate;
    if (from && to) { startDate=from; endDate=to; }
    else if (period==='weekly') {
      const d=new Date(today); d.setDate(d.getDate()-7);
      startDate=d.toISOString().split('T')[0]; endDate=today.toISOString().split('T')[0];
    } else {
      const d=new Date(today); d.setDate(d.getDate()-30);
      startDate=d.toISOString().split('T')[0]; endDate=today.toISOString().split('T')[0];
    }

    const schedWhere = { tripDate:{ [Op.between]:[startDate,endDate] } };
    if (routeId) schedWhere.routeId = parseInt(routeId);

    // Basic counts
    const [totalRoutes,activeRoutes,totalDrivers,availDrivers,totalVehicles,availVehicles] = await Promise.all([
      Route.count(), Route.count({where:{status:'Active'}}),
      Driver.count(), Driver.count({where:{status:'Available'}}),
      Vehicle.count(), Vehicle.count({where:{status:'Available'}}),
    ]);
    const alertDate=new Date(); alertDate.setDate(alertDate.getDate()+30);
    const licenceAlerts=await Driver.count({where:{licenceExpiry:{[Op.lte]:alertDate.toISOString().split('T')[0]}}});

    // Trip counts
    const [totalTrips,completedTrips,delayedTrips,onTimeTrips,cancelledTrips]=await Promise.all([
      Schedule.count({where:schedWhere}),
      Schedule.count({where:{...schedWhere,status:'Completed'}}),
      Schedule.count({where:{...schedWhere,status:'Delayed'}}),
      Schedule.count({where:{...schedWhere,status:'On-Time'}}),
      Schedule.count({where:{...schedWhere,status:'Cancelled'}}),
    ]);
    const completionRate=totalTrips>0?((completedTrips/totalTrips)*100).toFixed(1):'0.0';
    const onTimeRate    =totalTrips>0?((onTimeTrips/totalTrips)*100).toFixed(1):'0.0';

    // Route performance - manual grouping for SQLite
    const allScheds=await Schedule.findAll({
      where:schedWhere,
      include:[{model:Route,attributes:['routeCode','startPoint','endPoint','distanceKm']}],
    });
    const routeMap={};
    allScheds.forEach(s=>{
      const rid=s.routeId;
      if(!routeMap[rid]) routeMap[rid]={routeId:rid,Route:s.Route,totalTrips:0,completed:0,delayed:0};
      routeMap[rid].totalTrips++;
      if(s.status==='Completed') routeMap[rid].completed++;
      if(s.status==='Delayed')   routeMap[rid].delayed++;
    });
    const routePerformance=Object.values(routeMap).sort((a,b)=>b.totalTrips-a.totalTrips);

    // Fuel stats - manual grouping
    const fuelLogs=await FuelLog.findAll();
    const totalLitres  =fuelLogs.reduce((s,l)=>s+(parseFloat(l.litresUsed)||0),0);
    const totalFuelCost=fuelLogs.reduce((s,l)=>s+(parseFloat(l.totalCost)||0),0);
    const avgLitresPerTrip=totalTrips>0?(totalLitres/totalTrips).toFixed(1):0;

    const fuelWithVeh=await FuelLog.findAll({include:[{model:Vehicle,attributes:['regPlate','type']}]});
    const vehFuelMap={};
    fuelWithVeh.forEach(l=>{
      const vid=l.vehicleId;
      if(!vehFuelMap[vid]) vehFuelMap[vid]={vehicleId:vid,Vehicle:l.Vehicle,totalLitres:0,totalCost:0,entries:0};
      vehFuelMap[vid].totalLitres+=(parseFloat(l.litresUsed)||0);
      vehFuelMap[vid].totalCost+=(parseFloat(l.totalCost)||0);
      vehFuelMap[vid].entries++;
    });
    const byVehicle=Object.values(vehFuelMap).sort((a,b)=>b.totalLitres-a.totalLitres);

    // Maintenance
    const maintLogs=await MaintenanceLog.findAll();
    const totalMaintCost=maintLogs.reduce((s,l)=>s+(parseFloat(l.cost)||0),0);
    const routineMaint=maintLogs.filter(l=>l.type==='Routine').length;
    const corrMaint   =maintLogs.filter(l=>l.type==='Corrective').length;

    // Recent trips
    const recentTrips=await Schedule.findAll({
      where:schedWhere,
      include:[
        {model:Route,  attributes:['routeCode','startPoint','endPoint','distanceKm']},
        {model:Driver, attributes:['fullName','driverCode']},
        {model:Vehicle,attributes:['regPlate','type']},
      ],
      order:[['tripDate','DESC'],['departureTime','ASC']],
      limit:15,
    });

    const allRoutes=await Route.findAll({attributes:['id','routeCode','startPoint','endPoint']});

    res.json({
      period:period||'monthly',
      dateRange:{from:startDate,to:endDate},
      summary:{totalRoutes,activeRoutes,totalDrivers,availableDrivers:availDrivers,totalVehicles,availableVehicles:availVehicles,licenceAlerts},
      trips:{total:totalTrips,completed:completedTrips,delayed:delayedTrips,onTime:onTimeTrips,cancelled:cancelledTrips,completionRate,onTimeRate},
      fuel:{totalLitres:totalLitres.toFixed(1),totalCost:totalFuelCost.toFixed(2),avgLitresPerTrip,entries:fuelLogs.length,byVehicle},
      maintenance:{totalCost:totalMaintCost.toFixed(2),total:maintLogs.length,routine:routineMaint,corrective:corrMaint},
      routePerformance,
      recentTrips,
      allRoutes,
      generatedAt:new Date().toLocaleString(),
    });
  } catch(err) {
    console.error('Reporting error:',err.message);
    res.status(500).json({message:err.message});
  }
});

module.exports = router;
