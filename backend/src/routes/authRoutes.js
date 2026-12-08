const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    const hash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: hash, phone, role: 'patient' });
    res.status(201).json({ success:true, user: { id:user._id, name:user.name, email:user.email, phone:user.phone, role:user.role } });
  } catch (e) { next(e); }
});
router.post('/login', async (req, res, next) => {
  try {
    const user = await User.findOne({ email: String(req.body.email || '').toLowerCase() }).select('+password');
    if (!user || !(await bcrypt.compare(req.body.password || '', user.password)))
      return res.status(401).json({ success:false, message:'Invalid email or password' });
    const token = jwt.sign({ id:user._id, role:user.role }, process.env.JWT_SECRET, { expiresIn:'1h' });
    res.json({ success:true, token, user:{ id:user._id, name:user.name, email:user.email, role:user.role } });
  } catch (e) { next(e); }
});
module.exports = router;
