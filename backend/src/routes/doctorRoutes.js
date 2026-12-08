const router = require('express').Router();
const Doctor = require('../models/Doctor');
const cache = require('../cache/doctorCache');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

router.get('/', async (req, res, next) => {
  try {
    const cached = cache.get('doctors:all');
    if (cached) { res.set('X-Cache','HIT'); return res.json({ success:true, doctors:cached }); }
    const doctors = await Doctor.find().select('name specialization consultationFee isAvailable');
    cache.set('doctors:all', doctors);
    res.set('X-Cache','MISS').json({ success:true, doctors });
  } catch (e) { next(e); }
});
router.patch('/:id', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ success:false, message:'Doctor not found' });
    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();
    cache.del('doctors:all');
    res.json({ success:true, doctor });
  } catch (e) { next(e); }
});
module.exports = router;
