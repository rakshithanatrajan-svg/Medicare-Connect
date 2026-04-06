const { v4: uuidv4 } = require('uuid');

// Completely empty — all data created from real sign-ups and user actions only
const USERS = [];
const APPOINTMENTS = [];
const PRESCRIPTIONS = [];
const REMINDERS = [];
const REPORTS = [];
const MESSAGES = [];
const VITALS = [];
const CONTACTS = [];
const VOLUNTEERS = [];

module.exports = {
  USERS, APPOINTMENTS, PRESCRIPTIONS, REMINDERS,
  REPORTS, MESSAGES, VITALS, CONTACTS, VOLUNTEERS,
  uuidv4,
};