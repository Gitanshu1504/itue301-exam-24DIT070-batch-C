import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function NavBar() {
 const {user,role,logout} = useAuth();
 return <nav><strong>MediSlot</strong><div><Link to="/book">Book</Link><Link to="/my-appointments">My Appointments</Link>{role==='doctor'&&<Link to="/doctor">Doctor Panel</Link>}{user&&<button onClick={logout}>Logout</button>}</div></nav>;
}
