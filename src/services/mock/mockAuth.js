// SIMULATION ONLY: replaced by backend logic. Do not rely on this for correctness.
import { ApiError } from '../apiClient';
import { DEMO_PASSWORD, ROLES } from '../../utils/constants';
import { storage } from '../../utils/storage';
import { mockDb } from './mockDb';

export const mockAuthService = {
  async login({ email, password }) {
    await mockDb.delay(300, 550);
    const normalized = String(email || '').trim().toLowerCase();
    const user = mockDb.users.find((u) => u.email.toLowerCase() === normalized);

    if (!user || password !== DEMO_PASSWORD) {
      throw new ApiError({
        status: 401,
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password. Use demo password "Password123".',
      });
    }

    if (user.status === 'suspended') {
      throw new ApiError({
        status: 403,
        code: 'ACCOUNT_SUSPENDED',
        message: 'This account has been suspended by an administrator.',
      });
    }

    user.lastActiveAt = new Date().toISOString();
    const token = `mock_jwt_${user.role}_${user._id}_${Date.now()}`;
    return { user: { ...user }, token };
  },

  async register({ name, email, password, role }) {
    await mockDb.delay(350, 650);

    // Backend-style guard: never allow admin registration from public form
    if (role !== ROLES.BUYER && role !== ROLES.SELLER) {
      throw new ApiError({
        status: 403,
        code: 'FORBIDDEN_ROLE',
        message: 'Public registration only permits Buyer or Seller accounts.',
        fieldErrors: { role: 'Invalid account type selected.' },
      });
    }

    const normalized = String(email || '').trim().toLowerCase();
    const exists = mockDb.users.some((u) => u.email.toLowerCase() === normalized);
    if (exists) {
      throw new ApiError({
        status: 409,
        code: 'EMAIL_EXISTS',
        message: 'An account with this email already exists.',
        fieldErrors: { email: 'Email is already registered.' },
      });
    }

    if (!password || password.length < 8) {
      throw new ApiError({
        status: 400,
        code: 'WEAK_PASSWORD',
        message: 'Password does not meet security requirements.',
        fieldErrors: { password: 'Password must be at least 8 characters.' },
      });
    }

    const now = new Date().toISOString();
    const newUser = {
      _id: mockDb.nextId('u'),
      name: String(name).trim(),
      email: normalized,
      role,
      status: 'active',
      avatarUrl: null,
      phone: '',
      city: 'Bengaluru',
      address: '',
      isVerified: role === ROLES.BUYER,
      rating: 5.0,
      itemsSold: 0,
      createdAt: now,
      lastActiveAt: now,
    };

    mockDb.users.unshift(newUser);
    mockDb.stats.activity.unshift({
      _id: mockDb.nextId('act'),
      type: 'signup',
      message: `${newUser.name} registered as a ${role}`,
      createdAt: now,
    });

    const token = `mock_jwt_${newUser.role}_${newUser._id}_${Date.now()}`;
    return { user: { ...newUser }, token };
  },

  async me() {
    await mockDb.delay(120, 220);
    const current = storage.getUser();
    if (!current?._id) {
      throw new ApiError({ status: 401, code: 'UNAUTHORIZED', message: 'Not authenticated.' });
    }
    const found = mockDb.users.find((u) => u._id === current._id);
    if (!found || found.status === 'suspended') {
      throw new ApiError({ status: 401, code: 'UNAUTHORIZED', message: 'Session invalid.' });
    }
    return { user: { ...found } };
  },

  async logout() {
    await mockDb.delay(80, 150);
    return { success: true };
  },
};
