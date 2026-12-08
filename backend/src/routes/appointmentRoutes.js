const router = require('express').Router();
const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const events = require('../events/appointmentEvents');
const ORDER = ['booked','checked-in','in-consultation','completed'];

router.post('/', authGuard, authorize('patient'), validateAppointment, async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.appointmentInput;
    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) return res.status(400).json({ success:false, message:'Doctor does not exist or is unavailable' });
    const clash = await Appointment.findOne({ doctorId, date, timeSlot, status:{ $ne:'cancelled' } });
    if (clash) return res.status(409).json({ success:false, message:'This doctor and time slot are already booked' });
    const fee = visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;
    const appointmentNo = `MS${Date.now()}${Math.floor(100 + Math.random()*900)}`;
    const appointment = await Appointment.create({ appointmentNo, patientId:req.user.id, doctorId, date, timeSlot, visitType, fee });
    // Fire-and-forget: listener work does not delay the HTTP response.
    setImmediate(() => events.emit('appointment-booked', { appointmentNo, doctorName:doctor.name, date:date.toISOString().slice(0,10), timeSlot }));
    res.status(201).json({ success:true, appointment });
  } catch (e) { next(e); }
});
router.get('/my', authGuard, authorize('patient'), async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId:req.user.id })
      .populate('doctorId','name specialization').sort({ date:-1 });
    res.json({ success:true, appointments });
  } catch (e) { next(e); }
});
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({success:false,message:'Invalid appointment id'});
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({success:false,message:'Appointment not found'});
    if (String(appointment.patientId) !== req.user.id) return res.status(403).json({success:false,message:'You cannot cancel another patient appointment'});
    if (appointment.status !== 'booked') return res.status(400).json({success:false,message:'Only booked appointments can be cancelled'});
    appointment.status = 'cancelled'; await appointment.save();
    res.json({ success:true, appointment });
  } catch (e) { next(e); }
});
router.patch('/:id/status', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({success:false,message:'Invalid appointment id'});
    const { status } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({success:false,message:'Appointment not found'});
    const current = ORDER.indexOf(appointment.status);
    if (current < 0 || ORDER[current+1] !== status) return res.status(400).json({success:false,message:'Status must move forward exactly one step'});
    appointment.status = status; await appointment.save();
    res.json({success:true,appointment});
  } catch (e) { next(e); }
});
module.exports = router;
