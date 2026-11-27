import Room from '../models/Room.js';
import RoomReservation from '../models/RoomReservation.js';
import { ApiError } from '../utils/api.js';

const ACTIVE = ['pending', 'approved'];
const OCCUPYING = ['approved'];

/**
 * Capacity is enforced with a single conditional atomic update. Two concurrent
 * approvals can never both succeed when only one bed is left.
 */
async function occupyRoom(roomId) {
  const room = await Room.findOneAndUpdate(
    { _id: roomId, isActive: true, $expr: { $lt: ['$occupied', '$capacity'] } },
    { $inc: { occupied: 1 } },
    { new: true }
  );
  if (!room) {
    throw new ApiError(409, 'This room has no available capacity. Choose another room.');
  }
  return room;
}

async function releaseRoom(roomId) {
  await Room.updateOne(
    { _id: roomId, occupied: { $gt: 0 } },
    { $inc: { occupied: -1 } }
  );
}

export async function assertNoDuplicate(studentId, roomId, excludeId) {
  const query = { student: studentId, room: roomId, status: { $in: ACTIVE } };
  if (excludeId) query._id = { $ne: excludeId };
  const existing = await RoomReservation.exists(query);
  if (existing) throw new ApiError(409, 'You already have an active reservation for this room');
}

export async function createReservation({ student, room, checkIn, durationMonths, notes, user }) {
  await assertNoDuplicate(student, room);
  const roomDoc = await Room.findById(room);
  if (!roomDoc || !roomDoc.isActive) throw new ApiError(404, 'Room is not available');
  // No overbooking: pending requests also hold a place. Capacity is checked again
  // atomically when a manager approves the reservation.
  const active = await RoomReservation.countDocuments({ room: roomDoc._id, status: { $in: ACTIVE } });
  if (active >= roomDoc.capacity) {
    throw new ApiError(409, 'This room has no available capacity. Choose another room.');
  }
  const totalAmount = roomDoc.pricePerMonth * durationMonths;

  try {
    const reservation = await RoomReservation.create({
      student,
      room,
      dormitory: roomDoc.dormitory,
      checkIn,
      durationMonths,
      notes,
      totalAmount,
      currency: roomDoc.currency,
      status: 'pending',
      paymentStatus: 'pending',
      simulatedPayment: true,
    });
    return reservation;
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(409, 'You already have an active reservation for this room');
    }
    throw error;
  }
}

export async function setReservationStatus(reservation, status, { reviewer, note } = {}) {
  if (reservation.status === status) return reservation;
  const wasOccupying = OCCUPYING.includes(reservation.status);
  const willOccupy = OCCUPYING.includes(status);

  if (willOccupy && !wasOccupying) {
    await assertNoDuplicate(reservation.student, reservation.room, reservation._id);
    await occupyRoom(reservation.room);
  } else if (wasOccupying && !willOccupy) {
    await releaseRoom(reservation.room);
  }

  reservation.status = status;
  reservation.reviewedBy = reviewer || undefined;
  reservation.reviewedAt = new Date();
  if (note) reservation.notes = `${reservation.notes || ''}\nManager note: ${note}`.trim();
  try {
    await reservation.save();
  } catch (error) {
    // Roll back the counter if persistence fails.
    if (willOccupy && !wasOccupying) await releaseRoom(reservation.room);
    if (wasOccupying && !willOccupy) await occupyRoom(reservation.room).catch(() => {});
    if (error.code === 11000) throw new ApiError(409, 'This student already holds an active reservation for the room');
    throw error;
  }
  return reservation;
}

/** Keeps counters correct if a room's capacity is edited or a room is removed. */
export async function reconcileRoom(roomId) {
  const [room, count] = await Promise.all([
    Room.findById(roomId),
    RoomReservation.countDocuments({ room: roomId, status: 'approved' }),
  ]);
  if (!room) return;
  room.occupied = Math.min(count, room.capacity);
  await room.save();
}
