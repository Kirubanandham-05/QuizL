const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true, minlength: 3 },
  email:    { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  avatar:   { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },

  // Learning stats
  totalQuizzes:   { type: Number, default: 0 },
  totalCorrect:   { type: Number, default: 0 },
  totalQuestions: { type: Number, default: 0 },
  xp:             { type: Number, default: 0 },
  streak:         { type: Number, default: 0 },
  lastActive:     { type: Date, default: Date.now },

  // Per-language stats
  languageStats: [{
    language:       String,
    quizzesTaken:   { type: Number, default: 0 },
    correctAnswers: { type: Number, default: 0 },
    totalAnswers:   { type: Number, default: 0 },
    bestScore:      { type: Number, default: 0 },
    level:          { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'], default: 'Beginner' }
  }]
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', userSchema);
