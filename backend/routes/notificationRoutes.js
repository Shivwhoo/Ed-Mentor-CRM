import express from 'express';
import { Notification } from '../models/index.js';
import { protect } from '../middlewares/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const notifications = await Notification.find({
      $or: [
        { userId: req.user._id },
        { role: req.user.role }
      ]
    }).sort({ createdAt: -1 });

    const formatted = notifications.map(n => {
      const obj = n.toObject();
      return { ...obj, id: obj._id };
    });

    res.status(200).json({ success: true, data: formatted });
  } catch (error) {
    console.error('Fetch notifications error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving notifications' });
  }
});

router.put('/:id/read', async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    notification.isRead = true;
    await notification.save();

    const formatted = notification.toObject();
    formatted.id = formatted._id;

    res.status(200).json({ success: true, data: formatted });
  } catch (error) {
    console.error('Mark read error:', error);
    res.status(500).json({ success: false, message: 'Server error updating notification status' });
  }
});

export default router;
