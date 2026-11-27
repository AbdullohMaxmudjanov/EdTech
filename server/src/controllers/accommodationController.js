import crypto from 'node:crypto';
import Dormitory from '../models/Dormitory.js';
import Room from '../models/Room.js';
import RoomReservation from '../models/RoomReservation.js';
import Student from '../models/Student.js';
import Payment from '../models/Payment.js';
import { ApiError, asyncHandler, created, ok, noContent } from '../utils/api.js';
import { listDocuments, assertObjectId } from '../utils/query.js';
import { crud } from './crudFactory.js';
import { createReservation, setReservationStatus, reconcileRoom } from '../services/reservationService.js';
import { notify } from '../services/notify.js';
import { ROLES } from '../constants.js';

const isAdmin = (u) => u?.role === ROLES.ADMIN;
const isDormManager = (u) => u?.role === ROLES.DORMITORY_MANAGER || isAdmin(u);
const studentFor = async (userId) => {
  const student = await Student.findOne({ user: userId });
  if (!student) throw new ApiError(403, 'Complete your student profile first');
  return student;
};

const assertDormAccess = async (req, dormitoryId) => {
  if (!isDormManager(req.user)) throw new ApiError(403, 'Only accommodation staff can manage dormitories');
  if (isAdmin(req.user)) return;
  const dorm = await Dormitory.findById(assertObjectId(dormitoryId));
  if (!dorm) throw new ApiError(404, 'Dormitory not found');
  if (String(dorm.manager) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only manage dormitories assigned to you');
  }
};

/* ---------- Dormitories ---------- */
const baseDormitories = crud(Dormitory, {
  populate: [
    { path: 'university', select: 'name shortName country city' },
    { path: 'campus', select: 'name city' },
    { path: 'manager', select: 'name email' },
  ],
  listOptions: {
    searchFields: ['name', 'description', 'address'],
    filterFields: ['university', 'campus', 'manager', 'isActive'],
    defaultSort: 'name',
  },
});

export const dormitories = {
  ...baseDormitories,
  get: asyncHandler(async (req, res) => {
    const dorm = await Dormitory.findById(assertObjectId(req.params.id))
      .populate('university campus manager')
      .lean();
    if (!dorm) throw new ApiError(404, 'Dormitory not found');
    const rooms = await Room.find({ dormitory: dorm._id }).lean();
    const available = rooms.filter((r) => r.isActive && r.occupied < r.capacity).length;
    ok(res, { ...dorm, rooms, roomCount: rooms.length, availableRooms: available });
  }),
  create: asyncHandler(async (req, res) => {
    if (!isDormManager(req.user)) throw new ApiError(403, 'Only accommodation staff can create dormitories');
    const body = req.validated.body;
    if (req.user.role === ROLES.DORMITORY_MANAGER) body.manager = req.user._id;
    return baseDormitories.create({ ...req, validated: { body } }, res);
  }),
  update: asyncHandler(async (req, res) => {
    await assertDormAccess(req, req.params.id);
    return baseDormitories.update(req, res);
  }),
  remove: asyncHandler(async (req, res) => {
    await assertDormAccess(req, req.params.id);
    const rooms = await Room.find({ dormitory: req.params.id });
    for (const room of rooms) await reconcileRoom(room._id);
    const active = await RoomReservation.countDocuments({ dormitory: req.params.id, status: { $in: ['pending', 'approved'] } });
    if (active) throw new ApiError(409, 'This dormitory has active reservations and cannot be deleted');
    await Room.deleteMany({ dormitory: req.params.id });
    return baseDormitories.remove(req, res);
  }),
};

/* ---------- Rooms ---------- */
const baseRooms = crud(Room, {
  populate: [{ path: 'dormitory', select: 'name university campus' }],
  listOptions: {
    searchFields: ['roomNumber', 'description'],
    filterFields: ['dormitory', 'type', 'isActive'],
    rangeFields: ['pricePerMonth', 'capacity'],
    defaultSort: 'pricePerMonth',
  },
});

export const rooms = {
  ...baseRooms,
  list: asyncHandler(async (req, res) => {
    const { items, meta } = await listDocuments(Room, req.query, {
      searchFields: ['roomNumber', 'description'],
      filterFields: ['dormitory', 'type', 'isActive'],
      rangeFields: ['pricePerMonth', 'capacity'],
      defaultSort: 'pricePerMonth',
      populate: [{ path: 'dormitory', select: 'name university campus' }],
    });
    const data = req.query.availableOnly === 'true'
      ? items.filter((r) => r.occupied < r.capacity)
      : items;
    ok(res, data, undefined, meta);
  }),
  create: asyncHandler(async (req, res) => {
    await assertDormAccess(req, req.validated.body.dormitory);
    return baseRooms.create(req, res);
  }),
  update: asyncHandler(async (req, res) => {
    const room = await Room.findById(assertObjectId(req.params.id));
    if (!room) throw new ApiError(404, 'Room not found');
    await assertDormAccess(req, room.dormitory);
    Object.assign(room, req.validated.body);
    await room.save();
    await reconcileRoom(room._id);
    ok(res, await Room.findById(room._id).populate('dormitory'), 'Room updated');
  }),
  remove: asyncHandler(async (req, res) => {
    const room = await Room.findById(assertObjectId(req.params.id));
    if (!room) throw new ApiError(404, 'Room not found');
    await assertDormAccess(req, room.dormitory);
    const active = await RoomReservation.countDocuments({ room: room._id, status: { $in: ['pending', 'approved'] } });
    if (active) throw new ApiError(409, 'Cancel active reservations before removing this room');
    return baseRooms.remove(req, res);
  }),
};

