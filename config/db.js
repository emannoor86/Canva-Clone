const mongoose = require('mongoose');

// One connection per application, reused by every Mongoose model.
async function connectDB(uri = process.env.MONGO_URI) {
  if (!uri || !/^mongodb(\+srv)?:\/\//.test(uri)) {
    throw new Error('Set a valid MONGO_URI in .env (see README).');
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log('MongoDB connected.');
  return mongoose.connection;
}
module.exports = connectDB;
