import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import {API} from '../api';
export default function LoginPage() {
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[error,setError]=useState('');
 const {login}=useAuth(); const navigate=useNavigate();
 async function submit(e){e.preventDefault();setError('');try{
  const r=await fetch(`${API}/auth/login`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
  const d=await r.json();if(!r.ok)throw new Error(d.message);login(d);navigate(d.user.role==='doctor'?'/doctor':'/book');
 }catch(err){setError(err.message||'Login failed');}}
 return <main className="narrow"><h1>Login to MediSlot</h1><form onSubmit={submit}>
 <label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
 <label>Password<input type="password" required value={password} onChange={e=>setPassword(e.target.value)}/></label>
 <button>Login</button>{error&&<p className="error">{error}</p>}</form><p>Patient account? Register using POST /auth/register (see README).</p></main>;
}
