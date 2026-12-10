import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/store.js';

const router = Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const notifications = await listNotifications(req.user.uid);
    const unreadCount = notifications.filter((n) => !n.read).length;
    res.json({ notifications, unreadCount });
  } catch (err) {
    next(err);
  }
});

router.post('/read-all', requireAuth, async (req, res, next) => {
  try {
    const result = await markAllNotificationsRead(req.user.uid);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/:id/read', requireAuth, async (req, res, next) => {
  try {
    const updated = await markNotificationRead(req.params.id, req.user.uid);
    if (!updated) return res.status(404).json({ error: 'Notification not found.' });
    res.json({ notification: updated });
  } catch (err) {
    next(err);
  }
});

export default router;
