export const ROLES = {
  GUEST: 'guest',
  STUDENT: 'student',
  TEACHER: 'teacher',
  ADMIN: 'admin',
  DORMITORY_MANAGER: 'dormitory_manager',
  ADMISSION_MANAGER: 'admission_manager',
};

export const ROLE_LIST = Object.values(ROLES);

export const ADMIN_ROLES = [ROLES.ADMIN];
export const STAFF_ROLES = [ROLES.ADMIN, ROLES.TEACHER, ROLES.DORMITORY_MANAGER, ROLES.ADMISSION_MANAGER];

export const ROOM_TYPES = ['single', 'double', 'triple', 'quad'];
export const APPLICATION_STATUSES = ['pending', 'under_review', 'approved', 'rejected'];
export const RESERVATION_STATUSES = ['pending', 'approved', 'rejected', 'cancelled', 'completed'];
export const PAYMENT_STATUSES = ['pending', 'paid', 'overdue', 'refunded'];
export const LANGUAGES = ['en', 'uz', 'ru'];
