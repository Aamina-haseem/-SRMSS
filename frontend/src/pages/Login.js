import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm]       = useState({ username:'', password:'' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login }   = useAuth();
  const navigate    = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try { await login(form.username, form.password); navigate('/dashboard'); }
    catch(err) { setError(err.response?.data?.message || 'Invalid username or password.'); }
    finally { setLoading(false); }
  };

  const quickFill = (role) => {
    const creds = { Administrator:['admin','admin123'], Supervisor:['shehan','shehan123'], 'Operational Staff':['imalshi','imal123'] };
    const [u,p] = creds[role]||['',''];
    setForm({ username:u, password:p });
  };

  return (
    <div style={{ display:'flex', height:'100vh', fontFamily:"'Poppins', sans-serif" }}>

      {/* LEFT — Hero */}
      <div style={{ flex:1, position:'relative', overflow:'hidden', display:'flex', flexDirection:'column', justifyContent:'flex-end', padding:'3rem' }}>
        <div style={{ position:'absolute', inset:0, background:'url(https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=1400&q=80&fit=crop) center/cover' }} />
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(135deg, rgba(61,26,10,0.93) 0%, rgba(123,13,30,0.80) 100%)' }} />
        {/* Gold accent line */}
        <div style={{ position:'absolute', top:0, left:0, right:0, height:4, background:'linear-gradient(90deg, #D4A017, #F0B429, #D4A017)' }} />
        <div style={{ position:'relative', zIndex:1 }}>
          {/* Logo */}
          <div style={{ display:'flex', alignItems:'center', gap:12, position:'absolute', top:'-40vh', left:0 }}>
            <div style={{ width:46, height:46, borderRadius:12, background:'rgba(212,160,23,0.2)', border:'1.5px solid rgba(212,160,23,0.4)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.4rem' }}>🚌</div>
            <span style={{ color:'white', fontWeight:800, fontSize:'1.4rem', letterSpacing:'0.03em' }}>SR<span style={{ color:'#F0B429' }}>MSS</span></span>
          </div>
          {/* Stats box */}
          <div style={{ background:'rgba(212,160,23,0.1)', backdropFilter:'blur(12px)', border:'1px solid rgba(212,160,23,0.25)', borderRadius:16, padding:'1.5rem', marginBottom:'1.5rem', maxWidth:360 }}>
            <div style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.5)', fontWeight:600, letterSpacing:'0.08em', textTransform:'uppercase', marginBottom:8 }}>Live System Status</div>
            <div style={{ display:'flex', gap:'2rem' }}>
              {[['48','Active Routes'],['127','Trips Today'],['94%','On-Time Rate']].map(([v,l])=>(
                <div key={l}>
                  <div style={{ fontSize:'1.6rem', fontWeight:800, color:'#F0B429' }}>{v}</div>
                  <div style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.5)' }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
          <h1 style={{ fontSize:'2.6rem', fontWeight:800, color:'white', lineHeight:1.15, marginBottom:'0.8rem' }}>
            Manage Smarter.<br/>Move Better.
          </h1>
          <p style={{ color:'rgba(255,255,255,0.6)', fontSize:'1rem', lineHeight:1.6, maxWidth:380 }}>
            Sri Lanka's Smart Depot Management System — centralising routes, schedules, drivers and fleet operations.
          </p>
        </div>
      </div>

      {/* RIGHT — Form */}
      <div style={{ width:480, background:'white', display:'flex', flexDirection:'column', justifyContent:'center', padding:'3rem 3.5rem', overflowY:'auto' }}>
        {/* Top gold bar */}
        <div style={{ height:4, background:'linear-gradient(90deg, #7B0D1E, #D4A017)', borderRadius:4, marginBottom:'2rem' }} />

        <div style={{ marginBottom:'2rem' }}>
          <h2 style={{ fontSize:'2rem', fontWeight:800, color:'#3D1A0A', marginBottom:6 }}>Welcome Back</h2>
          <p style={{ color:'#9A8878', fontSize:'0.9rem' }}>Sign in to continue to SRMSS</p>
        </div>

        {error && (
          <div style={{ background:'#FEE2E2', color:'#991B1B', borderLeft:'4px solid #EF4444', padding:'0.75rem 1rem', borderRadius:8, marginBottom:'1.2rem', fontSize:'0.88rem', fontWeight:500 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom:'1rem' }}>
            <label style={{ display:'block', fontSize:'0.8rem', fontWeight:600, color:'#5C4A3A', marginBottom:6 }}>Username</label>
            <div style={{ position:'relative' }}>
              <span style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', color:'#9A8878', fontSize:'1rem' }}>👤</span>
              <input type="text" placeholder="Enter your username" value={form.username}
                onChange={e=>setForm(f=>({...f,username:e.target.value}))} required
                style={{ width:'100%', padding:'0.75rem 0.9rem 0.75rem 2.6rem', border:'1.5px solid #E8DDD4', borderRadius:10, fontSize:'0.9rem', fontFamily:'Poppins,sans-serif', outline:'none', color:'#2C1810', transition:'border-color 0.2s' }}
                onFocus={e=>e.target.style.borderColor='#D4A017'} onBlur={e=>e.target.style.borderColor='#E8DDD4'} />
            </div>
          </div>

          <div style={{ marginBottom:'0.6rem' }}>
            <label style={{ display:'block', fontSize:'0.8rem', fontWeight:600, color:'#5C4A3A', marginBottom:6 }}>Password</label>
            <div style={{ position:'relative' }}>
              <span style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', color:'#9A8878', fontSize:'1rem' }}>🔒</span>
              <input type={showPass?'text':'password'} placeholder="Enter your password" value={form.password}
                onChange={e=>setForm(f=>({...f,password:e.target.value}))} required
                style={{ width:'100%', padding:'0.75rem 2.6rem 0.75rem 2.6rem', border:'1.5px solid #E8DDD4', borderRadius:10, fontSize:'0.9rem', fontFamily:'Poppins,sans-serif', outline:'none', color:'#2C1810', transition:'border-color 0.2s' }}
                onFocus={e=>e.target.style.borderColor='#D4A017'} onBlur={e=>e.target.style.borderColor='#E8DDD4'} />
              <button type="button" onClick={()=>setShowPass(!showPass)}
                style={{ position:'absolute', right:14, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#9A8878', fontSize:'0.9rem' }}>
                {showPass?'🙈':'👁'}
              </button>
            </div>
          </div>

          <div style={{ textAlign:'right', marginBottom:'1.5rem' }}>
            <span style={{ fontSize:'0.82rem', color:'#D4A017', fontWeight:600, cursor:'pointer' }}>Forgot Password?</span>
          </div>

          <button type="submit" disabled={loading}
            style={{ width:'100%', padding:'0.85rem', background:'linear-gradient(135deg, #3D1A0A, #7B0D1E)', color:'white', border:'none', borderRadius:10, fontSize:'0.95rem', fontWeight:700, cursor:loading?'not-allowed':'pointer', fontFamily:'Poppins,sans-serif', transition:'all 0.2s', boxShadow:'0 4px 16px rgba(123,13,30,0.35)', opacity:loading?0.8:1 }}>
            {loading?'Signing in...':'Sign In →'}
          </button>
        </form>

        <div style={{ marginTop:'2rem' }}>
          <div style={{ fontSize:'0.78rem', fontWeight:600, color:'#9A8878', letterSpacing:'0.05em', textTransform:'uppercase', marginBottom:'0.8rem' }}>Quick Access Roles</div>
          <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap' }}>
            {[['Administrator','#7B0D1E','#FEE2E2'],['Supervisor','#3D1A0A','#F5F0EB'],['Operational Staff','#D4A017','#FEF3C7']].map(([role,color,bg])=>(
              <button key={role} type="button" onClick={()=>quickFill(role)}
                style={{ padding:'5px 14px', borderRadius:20, border:`1.5px solid ${color}33`, background:bg, color:color, fontSize:'0.78rem', fontWeight:700, cursor:'pointer', fontFamily:'Poppins,sans-serif', transition:'all 0.15s' }}>
                {role}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginTop:'1.5rem', padding:'1rem', background:'#FAFAF8', borderRadius:10, fontSize:'0.8rem', color:'#5C4A3A', border:'1px solid #E8DDD4' }}>
          <div style={{ fontWeight:700, color:'#3D1A0A', marginBottom:6 }}>Demo Credentials</div>
          {[['admin','admin123','Admin'],['shehan','shehan123','Supervisor'],['imalshi','imal123','Staff']].map(([u,p,r])=>(
            <div key={u} style={{ display:'flex', justifyContent:'space-between', padding:'3px 0', borderBottom:'1px solid #E8DDD4' }}>
              <span style={{ fontFamily:'monospace' }}>{u} / {p}</span>
              <span style={{ fontWeight:600, color:'#D4A017' }}>{r}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
