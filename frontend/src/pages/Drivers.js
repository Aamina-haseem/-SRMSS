import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const avatarColors = ['blue','green','amber','purple','red','teal'];
function getInitials(name) { return name ? name.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) : '??'; }
function getColor(name)    { return avatarColors[(name?.charCodeAt(0)||0) % avatarColors.length]; }

function ExpiryBadge({ expiry }) {
  const today = new Date();
  const exp   = new Date(expiry);
  const days  = Math.ceil((exp - today) / (1000*60*60*24));
  if (days < 0)  return <span className="expiry-expired">Expired!</span>;
  if (days <= 30) return <span className="expiry-urgent">Expires in {days} days</span>;
  if (days <= 90) return <span className="expiry-soon">Valid · {days} days</span>;
  return <span className="expiry-ok">Valid · {days} days</span>;
}

export default function Drivers() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Administrator';
  const [drivers, setDrivers] = useState([]);
  const [search, setSearch]   = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData]   = useState(null);
  const [msg, setMsg] = useState({ text:'', type:'' });
  const [form, setForm] = useState({ driverCode:'', fullName:'', licenceNumber:'', licenceExpiry:'', phone:'', status:'Available' });

  const load = async () => {
    const res = await axios.get(`/api/drivers${search ? `?search=${search}` : ''}`);
    setDrivers(res.data);
  };
  useEffect(() => { load(); }, [search]);

  const flash = (text, type='success') => { setMsg({text,type}); setTimeout(()=>setMsg({text:'',type:''}),3000); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editData) { await axios.put(`/api/drivers/${editData.id}`, form); flash('Driver updated!'); }
      else          { await axios.post('/api/drivers', form); flash('Driver registered!'); }
      setShowModal(false); setEditData(null);
      setForm({ driverCode:'', fullName:'', licenceNumber:'', licenceExpiry:'', phone:'', status:'Available' });
      load();
    } catch(err) { flash(err.response?.data?.message || 'Error', 'danger'); }
  };

  const openEdit = (d) => {
    setEditData(d);
    setForm({ driverCode: d.driverCode, fullName: d.fullName, licenceNumber: d.licenceNumber, licenceExpiry: d.licenceExpiry, phone: d.phone||'', status: d.status });
    setShowModal(true);
  };

  const deleteDriver = async (id) => {
    if (!window.confirm('Delete this driver?')) return;
    await axios.delete(`/api/drivers/${id}`); load();
  };

  const statusStyle = { 'Available':{ bg:'#D1FAE5',color:'#065F46' }, 'On Route':{ bg:'#DBEAFE',color:'#1E40AF' }, 'Off Duty':{ bg:'#F1F5F9',color:'#475569' } };

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'1.8rem' }}>
        <div className="page-header" style={{ marginBottom:0 }}>
          <h2>Driver Management</h2>
          <p>Register and manage all depot drivers</p>
        </div>
        {isAdmin && (
          <button className="btn btn-navy" onClick={() => { setEditData(null); setForm({ driverCode:'', fullName:'', licenceNumber:'', licenceExpiry:'', phone:'', status:'Available' }); setShowModal(true); }}>
            👤 Register New Driver
          </button>
        )}
      </div>

      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      {/* Search */}
      <div className="card" style={{ padding:'0.8rem 1.2rem', marginBottom:'1rem' }}>
        <div style={{ display:'flex', gap:'1rem', alignItems:'center' }}>
          <div className="search-wrap" style={{ flex:1 }}>
            <span className="search-icon">🔍</span>
            <input style={{ width:'100%', padding:'0.6rem 0.9rem 0.6rem 2.4rem', border:'1.5px solid #E2E8F0', borderRadius:8, fontSize:'0.88rem', fontFamily:'inherit', outline:'none' }}
              placeholder="Search by name or licence number..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select style={{ padding:'0.6rem 1rem', border:'1.5px solid #E2E8F0', borderRadius:8, fontSize:'0.85rem', fontFamily:'inherit' }}>
            <option>All Drivers</option><option>Available</option><option>On Route</option><option>Off Duty</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Driver</th><th>Contact</th><th>Licence Number</th>
                <th>Licence Type</th><th>Expiry Status</th><th>Status</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {drivers.length === 0 && <tr><td colSpan="7" style={{ textAlign:'center', color:'#94A3B8', padding:'2.5rem' }}>No drivers found.</td></tr>}
              {drivers.map(d => {
                const st = statusStyle[d.status] || { bg:'#F1F5F9', color:'#475569' };
                return (
                  <tr key={d.id}>
                    <td>
                      <div className="driver-row">
                        <div className={`d-avatar ${getColor(d.fullName)}`}>{getInitials(d.fullName)}</div>
                        <div>
                          <div className="d-name">{d.fullName}</div>
                          <div className="d-sub">{d.driverCode}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize:'0.85rem' }}>📞 {d.phone || '—'}</td>
                    <td><code style={{ background:'#F1F5F9', padding:'2px 8px', borderRadius:6, fontSize:'0.82rem' }}>{d.licenceNumber}</code></td>
                    <td><span style={{ background:'#EFF6FF', color:'#1E40AF', padding:'3px 10px', borderRadius:6, fontSize:'0.78rem', fontWeight:600 }}>Heavy Vehicle</span></td>
                    <td><ExpiryBadge expiry={d.licenceExpiry} /></td>
                    <td><span style={{ background: st.bg, color: st.color, padding:'4px 12px', borderRadius:20, fontSize:'0.78rem', fontWeight:700 }}>{d.status}</span></td>
                    {isAdmin && (
                      <td>
                        <div style={{ display:'flex', gap:6 }}>
                          <button className="btn btn-outline btn-sm" onClick={() => openEdit(d)}>✏️</button>
                          <button className="btn btn-sm" style={{ background:'#FEE2E2', color:'#991B1B', border:'none' }} onClick={() => deleteDriver(d.id)}>🗑️</button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editData ? 'Edit Driver' : 'Register New Driver'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group"><label>Driver Code</label><input placeholder="D-106" value={form.driverCode} onChange={e=>setForm(f=>({...f,driverCode:e.target.value}))} required disabled={!!editData} /></div>
                <div className="form-group"><label>Full Name</label><input placeholder="Full Name" value={form.fullName} onChange={e=>setForm(f=>({...f,fullName:e.target.value}))} required /></div>
                <div className="form-group"><label>Licence Number</label><input placeholder="LIC-2024-001" value={form.licenceNumber} onChange={e=>setForm(f=>({...f,licenceNumber:e.target.value}))} required /></div>
                <div className="form-group"><label>Licence Expiry</label><input type="date" value={form.licenceExpiry} onChange={e=>setForm(f=>({...f,licenceExpiry:e.target.value}))} required /></div>
                <div className="form-group"><label>Phone</label><input placeholder="+94 77 XXX XXXX" value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))} /></div>
                <div className="form-group"><label>Status</label>
                  <select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
                    <option>Available</option><option>On Route</option><option>Off Duty</option>
                  </select>
                </div>
              </div>
              <div className="form-actions" style={{ marginTop:'1.5rem', justifyContent:'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-navy">{editData ? 'Save Changes' : 'Register Driver'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
