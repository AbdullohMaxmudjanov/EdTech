import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { config } from '../config/env.js';
import { ApiError, asyncHandler } from '../utils/api.js';
import { ROLES } from '../constants.js';

export const signToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );

export const protect = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new ApiError(401, 'Please sign in to continue');
  let decoded;
  try {
    decoded = jwt.verify(token, config.jwtSecret);
  } catch {
    throw new ApiError(401, 'Invalid or expired authentication token');
  }
  const user = await User.findById(decoded.id).select('-password').lean();
  if (!user) throw new ApiError(401, 'Account no longer exists');
  if (!user.isActive) throw new ApiError(403, 'This account has been deactivated');
  req.user = { ...user, id: String(user._id) };
  next();
});

export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    try {
      const decoded = jwt.verify(header.slice(7), config.jwtSecret);
      const user = await User.findById(decoded.id).select('-password').lean();
      if (user?.isActive) req.user = { ...user, id: String(user._id) };
    } catch {
      // Public routes tolerate invalid tokens.
    }
  }
  next();
});

export const authorize = (...roles) => (req, _res, next) => {
  if (!req.user) return next(new ApiError(401, 'Please sign in to continue'));
  if (!roles.includes(req.user.role)) {
    return next(new ApiError(403, 'You do not have permission to perform this action'));
  }
  next();
};

export const ownerOr = (...roles) => (req, _res, next) => {
  if (!req.user) return next(new ApiError(401, 'Please sign in to continue'));
  if (String(req.user._id) === String(req.params.id) || roles.includes(req.user.role)) return next();
  return next(new ApiError(403, 'You can only access your own record'));
};

export const isAdmin = (user) => user?.role === ROLES.ADMIN;
