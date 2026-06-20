const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');

function signToken(user) {
  return jwt.sign(
    {
      id: user.id,
      role: user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, phone } = req.body;
  const existingUser = await User.findByEmail(email);

  if (existingUser) {
    throw new ApiError(409, 'Email is already registered');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash, role, phone });
  const token = signToken(user);

  res.status(201).json({
    success: true,
    token,
    user
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const userWithPassword = await User.findByEmail(email);

  if (!userWithPassword) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const passwordMatches = await bcrypt.compare(password, userWithPassword.password_hash);

  if (!passwordMatches) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const { password_hash, ...user } = userWithPassword;
  const token = signToken(user);

  res.json({
    success: true,
    token,
    user
  });
});

const me = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: req.user
  });
});

module.exports = {
  register,
  login,
  me
};
