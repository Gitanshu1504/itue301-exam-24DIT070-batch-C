require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const authRoutes = require('./routes/authRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandlers');
require('./listeners/reminderListener');

const app = express();
app.use(cors());
app.use(express.json());
app.use(requestLogger); // global logger: every request
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/doctors', doctorRoutes);
app.use('/api/v1/appointments', appointmentRoutes);
app.use(notFound);
app.use(errorHandler); // last middleware

const port = process.env.PORT || 5000;
connectDB().then(()=>app.listen(port,()=>console.log(`[SERVER] listening on ${port}`)))
  .catch(err=>{console.error('[DB] connection failed',err.message);process.exit(1);});
