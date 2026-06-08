import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const avatarColors = ['blue','green','amber','purple','red','teal'];
function getInitials(name) { return name ? name.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) : '??'; }
function getColor(name)    { return avatarColors[(name?.charCodeAt(0)||0) % avatarColors.length]; }

const STATUS_OPTIONS = ['On-Time','Delayed','Completed','Cancelled'];
const statusStyle = {
  'On-Time':   { background:'#D1FAE5', color:'#065F46' },
  'Delayed':   { background:'#FEE2E2', color:'#991B1B' },
  'Completed': { background:'#F1F5F9', color:'#475569' },
  'Cancelled': { background:'#FEF3C7', color:'#92400E' },
};

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats]   = useState(null);
  const [trips, setTrips]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg]       = useState('');
  const [updating, setUpdating] = useState(null);

  const load = async () => {
    try {
      const [s, t] = await Promise.all([axios.get('/api/dashboard/stats'), axios.get('/api/dashboard/trips-today')]);
      setStats(s.data); setTrips(t.data);
    } catch(e) { console.error(e); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    setUpdating(id);
    try {
      await axios.put(`/api/schedules/${id}/status`, { status });
      setMsg(`✅ Trip #${id} status updated to "${status}"`);
      load(); setTimeout(()=>setMsg(''), 3000);
    } catch(e) { setMsg('❌ Failed to update status'); }
    finally { setUpdating(null); }
  };

  if (loading) return <div style={{padding:'3rem',color:'#94A3B8'}}>Loading dashboard...</div>;

  const statCards = [
    { label:'Total Routes',      value:stats?.totalRoutes,       sub:`${stats?.activeRoutes} active`,    cls:'',       icon:'🗺️' },
    { label:'Trips Today',       value:stats?.tripsToday,        sub:`${stats?.completed} completed`,    cls:'green',  icon:'🚌' },
    { label:'On-Time',           value:stats?.onTime,            sub:'trips on schedule',                cls:'green',  icon:'✅' },
    { label:'Delayed',           value:stats?.delayed,           sub:'needs attention',                  cls:'red',    icon:'⚠️' },
    { label:'Available Buses',   value:stats?.availableVehicles, sub:`of ${stats?.totalVehicles} total`, cls:'purple', icon:'🚍' },
    { label:'Available Drivers', value:stats?.availableDrivers,  sub:`of ${stats?.totalDrivers} total`,  cls:'teal',   icon:'👤' },
    { label:'Licence Alerts',    value:stats?.licenceAlerts,     sub:'expiring in 30 days',              cls:stats?.licenceAlerts>0?'orange':'', icon:'🪪' },
  ];

  const canUpdate = ['Administrator','Supervisor'].includes(user?.role);
  const hour = new Date().getHours();
  const greeting = hour<12?'Good Morning':hour<17?'Good Afternoon':'Good Evening';

  return (
    <div>
      <div className="hero-banner" style={{marginBottom:'1.8rem'}}>
        <div className="hero-content">
          <h2>{greeting}, {user?.fullName?.split(' ')[0]} 👋</h2>
          <p>{new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})} — Depot Operations Overview</p>
        </div>
      </div>

      {msg && <div className={`alert ${msg.startsWith('✅')?'alert-success':'alert-danger'}`}>{msg}</div>}

      <div className="stats-grid">
        {statCards.map(c => (
          <div key={c.label} className={`stat-card ${c.cls}`}>
            <div className="stat-icon">{c.icon}</div>
            <div className="stat-value">{c.value??'—'}</div>
            <div className="stat-label">{c.label}</div>
            <div className="stat-sub">{c.sub}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">🚌 Live Trips — Today</span>
          <span style={{fontSize:'0.78rem',color:'#94A3B8'}}>Updated: {new Date().toLocaleTimeString()}</span>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Route No.</th><th>Origin → Destination</th><th>Driver</th>
                <th>Bus ID</th><th>Departure</th><th>Arrival</th>
                <th>Trip Status</th>
                {canUpdate && <th>Update Status</th>}
              </tr>
            </thead>
            <tbody>
              {trips.length===0 && <tr><td colSpan="8" style={{textAlign:'center',color:'#94A3B8',padding:'2rem'}}>No trips scheduled for today.</td></tr>}
              {trips.map(t => {
                const st = statusStyle[t.status] || {};
                return (
                  <tr key={t.id}>
                    <td><span style={{background:'#1A2B5F',color:'white',padding:'3px 10px',borderRadius:6,fontSize:'0.78rem',fontWeight:700}}>{t.Route?.routeCode||`#${t.id}`}</span></td>
                    <td style={{fontWeight:600,fontSize:'0.85rem'}}>{t.Route?.startPoint} → {t.Route?.endPoint}</td>
                    <td>
                      <div style={{display:'flex',alignItems:'center',gap:8}}>
                        <div className={`d-avatar ${getColor(t.Driver?.fullName||'')}`} style={{width:30,height:30,fontSize:'0.7rem'}}>{getInitials(t.Driver?.fullName||'')}</div>
                        <span style={{fontSize:'0.85rem'}}>{t.Driver?.fullName}</span>
                      </div>
                    </td>
                    <td><code style={{background:'#F1F5F9',padding:'2px 8px',borderRadius:6,fontSize:'0.8rem'}}>{t.Vehicle?.regPlate}</code></td>
                    <td style={{fontWeight:600}}>{t.departureTime}</td>
                    <td>{t.arrivalTime}</td>
                    <td>
                      <span style={{...st, padding:'4px 12px', borderRadius:20, fontSize:'0.78rem', fontWeight:700, whiteSpace:'nowrap'}}>
                        {t.status}
                      </span>
                    </td>
                    {canUpdate && (
                      <td>
                        <select
                          value={t.status}
                          disabled={updating===t.id}
                          onChange={e => updateStatus(t.id, e.target.value)}
                          style={{
                            padding:'6px 12px', borderRadius:8, border:'1.5px solid #E2E8F0',
                            fontSize:'0.82rem', fontFamily:'inherit', cursor:'pointer',
                            background:'#F8FAFC', color:'#1E293B', fontWeight:600,
                            outline:'none', minWidth:130
                          }}>
                          {STATUS_OPTIONS.map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                        {updating===t.id && <span style={{fontSize:'0.75rem',color:'#94A3B8',marginLeft:6}}>Saving...</span>}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
