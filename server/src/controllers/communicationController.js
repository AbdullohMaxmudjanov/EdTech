import Notification from '../models/Notification.js';
import Message from '../models/Message.js';
import User from '../models/User.js';
import Student from '../models/Student.js';
import { ApiError, asyncHandler, created, ok, noContent } from '../utils/api.js';
import { assertObjectId } from '../utils/query.js';
import { notify } from '../services/notify.js';

export const notifications = {
  list: asyncHandler(async (req, res) => {
    const filter = { user: req.user._id };
    if (req.query.isRead === 'true' || req.query.isRead === 'false') filter.isRead = req.query.isRead === 'true';
    const items = await Notification.find(filter).sort('-createdAt').limit(100).lean();
    ok(res, items);
  }),
  unreadCount: asyncHandler(async (req, res) => {
    ok(res, { count: await Notification.countDocuments({ user: req.user._id, isRead: false }) });
  }),
  markRead: asyncHandler(async (req, res) => {
    const notification = await Notification.findOne({ _id: assertObjectId(req.params.id), user: req.user._id });
    if (!notification) throw new ApiError(404, 'Notification not found');
    notification.isRead = true;
    await notification.save();
    ok(res, notification);
  }),
  markAllRead: asyncHandler(async (req, res) => {
    await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
    ok(res, null, 'All notifications marked as read');
  }),
  remove: asyncHandler(async (req, res) => {
    const result = await Notification.findOneAndDelete({ _id: assertObjectId(req.params.id), user: req.user._id });
    if (!result) throw new ApiError(404, 'Notification not found');
    noContent(res);
  }),
};

export const messages = {
  list: asyncHandler(async (req, res) => {
    const filter = { $or: [{ from: req.user._id }, { to: req.user._id }] };
    if (req.query.with) {
      filter.$or = [
        { from: req.user._id, to: req.query.with },
        { from: req.query.with, to: req.user._id },
      ];
    }
    const items = await Message.find(filter)
      .populate([{ path: 'from', select: 'name role avatar' }, { path: 'to', select: 'name role avatar' }])
      .sort('-createdAt').limit(100).lean();
    ok(res, items);
  }),
  contacts: asyncHandler(async (req, res) => {
    const sent = await Message.find({ from: req.user._id }).distinct('to');
    const received = await Message.find({ to: req.user._id }).distinct('from');
    const ids = [...new Set([...sent, ...received].map(String))];
    const users = await User.find({ _id: { $in: ids } }).select('name role avatar email');
    // Staff are always available as message recipients.
    const staff = await User.find({ role: { $in: ['admin', 'teacher', 'admission_manager', 'dormitory_manager'] } })
      .select('name role avatar email').limit(50);
    const merged = new Map([...staff, ...users].map((u) => [String(u._id), u]));
    ok(res, [...merged.values()].map((u) => ({ id: u._id, name: u.name, role: u.role, avatar: u.avatar, email: u.email })));
  }),
  send: asyncHandler(async (req, res) => {
    const { to, subject, body, attachmentUrl } = req.validated.body;
    const recipient = await User.findById(assertObjectId(to, 'Invalid recipient'));
    if (!recipient || !recipient.isActive) throw new ApiError(404, 'Recipient not found');
    const message = await Message.create({ from: req.user._id, to, subject, body, attachmentUrl });
    await notify(to, `New message: ${subject}`, body.slice(0, 140), 'info', `/dashboard/messages?with=${req.user._id}`);
    created(res, message, 'Message sent');
  }),
  markRead: asyncHandler(async (req, res) => {
    const message = await Message.findOne({ _id: assertObjectId(req.params.id), to: req.user._id });
    if (!message) throw new ApiError(404, 'Message not found');
    message.isRead = true;
    await message.save();
    ok(res, message);
  }),
  remove: asyncHandler(async (req, res) => {
    const message = await Message.findOneAndDelete({ _id: assertObjectId(req.params.id), from: req.user._id });
    if (!message) throw new ApiError(404, 'Message not found');
    noContent(res);
  }),
};

export const studentDirectory = asyncHandler(async (req, res) => {
  const students = await Student.find()
    .populate([{ path: 'user', select: 'name avatar' }, { path: 'university', select: 'name' }])
    .limit(200).lean();
  ok(res, students.map((s) => ({ id: s._id, name: s.user?.name, avatar: s.user?.avatar, studentId: s.studentId, university: s.university })));
});
