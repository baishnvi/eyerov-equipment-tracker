import { EQUIPMENT_STATUSES, EQUIPMENT_TYPES } from '../constants/equipment.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEquipmentForm(values) {
  const errors = {};
  const name = (values.name || '').trim();

  if (!name) {
    errors.name = 'Equipment name is required.';
  } else if (name.length < 2) {
    errors.name = 'Equipment name must be at least 2 characters long.';
  } else if (name.length > 80) {
    errors.name = 'Equipment name cannot exceed 80 characters.';
  }

  if (!EQUIPMENT_TYPES.includes(values.type)) {
    errors.type = 'Choose a valid equipment type.';
  }

  if (!EQUIPMENT_STATUSES.includes(values.status)) {
    errors.status = 'Choose a valid equipment status.';
  }

  return errors;
}

export function validateLoginForm(values) {
  const errors = {};
  const email = (values.email || '').trim();

  if (!email) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!values.password) {
    errors.password = 'Password is required.';
  }

  return errors;
}

export function validateRegisterForm(values) {
  const errors = {};
  const name = (values.name || '').trim();
  const email = (values.email || '').trim();
  const password = values.password || '';

  if (!name) {
    errors.name = 'Full name is required.';
  } else if (name.length < 2) {
    errors.name = 'Name must be at least 2 characters long.';
  } else if (name.length > 60) {
    errors.name = 'Name cannot exceed 60 characters.';
  }

  if (!email) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.';
  } else if (password.length > 72) {
    errors.password = 'Password cannot exceed 72 characters.';
  } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.password = 'Use at least one letter and one number.';
  }

  return errors;
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}
