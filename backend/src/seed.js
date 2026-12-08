require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Doctor = require('./models/Doctor');
const User = require('./models/User');
(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Doctor.deleteMany({});
  await Doctor.insertMany([
    {name:'Dr. Asha Mehta',specialization:'Cardiology',consultationFee:700,isAvailable:true},
    {name:'Dr. Rohan Shah',specialization:'Dermatology',consultationFee:500,isAvailable:true},
    {name:'Dr. Neha Patel',specialization:'Neurology',consultationFee:900,isAvailable:false}
  ]);
  const hash = await bcrypt.hash('Doctor@123',12);
  await User.findOneAndUpdate({email:'doctor@medislot.com'},{
    name:'MediSlot Doctor',email:'doctor@medislot.com',password:hash,phone:'9999999999',role:'doctor'
  },{upsert:true,new:true,setDefaultsOnInsert:true});
  console.log('Seeded 3 doctors and doctor@medislot.com / Doctor@123');
  await mongoose.disconnect();
})().catch(e=>{console.error(e);process.exit(1);});