/* ---------- Reservations ---------- */
const RESERVATION_POPULATE = [
  { path: 'student', populate: { path: 'user', select: 'name email avatar' } },
  { path: 'room', select: 'roomNumber type capacity occupied pricePerMonth images' },
  { path: 'dormitory', select: 'name university campus' },
];

export const reservations = {
  create: asyncHandler(async (req, res) => {
    const student = await studentFor(req.user._id);
    const reservation = await createReservation({ ...req.validated.body, student: student._id, user: req.user._id });
    await notify(req.user._id, 'Accommodation request received', 'Your reservation request is awaiting review', 'accommodation', '/dashboard/student');
    created(res, reservation, 'Reservation request submitted');
  }),

  list: asyncHandler(async (req, res) => {
    const filter = {};
    if (req.user.role === ROLES.STUDENT) {
      const student = await studentFor(req.user._id);
      filter.student = student._id;
    } else if (req.user.role === ROLES.DORMITORY_MANAGER) {
      const managed = await Dormitory.find({ manager: req.user._id }).select('_id');
      filter.dormitory = { $in: managed.map((d) => d._id) };
    }
    if (req.query.status) filter.status = req.query.status;
    if (req.query.dormitory) filter.dormitory = req.query.dormitory;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Number(req.query.limit) || 12);
    const [items, total] = await Promise.all([
      RoomReservation.find(filter).populate(RESERVATION_POPULATE).sort('-createdAt').skip((page - 1) * limit).limit(limit).lean(),
      RoomReservation.countDocuments(filter),
    ]);
    ok(res, items, undefined, { page, limit, total, pages: Math.ceil(total / limit) || 0, hasNext: page * limit < total, hasPrev: page > 1 });
  }),

  get: asyncHandler(async (req, res) => {
    const reservation = await RoomReservation.findById(assertObjectId(req.params.id)).populate(RESERVATION_POPULATE).lean();
    if (!reservation) throw new ApiError(404, 'Reservation not found');
    let owned = false;
    if (!isDormManager(req.user)) {
      const student = await studentFor(req.user._id);
      owned = String(reservation.student?._id || reservation.student) === String(student._id);
      if (!owned) throw new ApiError(403, 'You cannot view this reservation');
    }
    ok(res, reservation);
  }),

  status: asyncHandler(async (req, res) => {
    const reservation = await RoomReservation.findById(assertObjectId(req.params.id));
    if (!reservation) throw new ApiError(404, 'Reservation not found');
    await assertDormAccess(req, reservation.dormitory);
    const previous = reservation.status;
    const updated = await setReservationStatus(reservation, req.validated.body.status, { reviewer: req.user._id, note: req.validated.body.reviewNote });
    if (updated.status === 'approved' && previous !== 'approved') {
      const exists = await Payment.exists({ relatedReservation: updated._id });
      if (!exists) {
        await Payment.create({
          student: updated.student,
          type: 'accommodation',
          reference: `SIM-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
          amount: updated.totalAmount,
          currency: updated.currency,
          status: 'pending',
          method: 'simulated_bank_transfer',
          simulated: true,
          description: 'Simulated accommodation invoice — no real payment was made',
          relatedReservation: updated._id,
        });
      }
      const studentUser = await Student.findById(updated.student).select('user');
      await notify(studentUser?.user, 'Accommodation approved', 'Your room reservation has been approved', 'accommodation', '/dashboard/student');
    }
    ok(res, updated, 'Reservation status updated');
  }),

  cancel: asyncHandler(async (req, res) => {
    const reservation = await RoomReservation.findById(assertObjectId(req.params.id));
    if (!reservation) throw new ApiError(404, 'Reservation not found');
    if (!isDormManager(req.user)) {
      const student = await studentFor(req.user._id);
      if (String(reservation.student) !== String(student._id)) throw new ApiError(403, 'You cannot cancel this reservation');
      if (!['pending', 'approved'].includes(reservation.status)) throw new ApiError(400, 'This reservation cannot be cancelled');
    }
    const updated = await setReservationStatus(reservation, 'cancelled', { reviewer: req.user._id });
    ok(res, updated, 'Reservation cancelled; room capacity was restored');
  }),

  remove: asyncHandler(async (req, res) => {
    if (!isAdmin(req.user)) throw new ApiError(403, 'Only administrators can delete reservation records');
    const reservation = await RoomReservation.findByIdAndDelete(assertObjectId(req.params.id));
    if (!reservation) throw new ApiError(404, 'Reservation not found');
    if (reservation.status === 'approved') await reconcileRoom(reservation.room);
    await Payment.deleteMany({ relatedReservation: reservation._id });
    noContent(res);
  }),

  stats: asyncHandler(async (req, res) => {
    const [total, pending, approved, cancelled] = await Promise.all([
      RoomReservation.countDocuments(),
      RoomReservation.countDocuments({ status: 'pending' }),
      RoomReservation.countDocuments({ status: 'approved' }),
      RoomReservation.countDocuments({ status: 'cancelled' }),
    ]);
    const [rooms, capacity, occupied] = await Promise.all([
      Room.countDocuments(),
      Room.aggregate([{ $group: { _id: null, total: { $sum: '$capacity' } } }]),
      Room.aggregate([{ $group: { _id: null, total: { $sum: '$occupied' } } }]),
    ]);
    ok(res, {
      total, pending, approved, cancelled, rooms,
      capacity: capacity[0]?.total || 0,
      occupied: occupied[0]?.total || 0,
      availableRooms: await Room.countDocuments({ $expr: { $lt: ['$occupied', '$capacity'] } }),
    });
  }),
};
