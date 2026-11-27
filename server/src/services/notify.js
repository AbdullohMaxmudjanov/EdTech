import Notification from '../models/Notification.js';

export async function notify(userId, title, message, type = 'info', link = '') {
  if (!userId) return null;
  try {
    return await Notification.create({ user: userId, title, message, type, link });
  } catch (error) {
    console.warn('[aurelia] notification skipped:', error.message);
    return null;
  }
}

export async function notifyMany(userIds, title, message, type = 'info', link = '') {
  return Promise.all(userIds.filter(Boolean).map((id) => notify(id, title, message, type, link)));
}
