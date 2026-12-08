import {useEffect,useMemo,useState} from 'react';
import {useNavigate} from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import {useAuth} from '../context/AuthContext';
import {API,authHeaders} from '../api';
export default function MyAppointmentsPage(){
 const {token,logout}=useAuth(),navigate=useNavigate();
 const [appointments,setAppointments]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[status,setStatus]=useState('All'),[type,setType]=useState('All');
 useEffect(()=>{let active=true;(async()=>{try{
  const r=await fetch(`${API}/appointments/my`,{headers:authHeaders(token)});const d=await r.json();
  if(r.status===401){logout();navigate('/');return;}if(!r.ok)throw new Error(d.message);
  if(active)setAppointments(d.appointments);
 }catch{if(active)setError('Unable to load your appointments. Please try again.');}
 finally{if(active)setLoading(false);}})();return()=>{active=false;};},[token,logout,navigate]);
 const filtered=useMemo(()=>appointments.filter(a=>(status==='All'||a.status===status)&&(type==='All'||a.visitType===type)),[appointments,status,type]);
 async function cancel(appointmentNo){
  const item=appointments.find(a=>a.appointmentNo===appointmentNo);if(!item)return;
  try{const r=await fetch(`${API}/appointments/${item._id}/cancel`,{method:'PATCH',headers:authHeaders(token)});const d=await r.json();
   if(r.status===401){logout();navigate('/');return;}if(!r.ok)throw new Error(d.message);
   setAppointments(old=>old.map(a=>a._id===item._id ? {
     ...a,
     status:d.appointment.status,
     ...('date' in d.appointment ? {date:d.appointment.date} : {}),
     ...('timeSlot' in d.appointment ? {timeSlot:d.appointment.timeSlot} : {}),
     ...('visitType' in d.appointment ? {visitType:d.appointment.visitType} : {}),
     ...('fee' in d.appointment ? {fee:d.appointment.fee} : {})
   } : a));
  }catch(e){setError(e.message||'Unable to cancel appointment');}
 }
 if(loading)return <p className="center">Loading your appointments…</p>;
 return <main><h1>My Appointments</h1><div className="filters">
 <label>Status<select value={status} onChange={e=>setStatus(e.target.value)}>{['All','booked','checked-in','in-consultation','completed','cancelled'].map(x=><option key={x}>{x}</option>)}</select></label>
 <label>Visit type<select value={type} onChange={e=>setType(e.target.value)}>{['All','in-person','video'].map(x=><option key={x}>{x}</option>)}</select></label></div>
 {error&&<p className="error">{error}</p>}{filtered.length?filtered.map(a=><AppointmentCard key={a._id} appointmentNo={a.appointmentNo} doctorName={a.doctorId?.name} date={a.date} timeSlot={a.timeSlot} visitType={a.visitType} status={a.status} fee={a.fee} onCancel={cancel}/>):<p>No appointments found.</p>}
 </main>;
}
