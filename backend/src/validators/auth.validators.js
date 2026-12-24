import { body } from 'express-validator';

const emailRule = body('email')
  .exists({ checkFalsy: true })
  .withMessage('Email is required.')
  .bail()
  .isString()
  .withMessage('Email must be text.')
  .bail()
  .trim()
  .toLowerCase()
  .isEmail()
  .withMessage('Enter a valid email address.')
  .bail()
  .isLength({ max: 120 })
  .withMessage('Email cannot exceed 120 characters.');

export const registerValidators = [
  body('name')
    .exists({ checkFalsy: true })
    .withMessage('Name is required.')
    .bail()
    .isString()
    .withMessage('Name must be text.')
    .bail()
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage('Name must be between 2 and 60 characters.'),
  emailRule,
  body('password')
    .exists({ checkFalsy: true })
    .withMessage('Password is required.')
    .bail()
    .isString()
    .withMessage('Password must be text.')
    .bail()
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must be between 8 and 72 characters.')
    .bail()
    .matches(/[A-Za-z]/)
    .withMessage('Password must include at least one letter.')
    .bail()
    .matches(/\d/)
    .withMessage('Password must include at least one number.'),
];

export const loginValidators = [
  emailRule,
  body('password')
    .exists({ checkFalsy: true })
    .withMessage('Password is required.')
    .bail()
    .isString()
    .withMessage('Password must be text.'),
];
