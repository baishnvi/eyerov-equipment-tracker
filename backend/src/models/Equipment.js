import mongoose from 'mongoose';

export const EQUIPMENT_STATUSES = Object.freeze(['Available', 'In Use', 'Maintenance']);

export const EQUIPMENT_TYPES = Object.freeze([
  'ROV System',
  'Thruster',
  'Camera',
  'Lighting',
  'Sonar',
  'Sensor',
  'Manipulator',
  'Tether & Umbilical',
  'Power Unit',
  'Other',
]);

function transformDocument(_doc, ret) {
  ret.id = String(ret._id);
  delete ret._id;
  return ret;
}

const equipmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Equipment name is required.'],
      trim: true,
      minlength: [2, 'Equipment name must be at least 2 characters long.'],
      maxlength: [80, 'Equipment name cannot exceed 80 characters.'],
    },
    type: {
      type: String,
      required: [true, 'Equipment type is required.'],
      enum: {
        values: EQUIPMENT_TYPES,
        message: 'Equipment type is not supported.',
      },
    },
    status: {
      type: String,
      enum: {
        values: EQUIPMENT_STATUSES,
        message: 'Status must be Available, In Use, or Maintenance.',
      },
      default: 'Available',
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: { transform: transformDocument },
    toObject: { transform: transformDocument },
  },
);

equipmentSchema.index({ createdAt: -1 });
equipmentSchema.index({ type: 1, status: 1 });

export const Equipment = mongoose.model('Equipment', equipmentSchema);
