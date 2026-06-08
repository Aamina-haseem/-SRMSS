import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function FuelMaintenance() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Administrator';
  const [tab, setTab]           = useState('fuel');
  const [fuelLogs, setFuelLogs] = useState([]);
  const [maintLogs, setMaintLogs] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });

  const [fuelForm, setFuelForm] = useState({ vehicleId: '', litresUsed: '', costPerLitre: '', date: '', loggedBy: user?.fullName || '' });
  const [maintForm, setMaintForm] = useState({ vehicleId: '', type: 'Routine', description: '', cost: '', technicianName: '', date: '', status: 'Completed' });

  const load = async () => {
    try {
      const [f, m, v] = await Promise.all([
        axios.get('/api/logs/fuel'),
        axios.get('/api/logs/maintenance'),
        axios.get('/api/vehicles'),
      ]);
      setFuelLogs(f.data); setMaintLogs(m.data); setVehicles(v.data);
    } catch(e) { console.error(e); }
  };
  useEffect(() => { load(); }, []);

  const flash = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 3000);
  };

  const submitFuel = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/logs/fuel', fuelForm);
      flash('Fuel log added successfully!');
      setShowModal(false);
      setFuelForm({ vehicleId: '', litresUsed: '', costPerLitre: '', date: '', loggedBy: user?.fullName || '' });
      load();
    } catch(err) { flash(err.response?.data?.message || 'Error', 'danger'); }
  };

  const submitMaint = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/logs/maintenance', maintForm);
      flash('Maintenance log added successfully!');
      setShowModal(false);
      setMaintForm({ vehicleId: '', type: 'Routine', description: '', cost: '', technicianName: '', date: '', status: 'Completed' });
      load();
    } catch(err) { flash(err.response?.data?.message || 'Error', 'danger'); }
  };

  const deleteFuel = async (id) => {
    if (!window.confirm('Delete this fuel log?')) return;
    await axios.delete(`/api/logs/fuel/${id}`); load();
  };
  const deleteMaint = async (id) => {
    if (!window.confirm('Delete this maintenance log?')) return;
    await axios.delete(`/api/logs/maintenance/${id}`); load();
  };

  const totalFuelCost = fuelLogs.reduce((s, l) => s + (l.totalCost || 0), 0);
  const totalFuelLitres = fuelLogs.reduce((s, l) => s + (l.litresUsed || 0), 0);
  const totalMaintCost = maintLogs.reduce((s, l) => s + (l.cost || 0), 0);

  return (
    <div>
      <div className="page-header">
        <h2>Fuel & Maintenance Log</h2>
        <p>Track vehicle fuel consumption and maintenance activities</p>
      </div>

      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      {/* Summary stats */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: '1.2rem' }}>
        <div className="stat-card">
          <div className="stat-label">Fuel Entries</div>
          <div className="stat-value">{fuelLogs.length}</div>
          <div className="stat-sub">total logs</div>
        </div>
        <div className="stat-card orange">
          <div className="stat-label">Total Litres Used</div>
          <div className="stat-value">{totalFuelLitres.toFixed(0)}</div>
          <div className="stat-sub">litres</div>
        </div>
        <div className="stat-card red">
          <div className="stat-label">Total Fuel Cost</div>
          <div className="stat-value" style={{ fontSize: '1.4rem' }}>Rs.{totalFuelCost.toLocaleString()}</div>
          <div className="stat-sub">all time</div>
        </div>
        <div className="stat-card purple">
          <div className="stat-label">Maintenance Cost</div>
          <div className="stat-value" style={{ fontSize: '1.4rem' }}>Rs.{totalMaintCost.toLocaleString()}</div>
          <div className="stat-sub">{maintLogs.length} service logs</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        {['fuel', 'maintenance'].map(t => (
          <button key={t} className={`btn ${tab === t ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => { setTab(t); setShowModal(false); }}>
            {t === 'fuel' ? '⛽ Fuel Log' : '🔧 Maintenance Log'}
          </button>
        ))}
      </div>

      {/* FUEL TAB */}
      {tab === 'fuel' && (
        <div className="card">
          <div className="toolbar">
            <div className="card-title" style={{ margin: 0 }}>Fuel Consumption Records ({fuelLogs.length})</div>
            <button className="btn btn-primary" onClick={() => setShowModal('fuel')}>＋ Add Fuel Log</button>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Date</th><th>Vehicle</th><th>Litres Used</th><th>Cost/Litre</th><th>Total Cost</th><th>Logged By</th>{isAdmin && <th>Actions</th>}</tr>
              </thead>
              <tbody>
                {fuelLogs.map(l => (
                  <tr key={l.id}>
                    <td>{l.date}</td>
                    <td><strong>{l.Vehicle?.regPlate}</strong> — {l.Vehicle?.type}</td>
                    <td>{l.litresUsed} L</td>
                    <td>Rs. {l.costPerLitre}</td>
                    <td><strong>Rs. {Number(l.totalCost).toLocaleString()}</strong></td>
                    <td style={{ fontSize: '0.82rem', color: '#718096' }}>{l.loggedBy || '—'}</td>
                    {isAdmin && <td><button className="btn btn-danger btn-sm" onClick={() => deleteFuel(l.id)}>Delete</button></td>}
                  </tr>
                ))}
                {fuelLogs.length === 0 && <tr><td colSpan="7" style={{ textAlign: 'center', color: '#718096', padding: '2rem' }}>No fuel logs yet. Click '+ Add Fuel Log' to add one.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MAINTENANCE TAB */}
      {tab === 'maintenance' && (
        <div className="card">
          <div className="toolbar">
            <div className="card-title" style={{ margin: 0 }}>Maintenance Records ({maintLogs.length})</div>
            <button className="btn btn-primary" onClick={() => setShowModal('maintenance')}>＋ Add Maintenance Log</button>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Date</th><th>Vehicle</th><th>Type</th><th>Description</th><th>Cost</th><th>Technician</th><th>Status</th>{isAdmin && <th>Actions</th>}</tr>
              </thead>
              <tbody>
                {maintLogs.map(l => (
                  <tr key={l.id}>
                    <td>{l.date}</td>
                    <td><strong>{l.Vehicle?.regPlate}</strong></td>
                    <td><span className={`badge ${l.type === 'Routine' ? 'badge-info' : 'badge-warning'}`}>{l.type}</span></td>
                    <td style={{ fontSize: '0.82rem', maxWidth: '250px' }}>{l.description}</td>
                    <td><strong>Rs. {Number(l.cost).toLocaleString()}</strong></td>
                    <td style={{ fontSize: '0.82rem' }}>{l.technicianName || '—'}</td>
                    <td><span className="badge badge-success">{l.status}</span></td>
                    {isAdmin && <td><button className="btn btn-danger btn-sm" onClick={() => deleteMaint(l.id)}>Delete</button></td>}
                  </tr>
                ))}
                {maintLogs.length === 0 && <tr><td colSpan="8" style={{ textAlign: 'center', color: '#718096', padding: '2rem' }}>No maintenance logs yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* FUEL MODAL */}
      {showModal === 'fuel' && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>⛽ Add Fuel Log</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={submitFuel}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Vehicle</label>
                  <select value={fuelForm.vehicleId} onChange={e => setFuelForm(f => ({ ...f, vehicleId: e.target.value }))} required>
                    <option value="">Select vehicle</option>
                    {vehicles.map(v => <option key={v.id} value={v.id}>{v.regPlate} — {v.type}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Date</label><input type="date" value={fuelForm.date} onChange={e => setFuelForm(f => ({ ...f, date: e.target.value }))} required /></div>
                <div className="form-group"><label>Litres Used</label><input type="number" step="0.1" placeholder="45.5" value={fuelForm.litresUsed} onChange={e => setFuelForm(f => ({ ...f, litresUsed: e.target.value }))} required /></div>
                <div className="form-group"><label>Cost Per Litre (Rs.)</label><input type="number" step="0.01" placeholder="320" value={fuelForm.costPerLitre} onChange={e => setFuelForm(f => ({ ...f, costPerLitre: e.target.value }))} required /></div>
                <div className="form-group" style={{ gridColumn: '1/-1' }}><label>Logged By</label><input placeholder="Your name" value={fuelForm.loggedBy} onChange={e => setFuelForm(f => ({ ...f, loggedBy: e.target.value }))} /></div>
              </div>
              {fuelForm.litresUsed && fuelForm.costPerLitre && (
                <div className="alert alert-info" style={{ marginTop: '0.8rem' }}>
                  Total Cost: <strong>Rs. {(parseFloat(fuelForm.litresUsed) * parseFloat(fuelForm.costPerLitre)).toLocaleString()}</strong>
                </div>
              )}
              <div className="form-actions" style={{ marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary">Save Fuel Log</button>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MAINTENANCE MODAL */}
      {showModal === 'maintenance' && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 580 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>🔧 Add Maintenance Log</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={submitMaint}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Vehicle</label>
                  <select value={maintForm.vehicleId} onChange={e => setMaintForm(f => ({ ...f, vehicleId: e.target.value }))} required>
                    <option value="">Select vehicle</option>
                    {vehicles.map(v => <option key={v.id} value={v.id}>{v.regPlate} — {v.type}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Maintenance Type</label>
                  <select value={maintForm.type} onChange={e => setMaintForm(f => ({ ...f, type: e.target.value }))}>
                    <option>Routine</option><option>Corrective</option>
                  </select>
                </div>
                <div className="form-group"><label>Date</label><input type="date" value={maintForm.date} onChange={e => setMaintForm(f => ({ ...f, date: e.target.value }))} required /></div>
                <div className="form-group"><label>Cost (Rs.)</label><input type="number" placeholder="12000" value={maintForm.cost} onChange={e => setMaintForm(f => ({ ...f, cost: e.target.value }))} /></div>
                <div className="form-group" style={{ gridColumn: '1/-1' }}><label>Description</label><textarea rows={3} placeholder="Describe what was done..." value={maintForm.description} onChange={e => setMaintForm(f => ({ ...f, description: e.target.value }))} required style={{ padding: '0.6rem', border: '1.5px solid #CBD5E0', borderRadius: 8, fontSize: '0.9rem', resize: 'vertical' }} /></div>
                <div className="form-group"><label>Technician Name</label><input placeholder="Technician / Garage name" value={maintForm.technicianName} onChange={e => setMaintForm(f => ({ ...f, technicianName: e.target.value }))} /></div>
                <div className="form-group">
                  <label>Status</label>
                  <select value={maintForm.status} onChange={e => setMaintForm(f => ({ ...f, status: e.target.value }))}>
                    <option>Completed</option><option>Pending</option><option>In Progress</option>
                  </select>
                </div>
              </div>
              <div className="form-actions" style={{ marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary">Save Maintenance Log</button>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
