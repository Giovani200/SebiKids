import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
    trim: true,
  },
  lastName: {
    type: String,
    required: true,
    trim: true,
  },
  age: {
    type: Number,
    required: true,
    min: 4,
    max: 120,
  },

  avatar: {
    type: String,
    default: "", // ou une URL par défaut
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  parentEmail: {
    type: String,
    required: function () {
      return this.age < 13;
    },
    lowercase: true,
  },
  isActivated: {
    type: Boolean,
    default: false,
  },
  activationTokenHash: {
    type: String,
    index: true,
    select: false,
  },
  activationExpiresAt: {
    type: Date,
  },
  password: {
    type: String,
    required: true,
    select: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  resetPasswordToken: {
    type: String,
    index: true,
    select: false,
  },
  resetPasswordExpires: {
    type: Date
  },
  isAdmin: {
    type: Boolean,
    default: false
  }
});

userSchema.index({ isAdmin: 1 }, { unique: true, partialFilterExpression: { isAdmin: true } });

module.exports = mongoose.models.User || mongoose.model('User', userSchema);

