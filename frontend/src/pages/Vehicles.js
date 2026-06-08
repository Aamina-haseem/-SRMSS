import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function Vehicles() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Administrator';
  const [vehicles, setVehicles] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [msg, setMsg] = useState({ text:'', type:'' });
  const [form, setForm] = useState({ regPlate:'', type:'AC Bus', capacity:'', fuelType:'Diesel', mileage:'', nextService:'' });

  const load = async () => { const r = await axios.get('/api/vehicles'); setVehicles(r.data); };
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/vehicles', form);
      setMsg({ text:'Vehicle registered!', type:'success' });
      setShowModal(false);
      setForm({ regPlate:'', type:'AC Bus', capacity:'', fuelType:'Diesel', mileage:'', nextService:'' });
      load();
    } catch(err) { setMsg({ text: err.response?.data?.message||'Error', type:'danger' }); }
    setTimeout(() => setMsg({ text:'', type:'' }), 3000);
  };

  const deleteVehicle = async (id) => {
    if (!window.confirm('Delete this vehicle?')) return;
    await axios.delete(`/api/vehicles/${id}`); load();
  };

  const statusBadge = s => {
    const map = { 'Available':'badge-success','On Route':'badge-info','Maintenance':'badge-warning' };
    return <span className={`badge ${map[s]||'badge-gray'}`}>{s}</span>;
  };

  return (
    <div>
      <div className="page-header"><h2>Vehicle Management</h2><p>Register and manage the depot fleet</p></div>
      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}
      <div className="card">
        <div className="toolbar">
          <div className="card-title" style={{margin:0}}>Fleet ({vehicles.length} vehicles)</div>
          {isAdmin && <button className="btn btn-primary" onClick={()=>setShowModal(true)}>＋ Register Vehicle</button>}
        </div>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Reg. Plate</th><th>Type</th><th>Capacity</th><th>Fuel</th><th>Mileage</th><th>Next Service</th><th>Status</th>{isAdmin&&<th>Actions</th>}</tr></thead>
            <tbody>
              {vehicles.map(v => (
                <tr key={v.id}>
                  <td><strong>{v.regPlate}</strong></td>
                  <td>{v.type}</td>
                  <td>{v.capacity} seats</td>
                  <td>{v.fuelType}</td>
                  <td>{Number(v.mileage).toLocaleString()} km</td>
                  <td style={{fontSize:'0.82rem'}}>{v.nextService||'—'}</td>
                  <td>{statusBadge(v.status)}</td>
                  {isAdmin && <td><button className="btn btn-danger btn-sm" onClick={()=>deleteVehicle(v.id)}>Delete</button></td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={()=>setShowModal(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-header"><h3>Register Vehicle</h3><button className="modal-close" onClick={()=>setShowModal(false)}>×</button></div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group"><label>Reg. Plate</label><input placeholder="NB-XXXX" value={form.regPlate} onChange={e=>setForm(f=>({...f,regPlate:e.target.value}))} required /></div>
                <div className="form-group"><label>Type</label>
                  <select value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))}>
                    <option>AC Bus</option><option>Mini Bus</option><option>Standard</option>
                  </select>
                </div>
                <div className="form-group"><label>Capacity (seats)</label><input type="number" value={form.capacity} onChange={e=>setForm(f=>({...f,capacity:e.target.value}))} required /></div>
                <div className="form-group"><label>Fuel Type</label>
                  <select value={form.fuelType} onChange={e=>setForm(f=>({...f,fuelType:e.target.value}))}>
                    <option>Diesel</option><option>Petrol</option><option>Electric</option>
                  </select>
                </div>
                <div className="form-group"><label>Mileage (km)</label><input type="number" value={form.mileage} onChange={e=>setForm(f=>({...f,mileage:e.target.value}))} /></div>
                <div className="form-group"><label>Next Service Date</label><input type="date" value={form.nextService} onChange={e=>setForm(f=>({...f,nextService:e.target.value}))} /></div>
              </div>
              <div className="form-actions" style={{marginTop:'1rem'}}>
                <button type="submit" className="btn btn-primary">Register Vehicle</button>
                <button type="button" className="btn btn-outline" onClick={()=>setShowModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
