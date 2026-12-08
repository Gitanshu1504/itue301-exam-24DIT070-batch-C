import {useEffect,useMemo,useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import {API,authHeaders} from '../api';
const slots=['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30'];
export default function BookAppointmentPage(){
 const {token,logout}=useAuth(),navigate=useNavigate();
 const [doctors,setDoctors]=useState([]),[doctor,setDoctor]=useState(''),[date,setDate]=useState(''),[timeSlot,setTimeSlot]=useState('09:00'),[visitType,setVisitType]=useState('in-person'),[loading,setLoading]=useState(true),[error,setError]=useState(''),[success,setSuccess]=useState('');
 const selected=doctors.find(d=>d._id===doctor);
 const payableFee=useMemo(()=>selected?Math.round(selected.consultationFee*(visitType==='video'?0.8:1)):0,[selected,visitType]);
 useEffect(()=>{(async()=>{try{const r=await fetch(`${API}/doctors`);const d=await r.json();if(!r.ok)throw new Error(d.message);setDoctors(d.doctors.filter(x=>x.isAvailable));}catch(e){setError(e.message);}finally{setLoading(false);}})();},[]);
 async function submit(e){e.preventDefault();setError('');setSuccess('');try{
  const r=await fetch(`${API}/appointments`,{method:'POST',headers:authHeaders(token),body:JSON.stringify({doctorId:doctor,date,timeSlot,visitType})});
  const d=await r.json();if(r.status===401){logout();navigate('/');return;}if(!r.ok)throw new Error(d.message);
  setSuccess(`Appointment booked successfully. Your appointment number is ${d.appointment.appointmentNo}`);
 }catch(e){setError(e.message||'Booking failed');}}
 if(loading)return <p className="center">Loading doctors…</p>;
 return <main><h1>Book an Appointment</h1><form className="form-grid" onSubmit={submit}>
 <label>Doctor<select required value={doctor} onChange={e=>setDoctor(e.target.value)}><option value="">Select doctor</option>{doctors.map(d=><option key={d._id} value={d._id}>{d.name} — {d.specialization} (₹{d.consultationFee})</option>)}</select></label>
 <label>Date<input type="date" required min={new Date().toISOString().slice(0,10)} value={date} onChange={e=>setDate(e.target.value)}/></label>
 <label>Time slot<select value={timeSlot} onChange={e=>setTimeSlot(e.target.value)}>{slots.map(s=><option key={s}>{s}</option>)}</select></label>
 <label>Visit type<select value={visitType} onChange={e=>setVisitType(e.target.value)}><option value="in-person">In-person</option><option value="video">Video</option></select></label>
 <h3>Payable fee: ₹{payableFee}</h3><button disabled={!doctor}>Book appointment</button>
 </form>{error&&<p className="error">{error}</p>}{success&&<p className="success">{success}</p>}</main>;
}
