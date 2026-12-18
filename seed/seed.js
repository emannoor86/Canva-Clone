require('dotenv').config({quiet:true});
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Template = require('../models/templateModel');
const templates = require('./templates');

async function seedTemplates() {
  await Template.init();
  const result = await Template.bulkWrite(templates.map(template => ({
    updateOne: {filter:{slug:template.slug},update:{$setOnInsert:template},upsert:true}
  })));
  return result.upsertedCount;
}
if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      console.log('New templates inserted:', await seedTemplates());
      console.log('Total seeded templates:', templates.length);
    } catch (error) { console.error('Seed failed:', error.message); process.exitCode=1; }
    finally { await mongoose.disconnect(); }
  })();
}
module.exports=seedTemplates;
