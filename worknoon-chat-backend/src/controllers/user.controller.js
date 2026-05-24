import { User } from '../models/User.js';
import { CONVERSATION_PERMISSIONS } from '../constants/roles.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * List users the current role may start conversations with.
 */
export const listContacts = asyncHandler(async (req, res) => {
  const allowedRoles = CONVERSATION_PERMISSIONS[req.user.role] ?? [];

  if (!allowedRoles.length) {
    return res.json({ success: true, data: { users: [] } });
  }

  const { search, role } = req.query;
  const roles = role ? [role] : allowedRoles;

  if (role && !allowedRoles.includes(role)) {
    throw ApiError.forbidden(`Cannot browse users with role "${role}"`);
  }

  const filter = {
    isActive: true,
    role: { $in: roles },
    _id: { $ne: req.user._id },
  };

  if (search) {
    filter.$or = [
      { displayName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const users = await User.find(filter)
    .select('displayName email role avatar isOnline lastSeen')
    .limit(50)
    .sort({ displayName: 1 });

  res.json({ success: true, data: { users } });
});
