const mongoose = require('mongoose');
const { TIME_SLOTS, VISIT_TYPES } = require('../constants');
module.exports = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body;
  if (!mongoose.isValidObjectId(doctorId)) return res.status(400).json({ success:false, message:'Invalid doctorId' });
  const parsed = new Date(date);
  if (!date || Number.isNaN(parsed.getTime())) return res.status(400).json({ success:false, message:'Invalid date' });
  const today = new Date(); today.setUTCHours(0,0,0,0);
  const day = new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate()));
  if (day < today) return res.status(400).json({ success:false, message:'Appointment date cannot be in the past' });
  if (!TIME_SLOTS.includes(timeSlot)) return res.status(400).json({ success:false, message:'Invalid timeSlot' });
  if (!VISIT_TYPES.includes(visitType)) return res.status(400).json({ success:false, message:'Invalid visitType' });
  req.appointmentInput = { doctorId, date: day, timeSlot, visitType };
  next();
};
