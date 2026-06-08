import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';

const exportPDF = (data) => {
  const printCSS = `
    <style>
      * { margin:0; padding:0; box-sizing:border-box; }
      body { font-family: Arial, sans-serif; font-size: 11px; color: #000; background: #fff; }
      .header { background: #1A2B5F; color: white; padding: 16px 20px; margin-bottom: 16px; }
      .header h1 { font-size: 20px; font-weight: bold; }
      .header p  { font-size: 10px; opacity: 0.8; margin-top: 4px; }
      .section-title { background: #2563EB; color: white; padding: 6px 12px; font-weight: bold; font-size: 11px; margin: 14px 0 8px; }
      .kpi-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 8px; margin-bottom: 12px; }
      .kpi { border: 1px solid #ddd; border-radius: 6px; padding: 10px; text-align: center; }
      .kpi-val { font-size: 22px; font-weight: bold; color: #1A2B5F; }
      .kpi-lbl { font-size: 9px; color: #666; margin-top: 2px; text-transform: uppercase; }
      table { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
      th { background: #1A2B5F; color: white; padding: 6px 8px; text-align: left; font-size: 10px; }
      td { padding: 5px 8px; border-bottom: 1px solid #eee; font-size: 10px; }
      tr:nth-child(even) td { background: #f5f8ff; }
      .bar-wrap { background: #eee; border-radius: 4px; height: 8px; overflow: hidden; margin-top: 3px; }
      .bar      { background: #2563EB; height: 8px; border-radius: 4px; }
      .route-row { margin-bottom: 10px; }
      .route-row strong { font-size: 11px; }
      .route-meta { font-size: 9px; color: #666; }
      .fuel-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 8px; margin-bottom: 12px; }
      .fuel-box { border: 1px solid #ddd; border-radius: 6px; padding: 8px; text-align: center; }
      .fuel-val { font-size: 16px; font-weight: bold; color: #1A2B5F; }
      .footer { text-align: center; color: #aaa; font-size: 9px; margin-top: 20px; padding-top: 10px; border-top: 1px solid #eee; }
      @media print { body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
    </style>
  `;

  const routeRows = data.routePerformance?.map(r => {
    const total = r.totalTrips||0, comp = r.completed||0, del = r.delayed||0;
    const rate  = total>0 ? ((comp/total)*100).toFixed(0) : 0;
    return `
      <div class="route-row">
        <strong>${r.Route?.routeCode||'—'} — ${r.Route?.startPoint||''}→${r.Route?.endPoint||''} (${r.Route?.distanceKm||'—'} km)</strong>
        <div class="route-meta">${total} trips total · ${comp} completed · ${del} delayed · ${rate}% completion rate</div>
        <div class="bar-wrap"><div class="bar" style="width:${rate}%"></div></div>
      </div>`;
  }).join('') || '<p>No data</p>';

  const fuelVehicleRows = data.fuel.byVehicle?.map(v =>
    `<tr><td>${v.Vehicle?.regPlate||'—'}</td><td>${v.Vehicle?.type||'—'}</td><td>${parseFloat(v.totalLitres||0).toFixed(1)} L</td><td>Rs. ${Number(v.totalCost||0).toLocaleString()}</td><td>${v.entries||0}</td></tr>`
  ).join('') || '<tr><td colspan="5">No data</td></tr>';

  const tripRows = data.recentTrips?.map(t =>
    `<tr><td>${t.tripDate}</td><td>${t.Route?.routeCode||'—'}</td><td>${t.Route?.startPoint||''}→${t.Route?.endPoint||''}</td><td>${t.Route?.distanceKm||'—'} km</td><td>${t.Driver?.fullName||'—'}</td><td>${t.Vehicle?.regPlate||'—'}</td><td>${t.departureTime}</td><td>${t.status}</td></tr>`
  ).join('') || '<tr><td colspan="8">No trips</td></tr>';

  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>SRMSS Report</title>${printCSS}</head><body>
    <div class="header">
      <h1>SRMSS — Reporting & Analytics</h1>
      <p>Period: ${data.dateRange.from} to ${data.dateRange.to} &nbsp;|&nbsp; Generated: ${data.generatedAt}</p>
    </div>

    <div class="section-title">Trip Performance KPIs</div>
    <div class="kpi-grid">
      <div class="kpi"><div class="kpi-val">${data.trips.total}</div><div class="kpi-lbl">Total Trips</div></div>
      <div class="kpi"><div class="kpi-val">${data.trips.completed}</div><div class="kpi-lbl">Completed</div></div>
      <div class="kpi"><div class="kpi-val">${data.trips.completionRate}%</div><div class="kpi-lbl">Completion Rate</div></div>
      <div class="kpi"><div class="kpi-val">${data.trips.onTimeRate}%</div><div class="kpi-lbl">On-Time Rate</div></div>
      <div class="kpi"><div class="kpi-val">${data.trips.delayed}</div><div class="kpi-lbl">Delayed</div></div>
      <div class="kpi"><div class="kpi-val">${data.trips.cancelled}</div><div class="kpi-lbl">Cancelled</div></div>
      <div class="kpi"><div class="kpi-val">${data.summary.activeRoutes}</div><div class="kpi-lbl">Active Routes</div></div>
      <div class="kpi"><div class="kpi-val">${data.summary.licenceAlerts}</div><div class="kpi-lbl">Licence Alerts</div></div>
    </div>

    <div class="section-title">Route Performance</div>
    ${routeRows}

    <div class="section-title">Fuel Consumption Analysis</div>
    <div class="fuel-grid">
      <div class="fuel-box"><div class="fuel-val">${data.fuel.totalLitres} L</div><div class="kpi-lbl">Total Litres</div></div>
      <div class="fuel-box"><div class="fuel-val">Rs. ${Number(data.fuel.totalCost).toLocaleString()}</div><div class="kpi-lbl">Total Cost</div></div>
      <div class="fuel-box"><div class="fuel-val">${data.fuel.avgLitresPerTrip} L</div><div class="kpi-lbl">Avg per Trip</div></div>
      <div class="fuel-box"><div class="fuel-val">${data.fuel.entries}</div><div class="kpi-lbl">Log Entries</div></div>
    </div>
    <table>
      <thead><tr><th>Vehicle</th><th>Type</th><th>Total Litres</th><th>Total Cost</th><th>Entries</th></tr></thead>
      <tbody>${fuelVehicleRows}</tbody>
    </table>

    <div class="section-title">Maintenance Summary</div>
    <table>
      <thead><tr><th>Metric</th><th>Value</th></tr></thead>
      <tbody>
        <tr><td>Total Entries</td><td>${data.maintenance.total}</td></tr>
        <tr><td>Routine Maintenance</td><td>${data.maintenance.routine}</td></tr>
        <tr><td>Corrective Maintenance</td><td>${data.maintenance.corrective}</td></tr>
        <tr><td>Total Cost</td><td>Rs. ${Number(data.maintenance.totalCost).toLocaleString()}</td></tr>
      </tbody>
    </table>

    <div class="section-title">Trip History</div>
    <table>
      <thead><tr><th>Date</th><th>Route</th><th>Path</th><th>Distance</th><th>Driver</th><th>Bus</th><th>Departs</th><th>Status</th></tr></thead>
      <tbody>${tripRows}</tbody>
    </table>

    <div class="footer">SRMSS — Smart Route Management & Scheduling System &nbsp;|&nbsp; CS6003 Advanced Software Engineering &nbsp;|&nbsp; London Metropolitan University</div>
  </body></html>`;

  const win = window.open('', '_blank');
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => { win.print(); }, 600);
};

export default function Reporting() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [period, setPeriod]   = useState('monthly');
  const [routeId, setRouteId] = useState('');
  const [from, setFrom]       = useState('');
  const [to, setTo]           = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ period });
      if (routeId) params.append('routeId', routeId);
      if (from && to) { params.append('from', from); params.append('to', to); }
      const res = await axios.get(`/api/reporting/summary?${params}`);
      setData(res.data);
    } catch(e) {
      console.error('Report load error:', e.message);
      setData(null);
    } finally { setLoading(false); }
  }, [period, routeId, from, to]);

  useEffect(() => { load(); }, []);

  const handleExport = () => {
    if (!data) return;
    setExporting(true);
    setTimeout(() => { exportPDF(data); setExporting(false); }, 100);
  };

  if (loading) return <div style={{padding:'3rem',color:'#94A3B8'}}>⏳ Generating report...</div>;
  if (!data)   return (
    <div style={{padding:'3rem',textAlign:'center'}}>
      <div style={{fontSize:'2rem',marginBottom:'1rem'}}>⚠️</div>
      <div style={{fontWeight:700,color:'#1A2B5F',marginBottom:'0.5rem'}}>Failed to load report</div>
      <div style={{color:'#94A3B8',fontSize:'0.88rem',marginBottom:'1.5rem'}}>Make sure you are logged in and the backend is running on port 5000.</div>
      <button className="btn btn-primary" onClick={load}>↻ Try Again</button>
    </div>
  );

  const statusStyle = { 'On-Time':{bg:'#D1FAE5',color:'#065F46'}, 'Delayed':{bg:'#FEE2E2',color:'#991B1B'}, 'Completed':{bg:'#F1F5F9',color:'#475569'}, 'Cancelled':{bg:'#FEF3C7',color:'#92400E'} };

  const KPI = ({label,value,sub,cls=''}) => (
    <div className={`stat-card ${cls}`}>
      <div className="stat-value" style={{fontSize:'1.8rem'}}>{value}</div>
      <div className="stat-label">{label}</div>
      {sub&&<div className="stat-sub">{sub}</div>}
    </div>
  );

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:'1.5rem',flexWrap:'wrap',gap:'1rem'}}>
        <div className="page-header" style={{marginBottom:0}}>
          <h2>Reporting & Analytics</h2>
          <p>Generated: {data.generatedAt} &nbsp;|&nbsp; {data.dateRange.from} → {data.dateRange.to}</p>
        </div>
        <button className="btn btn-navy" onClick={handleExport} disabled={exporting} style={{display:'flex',alignItems:'center',gap:8}}>
          {exporting?'⏳ Preparing...':'📄 Export as PDF'}
        </button>
      </div>

      {/* Filters */}
      <div className="card" style={{padding:'1rem',marginBottom:'1.5rem'}}>
        <div style={{display:'flex',gap:'1rem',alignItems:'flex-end',flexWrap:'wrap'}}>
          <div className="form-group" style={{minWidth:160}}>
            <label>Report Period</label>
            <select value={period} onChange={e=>setPeriod(e.target.value)} style={{padding:'0.55rem 0.9rem',border:'1.5px solid #E2E8F0',borderRadius:8,fontSize:'0.88rem',fontFamily:'inherit'}}>
              <option value="weekly">Last 7 Days</option>
              <option value="monthly">Last 30 Days</option>
            </select>
          </div>
          <div className="form-group" style={{minWidth:220}}>
            <label>Filter by Route</label>
            <select value={routeId} onChange={e=>setRouteId(e.target.value)} style={{padding:'0.55rem 0.9rem',border:'1.5px solid #E2E8F0',borderRadius:8,fontSize:'0.88rem',fontFamily:'inherit'}}>
              <option value="">All Routes</option>
              {data.allRoutes?.map(r=><option key={r.id} value={r.id}>{r.routeCode} — {r.startPoint}→{r.endPoint}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>From Date</label>
            <input type="date" value={from} onChange={e=>setFrom(e.target.value)} style={{padding:'0.55rem 0.9rem',border:'1.5px solid #E2E8F0',borderRadius:8,fontSize:'0.88rem',fontFamily:'inherit'}} />
          </div>
          <div className="form-group">
            <label>To Date</label>
            <input type="date" value={to} onChange={e=>setTo(e.target.value)} style={{padding:'0.55rem 0.9rem',border:'1.5px solid #E2E8F0',borderRadius:8,fontSize:'0.88rem',fontFamily:'inherit'}} />
          </div>
          <button className="btn btn-primary" onClick={load} style={{marginBottom:4}}>↻ Generate</button>
          <button className="btn btn-outline" onClick={()=>{setPeriod('monthly');setRouteId('');setFrom('');setTo('');}} style={{marginBottom:4}}>Reset</button>
        </div>
      </div>

      {/* KPIs */}
      <div className="stats-grid" style={{gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))',marginBottom:'1.5rem'}}>
        <KPI label="Total Trips"     value={data.trips.total}               sub="in period" />
        <KPI label="Completed"       value={data.trips.completed}           sub="trips done"       cls="green" />
        <KPI label="Completion Rate" value={`${data.trips.completionRate}%`} sub="of all trips"    cls="green" />
        <KPI label="On-Time Rate"    value={`${data.trips.onTimeRate}%`}    sub="punctuality"      cls="green" />
        <KPI label="Delayed"         value={data.trips.delayed}             sub="needs attention"  cls="red" />
        <KPI label="Cancelled"       value={data.trips.cancelled}           sub="trips cancelled"  cls="orange" />
        <KPI label="Active Routes"   value={data.summary.activeRoutes}      sub={`of ${data.summary.totalRoutes}`} />
        <KPI label="Licence Alerts"  value={data.summary.licenceAlerts}     sub="expiring 30 days" cls={data.summary.licenceAlerts>0?'red':''} />
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1.2rem',marginBottom:'1.2rem'}}>
        {/* Route Performance */}
        <div className="card">
          <div className="card-header"><span className="card-title">📍 Route Performance</span></div>
          <div style={{padding:'1rem'}}>
            {!data.routePerformance?.length&&<p style={{color:'#94A3B8',fontSize:'0.88rem'}}>No trip data for this period.</p>}
            {data.routePerformance?.map((r,i)=>{
              const total=r.totalTrips||0, comp=r.completed||0;
              const rate=total>0?((comp/total)*100).toFixed(0):0;
              return (
                <div key={i} style={{marginBottom:'1rem'}}>
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}>
                    <div>
                      <span style={{background:'#1A2B5F',color:'white',fontSize:'0.72rem',fontWeight:700,padding:'2px 8px',borderRadius:6}}>{r.Route?.routeCode}</span>
                      <span style={{fontSize:'0.75rem',color:'#94A3B8',marginLeft:6}}>{r.Route?.startPoint}→{r.Route?.endPoint}</span>
                    </div>
                    <span style={{fontSize:'0.82rem',fontWeight:700,color:'#1A2B5F'}}>{rate}%</span>
                  </div>
                  <div style={{background:'#EDF2F7',borderRadius:8,height:10,overflow:'hidden'}}>
                    <div style={{background:'#2563EB',width:`${rate}%`,height:'100%',borderRadius:8,transition:'width 0.6s'}}/>
                  </div>
                  <div style={{fontSize:'0.75rem',color:'#94A3B8',marginTop:3}}>{total} trips · {comp} completed · {r.delayed||0} delayed · {r.Route?.distanceKm} km</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Fuel Analysis */}
        <div className="card">
          <div className="card-header"><span className="card-title">⛽ Fuel Consumption Analysis</span></div>
          <div style={{padding:'1rem'}}>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'0.8rem',marginBottom:'1rem'}}>
              {[['Total Litres',`${data.fuel.totalLitres} L`,'#2563EB','#EFF6FF'],['Total Cost',`Rs. ${Number(data.fuel.totalCost).toLocaleString()}`,'#EF4444','#FEE2E2'],['Avg/Trip',`${data.fuel.avgLitresPerTrip} L`,'#F59E0B','#FEF3C7'],['Entries',data.fuel.entries,'#10B981','#D1FAE5']].map(([l,v,c,b])=>(
                <div key={l} style={{background:b,borderRadius:10,padding:'0.8rem',textAlign:'center'}}>
                  <div style={{fontSize:'1.2rem',fontWeight:800,color:c}}>{v}</div>
                  <div style={{fontSize:'0.72rem',color:'#4A5568',marginTop:2}}>{l}</div>
                </div>
              ))}
            </div>
            <div style={{fontWeight:700,fontSize:'0.85rem',color:'#1A2B5F',marginBottom:'0.6rem'}}>Fuel by Vehicle</div>
            {!data.fuel.byVehicle?.length&&<p style={{color:'#94A3B8',fontSize:'0.82rem'}}>No fuel data.</p>}
            {data.fuel.byVehicle?.slice(0,5).map((v,i)=>{
              const litres=parseFloat(v.totalLitres||0).toFixed(1);
              const maxL=parseFloat(data.fuel.byVehicle[0]?.totalLitres||1);
              return (
                <div key={i} style={{marginBottom:'0.6rem'}}>
                  <div style={{display:'flex',justifyContent:'space-between',fontSize:'0.82rem',marginBottom:3}}>
                    <span style={{fontWeight:600}}>{v.Vehicle?.regPlate} — {v.Vehicle?.type}</span>
                    <span style={{color:'#94A3B8'}}>{litres} L</span>
                  </div>
                  <div style={{background:'#EDF2F7',borderRadius:6,height:8,overflow:'hidden'}}>
                    <div style={{background:'#F59E0B',width:`${(parseFloat(litres)/maxL)*100}%`,height:'100%',borderRadius:6}}/>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Maintenance */}
      <div className="card" style={{marginBottom:'1.2rem'}}>
        <div className="card-header"><span className="card-title">🔧 Maintenance Summary</span></div>
        <div style={{padding:'1rem',display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'1rem'}}>
          {[['Total',data.maintenance.total,'#2563EB','#EFF6FF'],['Routine',data.maintenance.routine,'#10B981','#D1FAE5'],['Corrective',data.maintenance.corrective,'#EF4444','#FEE2E2'],['Total Cost',`Rs. ${Number(data.maintenance.totalCost).toLocaleString()}`,'#F59E0B','#FEF3C7']].map(([l,v,c,b])=>(
            <div key={l} style={{background:b,borderRadius:10,padding:'1rem',textAlign:'center'}}>
              <div style={{fontSize:'1.4rem',fontWeight:800,color:c}}>{v}</div>
              <div style={{fontSize:'0.75rem',color:'#4A5568',marginTop:2}}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Trip History */}
      <div className="card">
        <div className="card-header"><span className="card-title">📋 Trip History ({data.recentTrips?.length} records)</span></div>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Date</th><th>Route</th><th>From → To</th><th>Dist.</th><th>Driver</th><th>Bus</th><th>Departs</th><th>Status</th></tr></thead>
            <tbody>
              {data.recentTrips?.map(t=>{
                const st=statusStyle[t.status]||{bg:'#F1F5F9',color:'#475569'};
                return (
                  <tr key={t.id}>
                    <td style={{fontSize:'0.82rem'}}>{t.tripDate}</td>
                    <td><span style={{background:'#1A2B5F',color:'white',padding:'2px 8px',borderRadius:6,fontSize:'0.75rem',fontWeight:700}}>{t.Route?.routeCode}</span></td>
                    <td style={{fontSize:'0.82rem'}}>{t.Route?.startPoint}→{t.Route?.endPoint}</td>
                    <td style={{fontSize:'0.82rem'}}>{t.Route?.distanceKm} km</td>
                    <td style={{fontSize:'0.85rem'}}>{t.Driver?.fullName}</td>
                    <td><code style={{background:'#F1F5F9',padding:'2px 6px',borderRadius:6,fontSize:'0.8rem'}}>{t.Vehicle?.regPlate}</code></td>
                    <td style={{fontWeight:600}}>{t.departureTime}</td>
                    <td><span style={{background:st.bg,color:st.color,padding:'3px 10px',borderRadius:20,fontSize:'0.75rem',fontWeight:700}}>{t.status}</span></td>
                  </tr>
                );
              })}
              {!data.recentTrips?.length&&<tr><td colSpan="8" style={{textAlign:'center',color:'#94A3B8',padding:'1.5rem'}}>No trips in this period.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      <div style={{textAlign:'center',color:'#94A3B8',fontSize:'0.78rem',padding:'1rem',borderTop:'1px solid #E2E8F0',marginTop:'0.5rem'}}>
        SRMSS — Smart Route Management & Scheduling System &nbsp;|&nbsp; {data.dateRange.from} to {data.dateRange.to}
      </div>
    </div>
  );
}
