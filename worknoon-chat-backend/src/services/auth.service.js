import crypto from 'crypto';
import { User } from '../models/User.js';
import { ROLES } from '../constants/roles.js';
import { ApiError } from '../utils/ApiError.js';
import { signAccessToken } from '../utils/token.js';

export async function registerUser({ email, password, displayName, role }) {
  const existing = await User.findOne({ email });
  if (existing) {
    throw ApiError.conflict('Email already registered');
  }

  const assignedRole = role ?? ROLES.CUSTOMER;

  if (assignedRole === ROLES.ADMIN) {
    throw ApiError.forbidden('Cannot self-register as admin');
  }

  const user = await User.create({
    email,
    password,
    displayName,
    role: assignedRole,
  });

  const token = signAccessToken(user._id);

  return { user: user.toPublicJSON(), token };
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+password');

  if (!user || !user.isActive) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const valid = await user.comparePassword(password);
  if (!valid) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const token = signAccessToken(user._id);

  return { user: user.toPublicJSON(), token };
}

/**
 * WordPress bridge — find or create customer by email (trusted server-to-server).
 */
export async function bridgeWordPressUser({ email, displayName, wpUserId, role }) {
  const assignedRole = role === ROLES.ADMIN ? ROLES.CUSTOMER : (role ?? ROLES.CUSTOMER);

  let user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    const randomPassword = crypto.randomBytes(24).toString('hex');
    user = await User.create({
      email: email.toLowerCase(),
      password: randomPassword,
      displayName,
      role: assignedRole,
    });
  } else if (user.displayName !== displayName) {
    user.displayName = displayName;
    await user.save();
  }

  const token = signAccessToken(user._id);

  return {
    user: user.toPublicJSON(),
    token,
    wpUserId: wpUserId ?? null,
  };
}

export async function getUserById(userId) {
  const user = await User.findById(userId);
  if (!user || !user.isActive) {
    throw ApiError.notFound('User not found');
  }
  return user;
}
