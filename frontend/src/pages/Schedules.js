import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const STATUS_OPTIONS = ['On-Time','Delayed','Completed','Cancelled'];
const statusStyle = {
  'On-Time':   { bg:'#D1FAE5', color:'#065F46' },
  'Delayed':   { bg:'#FEE2E2', color:'#991B1B' },
  'Completed': { bg:'#F1F5F9', color:'#475569' },
  'Cancelled': { bg:'#FEF3C7', color:'#92400E' },
};

export default function Schedules() {
  const { user } = useAuth();
  const canManage = ['Administrator','Supervisor'].includes(user?.role);
  const [schedules, setSchedules] = useState([]);
  const [routes, setRoutes]       = useState([]);
  const [drivers, setDrivers]     = useState([]);
  const [vehicles, setVehicles]   = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [msg, setMsg]             = useState({ text:'', type:'' });
  const [form, setForm]           = useState({ routeId:'', driverId:'', vehicleId:'', departureTime:'', arrivalTime:'', operatingDays:'Daily', tripDate:'' });

  const load = async () => {
    const [s,r,d,v] = await Promise.all([
      axios.get('/api/schedules'), axios.get('/api/routes'),
      axios.get('/api/drivers'),   axios.get('/api/vehicles'),
    ]);
    setSchedules(s.data); setRoutes(r.data); setDrivers(d.data); setVehicles(v.data);
  };
  useEffect(()=>{ load(); },[]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/schedules', form);
      setMsg({ text:'✅ Schedule created successfully!', type:'success' });
      setShowModal(false);
      setForm({ routeId:'', driverId:'', vehicleId:'', departureTime:'', arrivalTime:'', operatingDays:'Daily', tripDate:'' });
      load();
    } catch(err) {
      const errData = err.response?.data;
      const isConflict   = errData?.type === 'conflict';
      const isDuplicate  = errData?.type === 'duplicate';
      setMsg({
        text: errData?.message || 'Error creating schedule',
        type: isDuplicate ? 'danger' : isConflict ? 'warning' : 'danger'
      });
    }
    setTimeout(()=>setMsg({text:'',type:''}),6000);
  };

  const updateStatus = async (id, status) => {
    await axios.put(`/api/schedules/${id}/status`, { status }); load();
  };

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:'1.8rem'}}>
        <div className="page-header" style={{marginBottom:0}}>
          <h2>Schedule Management</h2>
          <p>Create and manage trip schedules — automatic conflict and duplicate detection</p>
        </div>
        {canManage && <button className="btn btn-navy" onClick={()=>setShowModal(true)}>＋ New Schedule</button>}
      </div>

      {msg.text && (
        <div className={`alert alert-${msg.type}`} style={{display:'flex',alignItems:'flex-start',gap:10}}>
          <span style={{fontSize:'1.2rem'}}>{msg.type==='warning'?'⚠️':msg.type==='success'?'✅':'❌'}</span>
          <div>
            <strong>{msg.type==='warning'?'Schedule Conflict Detected':msg.type==='danger'&&msg.text.includes('Duplicate')?'Duplicate Record Detected':msg.type==='success'?'Success':'Error'}</strong>
            <div style={{fontSize:'0.88rem',marginTop:4}}>{msg.text}</div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <span className="card-title">All Schedules ({schedules.length})</span>
          <div style={{fontSize:'0.78rem',color:'#94A3B8'}}>
            ⚡ Conflict & duplicate detection active on create and update
          </div>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>#</th><th>Date</th><th>Route</th><th>Driver</th><th>Bus</th><th>Departs</th><th>Arrives</th><th>Days</th><th>Status</th>{canManage&&<th>Update</th>}</tr>
            </thead>
            <tbody>
              {schedules.map(s => {
                const st = statusStyle[s.status] || {bg:'#F1F5F9',color:'#475569'};
                return (
                  <tr key={s.id}>
                    <td><strong>#{s.id}</strong></td>
                    <td style={{fontSize:'0.82rem'}}>{s.tripDate}</td>
                    <td>
                      <span style={{background:'#1A2B5F',color:'white',padding:'2px 8px',borderRadius:6,fontSize:'0.75rem',fontWeight:700}}>{s.Route?.routeCode}</span>
                      <div style={{fontSize:'0.75rem',color:'#94A3B8',marginTop:2}}>{s.Route?.startPoint}→{s.Route?.endPoint}</div>
                    </td>
                    <td style={{fontSize:'0.85rem'}}>{s.Driver?.fullName}</td>
                    <td><code style={{background:'#F1F5F9',padding:'2px 6px',borderRadius:6,fontSize:'0.8rem'}}>{s.Vehicle?.regPlate}</code></td>
                    <td style={{fontWeight:600}}>{s.departureTime}</td>
                    <td>{s.arrivalTime}</td>
                    <td style={{fontSize:'0.8rem'}}>{s.operatingDays}</td>
                    <td><span style={{background:st.bg,color:st.color,padding:'4px 12px',borderRadius:20,fontSize:'0.75rem',fontWeight:700,whiteSpace:'nowrap'}}>{s.status}</span></td>
                    {canManage&&(
                      <td>
                        <select value={s.status} onChange={e=>updateStatus(s.id,e.target.value)}
                          style={{padding:'4px 8px',borderRadius:6,border:'1.5px solid #E2E8F0',fontSize:'0.8rem',fontFamily:'inherit',cursor:'pointer',background:'#F8FAFC'}}>
                          {STATUS_OPTIONS.map(st=><option key={st}>{st}</option>)}
                        </select>
                      </td>
                    )}
                  </tr>
                );
              })}
              {schedules.length===0&&<tr><td colSpan="10" style={{textAlign:'center',color:'#94A3B8',padding:'2rem'}}>No schedules yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={()=>setShowModal(false)}>
          <div className="modal" style={{maxWidth:580}} onClick={e=>e.stopPropagation()}>
            <div className="modal-header">
              <h3>Create New Schedule</h3>
              <button className="modal-close" onClick={()=>setShowModal(false)}>×</button>
            </div>
            <div style={{background:'#EFF6FF',borderRadius:8,padding:'0.7rem',fontSize:'0.82rem',color:'#1E40AF',marginBottom:'1rem'}}>
              ⚡ The system will automatically check for <strong>time conflicts</strong> and <strong>duplicate records</strong> before saving.
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group"><label>Route</label>
                  <select value={form.routeId} onChange={e=>setForm(f=>({...f,routeId:e.target.value}))} required>
                    <option value="">Select route</option>
                    {routes.filter(r=>r.status==='Active').map(r=><option key={r.id} value={r.id}>{r.routeCode} — {r.startPoint} → {r.endPoint}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Trip Date</label><input type="date" value={form.tripDate} onChange={e=>setForm(f=>({...f,tripDate:e.target.value}))} required /></div>
                <div className="form-group"><label>Driver</label>
                  <select value={form.driverId} onChange={e=>setForm(f=>({...f,driverId:e.target.value}))} required>
                    <option value="">Select driver</option>
                    {drivers.map(d=><option key={d.id} value={d.id}>{d.fullName} ({d.driverCode})</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Vehicle</label>
                  <select value={form.vehicleId} onChange={e=>setForm(f=>({...f,vehicleId:e.target.value}))} required>
                    <option value="">Select vehicle</option>
                    {vehicles.map(v=><option key={v.id} value={v.id}>{v.regPlate} — {v.type} ({v.capacity} seats)</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Departure Time</label><input type="time" value={form.departureTime} onChange={e=>setForm(f=>({...f,departureTime:e.target.value}))} required /></div>
                <div className="form-group"><label>Arrival Time</label><input type="time" value={form.arrivalTime} onChange={e=>setForm(f=>({...f,arrivalTime:e.target.value}))} required /></div>
                <div className="form-group"><label>Operating Days</label>
                  <select value={form.operatingDays} onChange={e=>setForm(f=>({...f,operatingDays:e.target.value}))}>
                    <option>Daily</option><option>Weekdays</option><option>Weekends</option>
                  </select>
                </div>
              </div>
              <div className="form-actions" style={{marginTop:'1rem',justifyContent:'flex-end'}}>
                <button type="button" className="btn btn-outline" onClick={()=>setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-navy">Create Schedule</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
