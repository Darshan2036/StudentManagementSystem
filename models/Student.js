const mongoose = require('mongoose');

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const MOBILE_REGEX = /^\d{10}$/;
const ALLOWED_YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required.'],
      trim: true,
      minlength: [2, 'Name must be between 2 and 100 characters.'],
      maxlength: [100, 'Name must be between 2 and 100 characters.']
    },
    email: {
      type: String,
      required: [true, 'Email address is required.'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [EMAIL_REGEX, 'Please enter a valid email address (e.g., student@example.com).']
    },
    mobile: {
      type: String,
      required: [true, 'Mobile number is required.'],
      trim: true,
      set: (value) => (typeof value === 'string' || typeof value === 'number' ? String(value).replace(/[\s-]/g, '') : value),
      match: [MOBILE_REGEX, 'Mobile number must be a valid 10-digit number.']
    },
    department: {
      type: String,
      required: [true, 'Department is required.'],
      trim: true,
      minlength: [2, 'Department must be between 2 and 80 characters.'],
      maxlength: [80, 'Department must be between 2 and 80 characters.']
    },
    year: {
      type: String,
      required: [true, 'Academic year is required.'],
      enum: {
        values: ALLOWED_YEARS,
        message: 'Year must be 1st Year, 2nd Year, 3rd Year, or 4th Year.'
      }
    }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      }
    },
    toObject: {
      virtuals: true,
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      }
    }
  }
);

const Student = mongoose.model('Student', studentSchema);

module.exports = Student;
module.exports.ALLOWED_YEARS = ALLOWED_YEARS;
