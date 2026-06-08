import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';

export default function RouteMap() {
  const mapRef      = useRef(null);
  const leafletMap  = useRef(null);
  const markersRef  = useRef([]);
  const polylineRef = useRef(null);

  const [routes, setRoutes]       = useState([]);
  const [selected, setSelected]   = useState(null);
  const [planning, setPlanning]   = useState(false);
  const [clickedPts, setClickedPts] = useState([]);
  const [msg, setMsg]             = useState({ text:'', type:'' });
  const [loading, setLoading]     = useState(false);
  const [newRoute, setNewRoute]   = useState({ routeCode:'', startPoint:'', endPoint:'', distanceKm:'', stops:'' });

  const loadRoutes = async () => { const res = await axios.get('/api/routes'); setRoutes(res.data); };
  useEffect(() => { loadRoutes(); }, []);

  const haversine = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2-lat1)*Math.PI/180;
    const dLon = (lon2-lon1)*Math.PI/180;
    const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
    return R*2*Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  };

  const calcDistance = (pts) => {
    if (pts.length < 2) return '';
    let total = 0;
    for (let i = 0; i < pts.length-1; i++) {
      total += haversine(parseFloat(pts[i].lat), parseFloat(pts[i].lng), parseFloat(pts[i+1].lat), parseFloat(pts[i+1].lng));
    }
    return total.toFixed(1);
  };

  const reverseGeocode = async (lat, lng) => {
    try {
      const res  = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`);
      const data = await res.json();
      const addr = data.address || {};
      return addr.city || addr.town || addr.village || addr.suburb || addr.county || data.display_name?.split(',')[0] || `${lat.toFixed(3)},${lng.toFixed(3)}`;
    } catch { return `${lat.toFixed(3)},${lng.toFixed(3)}`; }
  };

  useEffect(() => {
    if (!mapRef.current || leafletMap.current) return;
    const L = window.L; if (!L) return;
    const map = L.map(mapRef.current, { center:[7.8731,80.7718], zoom:8 });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution:'© OpenStreetMap', maxZoom:19 }).addTo(map);
    leafletMap.current = map;
    map.on('click', async (e) => {
      const lat = e.latlng.lat, lng = e.latlng.lng;
      const name = await reverseGeocode(lat, lng);
      setClickedPts(prev => [...prev, { lat:lat.toFixed(5), lng:lng.toFixed(5), name }]);
    });
    return () => { map.remove(); leafletMap.current = null; };
  }, []);

  useEffect(() => {
    if (!planning) return;
    setNewRoute(prev => {
      const u = { ...prev };
      if (clickedPts.length >= 1) u.startPoint  = clickedPts[0].name;
      if (clickedPts.length >= 2) { u.endPoint = clickedPts[clickedPts.length-1].name; u.distanceKm = calcDistance(clickedPts); }
      if (clickedPts.length > 2)  u.stops = clickedPts.slice(1,-1).map(p=>p.name).join(', ');
      return u;
    });
  }, [clickedPts, planning]);

  useEffect(() => {
    const L = window.L; const map = leafletMap.current;
    if (!L || !map || !planning) return;
    markersRef.current.forEach(m=>map.removeLayer(m)); markersRef.current=[];
    if (polylineRef.current) { map.removeLayer(polylineRef.current); polylineRef.current=null; }
    const latlngs = clickedPts.map(p=>[parseFloat(p.lat),parseFloat(p.lng)]);
    clickedPts.forEach((p,i) => {
      const isStart=i===0, isEnd=i===clickedPts.length-1&&clickedPts.length>1;
      const color=isStart?'#16A34A':isEnd?'#DC2626':'#1A2B5F';
      const emoji=isStart?'🟢':isEnd?'🔴':'🔵';
      const icon=L.divIcon({html:`<div style="background:${color};color:white;padding:4px 10px;border-radius:20px;font-size:12px;font-weight:bold;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.4)">${emoji} ${p.name}</div>`,className:'',iconAnchor:[0,10]});
      markersRef.current.push(L.marker([parseFloat(p.lat),parseFloat(p.lng)],{icon}).bindPopup(`<strong>${p.name}</strong>`).addTo(map));
    });
    if (latlngs.length>1) { polylineRef.current=L.polyline(latlngs,{color:'#2563EB',weight:5,opacity:0.9,dashArray:'8 4'}).addTo(map); map.fitBounds(polylineRef.current.getBounds(),{padding:[40,40]}); }
  }, [clickedPts, planning]);

  const showRoute = (route) => {
    setSelected(route); setPlanning(false); setClickedPts([]);
    const L=window.L; const map=leafletMap.current;
    if (!L||!map) return;
    markersRef.current.forEach(m=>map.removeLayer(m)); markersRef.current=[];
    if (polylineRef.current){map.removeLayer(polylineRef.current);polylineRef.current=null;}
    const allPts=[route.startPoint,...(route.stops?route.stops.split(',').map(s=>s.trim()):[]),route.endPoint];
    const geocodeAll=async()=>{
      setLoading(true);
      const coords=[];
      for (const place of allPts) {
        try{const r=await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(place+', Sri Lanka')}&format=json&limit=1`);const d=await r.json();if(d[0])coords.push({lat:parseFloat(d[0].lat),lng:parseFloat(d[0].lon),name:place});}catch{}
        await new Promise(r=>setTimeout(r,300));
      }
      setLoading(false);
      if (coords.length<2) return;
      coords.forEach((c,i)=>{
        const color=i===0?'#16A34A':i===coords.length-1?'#DC2626':'#1A2B5F';
        const emoji=i===0?'🟢':i===coords.length-1?'🔴':'🔵';
        const icon=L.divIcon({html:`<div style="background:${color};color:white;padding:4px 10px;border-radius:20px;font-size:12px;font-weight:bold;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.4)">${emoji} ${c.name}</div>`,className:'',iconAnchor:[0,10]});
        markersRef.current.push(L.marker([c.lat,c.lng],{icon}).bindPopup(`<strong>${c.name}</strong>`).addTo(map));
      });
      polylineRef.current=L.polyline(coords.map(c=>[c.lat,c.lng]),{color:'#2563EB',weight:5,opacity:0.9}).addTo(map);
      map.fitBounds(polylineRef.current.getBounds(),{padding:[60,60]});
    };
    geocodeAll();
  };

  const clearPlanning=()=>{
    setPlanning(false);setClickedPts([]);
    setNewRoute({routeCode:'',startPoint:'',endPoint:'',distanceKm:'',stops:''});
    markersRef.current.forEach(m=>leafletMap.current?.removeLayer(m));markersRef.current=[];
    if(polylineRef.current){leafletMap.current?.removeLayer(polylineRef.current);polylineRef.current=null;}
  };

  const saveRoute=async(e)=>{
    e.preventDefault();
    if(clickedPts.length<2){setMsg({text:'Please click at least 2 points on the map.',type:'warning'});return;}
    try{ await axios.post('/api/routes',newRoute); setMsg({text:`Route ${newRoute.routeCode} created!`,type:'success'}); clearPlanning();loadRoutes(); }
    catch(err){setMsg({text:err.response?.data?.message||'Error saving route',type:'danger'});}
    setTimeout(()=>setMsg({text:'',type:''}),4000);
  };

  const distCalced = clickedPts.length >= 2;

  return (
    <div>
      <div className="page-header"><h2>Route Map & Visualization</h2><p>Plan bus routes on an interactive map — location names and distance auto-fill when you click</p></div>
      {msg.text&&<div className={`alert alert-${msg.type}`}>{msg.text}</div>}
      <div style={{display:'grid',gridTemplateColumns:'300px 1fr',gap:'1.2rem',height:'calc(100vh - 200px)'}}>
        <div style={{display:'flex',flexDirection:'column',gap:'0.8rem',overflowY:'auto'}}>
          <div className="card" style={{padding:'1rem'}}>
            <button className={`btn ${planning?'btn-danger':'btn-navy'}`} style={{width:'100%',justifyContent:'center'}} onClick={()=>planning?clearPlanning():setPlanning(true)}>
              {planning?'✕ Cancel Planning':'＋ Plan New Route'}
            </button>
            {planning&&<div style={{background:'#EFF6FF',borderRadius:8,padding:'0.7rem',fontSize:'0.8rem',color:'#1E40AF',marginTop:'0.7rem',lineHeight:1.7}}>
              <strong>How to use:</strong><br/>
              1. Click map → 🟢 Start fills automatically<br/>
              2. Click more → 🔵 Stops fill automatically<br/>
              3. Last click → 🔴 End fills automatically<br/>
              4. 📏 Distance auto-calculates through all points!
            </div>}
          </div>

          {planning&&(
            <div className="card" style={{padding:'1rem'}}>
              <div className="card-title" style={{marginBottom:'0.8rem'}}>New Route Details</div>
              <form onSubmit={saveRoute}>
                <div className="form-group" style={{marginBottom:'0.6rem'}}>
                  <label style={{fontSize:'0.78rem',fontWeight:600,color:'#475569'}}>Route Code *</label>
                  <input style={{width:'100%',padding:'6px 10px',border:'1.5px solid #E2E8F0',borderRadius:8,fontSize:'0.85rem',fontFamily:'inherit'}}
                    placeholder="RT-005" value={newRoute.routeCode} onChange={e=>setNewRoute(r=>({...r,routeCode:e.target.value}))} required />
                </div>
                <div className="form-group" style={{marginBottom:'0.6rem'}}>
                  <label style={{fontSize:'0.78rem',fontWeight:600,color:'#16A34A'}}>🟢 Start Point (auto-filled)</label>
                  <input style={{width:'100%',padding:'6px 10px',border:'1.5px solid #16A34A',borderRadius:8,fontSize:'0.85rem',fontFamily:'inherit',background:clickedPts.length>=1?'#F0FDF4':'#fff'}}
                    placeholder="Click first point on map" value={newRoute.startPoint} onChange={e=>setNewRoute(r=>({...r,startPoint:e.target.value}))} required />
                </div>
                <div className="form-group" style={{marginBottom:'0.6rem'}}>
                  <label style={{fontSize:'0.78rem',fontWeight:600,color:'#DC2626'}}>🔴 End Point (auto-filled)</label>
                  <input style={{width:'100%',padding:'6px 10px',border:'1.5px solid #DC2626',borderRadius:8,fontSize:'0.85rem',fontFamily:'inherit',background:clickedPts.length>=2?'#FEF2F2':'#fff'}}
                    placeholder="Click last point on map" value={newRoute.endPoint} onChange={e=>setNewRoute(r=>({...r,endPoint:e.target.value}))} required />
                </div>
                <div className="form-group" style={{marginBottom:'0.6rem'}}>
                  <label style={{fontSize:'0.78rem',fontWeight:600,color:'#1A2B5F'}}>🔵 Stops (auto-filled)</label>
                  <input style={{width:'100%',padding:'6px 10px',border:'1.5px solid #2563EB',borderRadius:8,fontSize:'0.85rem',fontFamily:'inherit',background:clickedPts.length>2?'#EFF6FF':'#fff'}}
                    placeholder="Click middle points on map" value={newRoute.stops} onChange={e=>setNewRoute(r=>({...r,stops:e.target.value}))} />
                </div>
                <div className="form-group" style={{marginBottom:'0.8rem'}}>
                  <label style={{fontSize:'0.78rem',fontWeight:600,color:distCalced?'#16A34A':'#475569'}}>
                    📏 Distance (km) {distCalced?'— Auto-calculated ✅':'*'}
                  </label>
                  <input type="number" step="0.1"
                    style={{width:'100%',padding:'6px 10px',border:`2px solid ${distCalced?'#16A34A':'#E2E8F0'}`,borderRadius:8,fontSize:'0.88rem',fontFamily:'inherit',background:distCalced?'#F0FDF4':'#fff',fontWeight:distCalced?700:'normal',color:distCalced?'#16A34A':'#1E293B'}}
                    placeholder="Auto-calculated when 2+ points placed"
                    value={newRoute.distanceKm} onChange={e=>setNewRoute(r=>({...r,distanceKm:e.target.value}))} required />
                  {distCalced&&<div style={{fontSize:'0.72rem',color:'#16A34A',marginTop:3}}>📏 Calculated via Haversine formula through {clickedPts.length} points</div>}
                </div>
                <div style={{fontSize:'0.75rem',color:'#94A3B8',marginBottom:'0.6rem'}}>
                  {clickedPts.length} point{clickedPts.length!==1?'s':''} placed on map
                  {clickedPts.length>0&&<button type="button" onClick={()=>setClickedPts([])} style={{marginLeft:8,fontSize:'0.75rem',background:'none',border:'none',color:'#EF4444',cursor:'pointer'}}>Clear all</button>}
                </div>
                <button type="submit" className="btn btn-success" style={{width:'100%',justifyContent:'center'}}>Save Route</button>
              </form>
            </div>
          )}

          <div className="card" style={{padding:'1rem',flex:1,overflowY:'auto'}}>
            <div className="card-title" style={{marginBottom:'0.8rem'}}>All Routes ({routes.length})</div>
            {routes.map(r=>(
              <div key={r.id} onClick={()=>showRoute(r)} style={{padding:'0.7rem',borderRadius:10,marginBottom:'0.5rem',cursor:'pointer',background:selected?.id===r.id?'#EFF6FF':'#F8FAFC',border:`1.5px solid ${selected?.id===r.id?'#2563EB':'#E2E8F0'}`,transition:'all 0.2s'}}>
                <span style={{background:'#1A2B5F',color:'white',fontSize:'0.72rem',fontWeight:700,padding:'2px 8px',borderRadius:6}}>{r.routeCode}</span>
                <div style={{fontWeight:700,fontSize:'0.88rem',color:'#1A2B5F',marginTop:5}}>{r.startPoint} → {r.endPoint}</div>
                <div style={{fontSize:'0.75rem',color:'#94A3B8',marginTop:2}}>{r.distanceKm} km · <span style={{color:r.status==='Active'?'#10B981':'#94A3B8',fontWeight:600}}>{r.status}</span></div>
              </div>
            ))}
          </div>

          {selected&&(
            <div className="card" style={{padding:'1rem'}}>
              <div className="card-title" style={{marginBottom:'0.6rem'}}>Route Details</div>
              {[['Code',selected.routeCode],['From',selected.startPoint],['To',selected.endPoint],['Stops',selected.stops||'—'],['Distance',`${selected.distanceKm} km`],['Status',selected.status]].map(([k,v])=>(
                <div key={k} style={{display:'flex',justifyContent:'space-between',padding:'4px 0',borderBottom:'1px solid #F1F5F9',fontSize:'0.82rem'}}>
                  <span style={{color:'#94A3B8'}}>{k}</span><span style={{fontWeight:600}}>{v}</span>
                </div>
              ))}
              {loading&&<div style={{marginTop:'0.5rem',fontSize:'0.78rem',color:'#2563EB'}}>⏳ Loading route on map...</div>}
            </div>
          )}
        </div>

        <div style={{borderRadius:14,overflow:'hidden',boxShadow:'0 1px 4px rgba(0,0,0,0.12)',border:'2px solid #E2E8F0',position:'relative'}}>
          {planning&&<div style={{position:'absolute',top:12,left:'50%',transform:'translateX(-50%)',zIndex:1000,background:'#1A2B5F',color:'#fff',padding:'6px 16px',borderRadius:20,fontSize:'0.82rem',fontWeight:600,pointerEvents:'none',whiteSpace:'nowrap'}}>Click on the map — names & distance auto-fill!</div>}
          {!selected&&!planning&&(
            <div style={{position:'absolute',top:'50%',left:'50%',transform:'translate(-50%,-50%)',zIndex:500,background:'rgba(255,255,255,0.95)',padding:'1.5rem 2rem',borderRadius:14,textAlign:'center',pointerEvents:'none',boxShadow:'0 4px 16px rgba(0,0,0,0.1)'}}>
              <div style={{fontSize:'2.5rem'}}>🗺️</div>
              <div style={{fontWeight:700,color:'#1A2B5F',marginTop:8}}>Select a route to view on map</div>
              <div style={{fontSize:'0.82rem',color:'#94A3B8',marginTop:4}}>or click "Plan New Route" to create one</div>
            </div>
          )}
          <div ref={mapRef} style={{width:'100%',height:'100%',minHeight:'500px'}}/>
        </div>
      </div>
    </div>
  );
}
