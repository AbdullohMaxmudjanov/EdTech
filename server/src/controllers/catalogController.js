import University from '../models/University.js';
import Campus from '../models/Campus.js';
import Program from '../models/Program.js';
import Facility from '../models/Facility.js';
import MealPlan from '../models/MealPlan.js';
import Club from '../models/Club.js';
import Event from '../models/Event.js';
import { crud } from './crudFactory.js';

export const universities = crud(University, {
  listOptions: {
    searchFields: ['name', 'shortName', 'country', 'city', 'description'],
    filterFields: ['country', 'city', 'isActive'],
    defaultSort: 'name',
  },
});

export const campuses = crud(Campus, {
  populate: [{ path: 'university', select: 'name shortName country city' }],
  listOptions: {
    searchFields: ['name', 'city', 'address'],
    filterFields: ['university', 'city', 'isActive'],
    defaultSort: 'name',
  },
});

export const programs = crud(Program, {
  populate: [
    { path: 'university', select: 'name shortName country city' },
    { path: 'campus', select: 'name city' },
  ],
  listOptions: {
    searchFields: ['name', 'field', 'description'],
    filterFields: ['university', 'degree', 'language', 'campus', 'isActive'],
    rangeFields: ['tuitionPerYear'],
    defaultSort: 'name',
  },
});

export const facilities = crud(Facility, {
  populate: [{ path: 'university', select: 'name shortName' }, { path: 'campus', select: 'name city' }],
  listOptions: {
    searchFields: ['name', 'description', 'location'],
    filterFields: ['type', 'university', 'campus', 'isActive'],
    defaultSort: 'name',
  },
});

export const mealPlans = crud(MealPlan, {
  populate: [{ path: 'facility', select: 'name type' }, { path: 'university', select: 'name shortName' }],
  listOptions: {
    searchFields: ['name', 'description'],
    filterFields: ['university', 'facility', 'isActive'],
    rangeFields: ['pricePerMonth'],
    defaultSort: 'pricePerMonth',
  },
});

export const clubs = crud(Club, {
  populate: [{ path: 'university', select: 'name shortName' }],
  listOptions: {
    searchFields: ['name', 'description'],
    filterFields: ['category', 'university', 'isActive'],
    defaultSort: 'name',
  },
});

export const events = crud(Event, {
  populate: [{ path: 'university', select: 'name shortName' }, { path: 'campus', select: 'name city' }],
  listOptions: {
    searchFields: ['title', 'description', 'location'],
    filterFields: ['type', 'university', 'campus', 'isPublic'],
    dateFields: ['start'],
    defaultSort: 'start',
  },
});
