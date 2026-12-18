const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, trim: true, lowercase: true, unique: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  brandName: {type:String, default:'Studio Bloom', maxlength:80},
  brandColor: {type:String, default:'#6d28d9', match:/^#[0-9a-f]{6}$/i},
  brandFont: {type:String, enum:['Arial','Georgia','Courier New'], default:'Arial'}
}, { timestamps: true, collection: 'canva_users' });
module.exports = mongoose.model('User', userSchema);
