import { ApiError } from './api.js';

const isObjectId = (v) => /^[0-9a-fA-F]{24}$/.test(v);

/**
 * Shared list query builder: search, filtering, sorting and pagination.
 * `q` searches all configured text fields; any allowed filter key can be used
 * as a query parameter, e.g. ?status=approved&type=single&sort=-pricePerMonth
 */
export function buildQuery(query, options = {}) {
  const {
    searchFields = [],
    filterFields = [],
    rangeFields = [],
    defaultSort = '-createdAt',
    maxLimit = 100,
  } = options;

  const filter = {};
  const search = String(query.q || '').trim();
  if (search && searchFields.length) {
    filter.$or = searchFields.map((field) => ({
      [field]: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' },
    }));
  }

  for (const field of filterFields) {
    const value = query[field];
    if (value === undefined || value === '' || value === 'all') continue;
    const values = String(value).split(',').map((v) => v.trim());
    if (values.length > 1) filter[field] = { $in: values };
    else if (values[0] === 'true') filter[field] = true;
    else if (values[0] === 'false') filter[field] = false;
    else if (isObjectId(values[0]) || /^-?\d+(\.\d+)?$/.test(values[0])) filter[field] = values[0];
    else filter[field] = { $regex: values[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  }

  for (const field of rangeFields) {
    if (query[`min${field}`] !== undefined) {
      filter[field] = { ...(filter[field] || {}), $gte: Number(query[`min${field}`]) };
    }
    if (query[`max${field}`] !== undefined) {
      filter[field] = { ...(filter[field] || {}), $lte: Number(query[`max${field}`]) };
    }
  }

  for (const field of options.dateFields || []) {
    if (query[`${field}From`]) {
      const d = new Date(query[`${field}From`]);
      if (!Number.isNaN(d.getTime())) filter[field] = { ...(filter[field] || {}), $gte: d };
    }
    if (query[`${field}To`]) {
      const d = new Date(query[`${field}To`]);
      if (!Number.isNaN(d.getTime())) filter[field] = { ...(filter[field] || {}), $lte: d };
    }
  }

  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(maxLimit, Math.max(1, parseInt(query.limit, 10) || 12));
  const sort = String(query.sort || defaultSort)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .join(' ');

  return { filter, page, limit, skip: (page - 1) * limit, sort };
}

export async function listDocuments(Model, query, options = {}) {
  const { filter, page, limit, skip, sort } = buildQuery(query, options);
  const findQuery = Model.find(filter).sort(sort).skip(skip).limit(limit);
  if (options.populate) {
    for (const p of options.populate) findQuery.populate(p);
  }
  if (options.select) findQuery.select(options.select);
  const [items, total] = await Promise.all([
    findQuery.lean(),
    Model.countDocuments(filter),
  ]);
  return {
    items,
    meta: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 0,
      hasNext: page * limit < total,
      hasPrev: page > 1,
    },
  };
}

export function assertObjectId(id, label = 'id') {
  if (!isObjectId(String(id))) throw new ApiError(400, `Invalid ${label}`);
  return String(id);
}
