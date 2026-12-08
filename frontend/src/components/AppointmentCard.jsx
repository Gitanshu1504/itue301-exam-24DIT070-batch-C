const colors = {booked:'#2563eb','checked-in':'#0f766e','in-consultation':'#ea580c',completed:'#15803d',cancelled:'#6b7280'};
export default function AppointmentCard({appointmentNo,doctorName,date,timeSlot,visitType,status,fee,onCancel}) {
 const formatted = date ? new Date(date).toLocaleDateString('en-GB',{timeZone:'UTC'}) : '';
 return <article className="appointment">
  <div className="between"><h3>{doctorName || 'Doctor'}</h3><span className="pill" style={{background:colors[status]||'#6b7280'}}>{status}</span></div>
  <p><b>Appointment:</b> {appointmentNo}</p><p><b>Date:</b> {formatted} · <b>Time:</b> {timeSlot}</p>
  <p><b>Visit:</b> {visitType} {visitType==='video'&&<span className="video">VIDEO</span>}</p>
  <p><b>Fee:</b> ₹{fee}</p>
  {status==='booked'&&<button className="danger" onClick={()=>onCancel?.(appointmentNo)}>Cancel</button>}
 </article>;
}
