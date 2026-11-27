import { ApiError, asyncHandler, created, ok, noContent } from '../utils/api.js';
import { listDocuments, assertObjectId } from '../utils/query.js';

/**
 * Reusable CRUD implementation with search, filtering, sorting and pagination.
 * Controllers can override any handler to add ownership/business rules.
 */
export function crud(Model, options = {}) {
  const {
    listOptions = {},
    populate = [],
    mapCreate = (body) => body,
    mapUpdate = (body) => body,
    notFoundMessage = 'Record not found',
  } = options;

  const find = (id) => {
    let q = Model.findById(assertObjectId(id, notFoundMessage));
    for (const p of populate) q = q.populate(p);
    return q;
  };

  return {
    list: asyncHandler(async (req, res) => {
      const { items, meta } = await listDocuments(Model, req.query, {
        ...listOptions,
        populate,
      });
      ok(res, items, undefined, meta);
    }),

    get: asyncHandler(async (req, res) => {
      const doc = await find(req.params.id).lean();
      if (!doc) throw new ApiError(404, notFoundMessage);
      ok(res, doc);
    }),

    create: asyncHandler(async (req, res) => {
      const body = req.validated?.body || req.body;
      const doc = await Model.create(mapCreate(body, req));
      let result = doc;
      for (const p of populate) await result.populate(p);
      created(res, result, options.createMessage);
    }),

    update: asyncHandler(async (req, res) => {
      const body = req.validated?.body || req.body;
      const doc = await find(req.params.id);
      if (!doc) throw new ApiError(404, notFoundMessage);
      const patch = mapUpdate(body, req, doc);
      Object.assign(doc, patch);
      await doc.save();
      ok(res, doc, options.updateMessage || 'Updated successfully');
    }),

    remove: asyncHandler(async (req, res) => {
      const doc = await Model.findByIdAndDelete(assertObjectId(req.params.id, notFoundMessage));
      if (!doc) throw new ApiError(404, notFoundMessage);
      noContent(res);
    }),
  };
}
