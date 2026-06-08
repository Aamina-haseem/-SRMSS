import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function Routes() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Administrator';
  const [routes, setRoutes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [form, setForm] = useState({ routeCode:'', startPoint:'', endPoint:'', stops:'', distanceKm:'', status:'Active' });

  const load = async () => {
    const res = await axios.get('/api/routes');
    setRoutes(res.data);
  };
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/routes', form);
      setMsg({ text: 'Route created successfully!', type: 'success' });
      setShowModal(false);
      setForm({ routeCode:'', startPoint:'', endPoint:'', stops:'', distanceKm:'', status:'Active' });
      load();
    } catch(err) { setMsg({ text: err.response?.data?.message || 'Error creating route', type: 'danger' }); }
    setTimeout(() => setMsg({ text:'', type:'' }), 3000);
  };

  const deleteRoute = async (id) => {
    if (!window.confirm('Delete this route?')) return;
    try { await axios.delete(`/api/routes/${id}`); load(); }
    catch(err) { alert(err.response?.data?.message || 'Cannot delete route'); }
  };

  const toggleStatus = async (r) => {
    await axios.put(`/api/routes/${r.id}`, { ...r, status: r.status === 'Active' ? 'Inactive' : 'Active' });
    load();
  };

  return (
    <div>
      <div className="page-header">
        <h2>Route Management</h2>
        <p>Create, view and manage all depot routes</p>
      </div>
      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}
      <div className="card">
        <div className="toolbar">
          <div className="card-title" style={{ margin:0 }}>All Routes ({routes.length})</div>
          {isAdmin && <button className="btn btn-primary" onClick={() => setShowModal(true)}>＋ New Route</button>}
        </div>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Code</th><th>Start</th><th>End</th><th>Stops</th><th>Distance</th><th>Status</th>{isAdmin && <th>Actions</th>}</tr></thead>
            <tbody>
              {routes.map(r => (
                <tr key={r.id}>
                  <td><strong>{r.routeCode}</strong></td>
                  <td>{r.startPoint}</td>
                  <td>{r.endPoint}</td>
                  <td style={{ fontSize:'0.82rem', color:'#718096' }}>{r.stops || '—'}</td>
                  <td>{r.distanceKm} km</td>
                  <td><span className={`badge ${r.status === 'Active' ? 'badge-success' : 'badge-gray'}`}>{r.status}</span></td>
                  {isAdmin && (
                    <td style={{ display:'flex', gap:6 }}>
                      <button className="btn btn-outline btn-sm" onClick={() => toggleStatus(r)}>Toggle</button>
                      <button className="btn btn-danger btn-sm" onClick={() => deleteRoute(r.id)}>Delete</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Create New Route</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group"><label>Route Code</label><input placeholder="RT-005" value={form.routeCode} onChange={e=>setForm(f=>({...f,routeCode:e.target.value}))} required /></div>
                <div className="form-group"><label>Distance (km)</label><input type="number" step="0.1" value={form.distanceKm} onChange={e=>setForm(f=>({...f,distanceKm:e.target.value}))} required /></div>
                <div className="form-group"><label>Start Point</label><input placeholder="Colombo Fort" value={form.startPoint} onChange={e=>setForm(f=>({...f,startPoint:e.target.value}))} required /></div>
                <div className="form-group"><label>End Point</label><input placeholder="Kandy" value={form.endPoint} onChange={e=>setForm(f=>({...f,endPoint:e.target.value}))} required /></div>
                <div className="form-group" style={{ gridColumn:'1/-1' }}><label>Intermediate Stops (comma separated)</label><input placeholder="Kadawatha, Nittambuwa, Kegalle" value={form.stops} onChange={e=>setForm(f=>({...f,stops:e.target.value}))} /></div>
              </div>
              <div className="form-actions" style={{ marginTop:'1rem' }}>
                <button type="submit" className="btn btn-primary">Create Route</button>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
