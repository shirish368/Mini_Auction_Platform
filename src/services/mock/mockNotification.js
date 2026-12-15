// SIMULATION ONLY: replaced by backend logic. Do not rely on this for correctness.
import { mockDb } from './mockDb';

export const mockNotificationService = {
  async list() {
    await mockDb.delay(140, 260);
    const current = mockDb.getCurrentUser();
    if (!current) return { items: [] };
    const items = mockDb.notifications
      .filter((n) => n.user === current._id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return { items };
  },

  async markRead(id) {
    await mockDb.delay(100, 180);
    const item = mockDb.notifications.find((n) => n._id === id);
    if (item) item.isRead = true;
    return { success: true };
  },

  async markAllRead() {
    await mockDb.delay(120, 220);
    const current = mockDb.getCurrentUser();
    if (current) {
      for (const n of mockDb.notifications) {
        if (n.user === current._id) n.isRead = true;
      }
    }
    return { success: true };
  },
};
