const jwt = require('jsonwebtoken');
const User = require('../models/user.model');

const auth = async (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');

  if (!token) return res.status(401).json({ msg: 'Missing token' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if(!user) return res.status(401).json({ msg: 'User not found' });

    req.user = user;
    next();
  } catch (e) {
    res.status(401).json({ msg: 'Invalid token' });
  }
};

module.exports = auth;
