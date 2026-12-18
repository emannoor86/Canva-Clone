const mongoose = require('mongoose');
const contentSchema = require('./contentSchema');
const designSchema = new mongoose.Schema({
  owner:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},
  title:{type:String,required:true,trim:true,maxlength:100},
  template:{type:mongoose.Schema.Types.ObjectId,ref:'Template',default:null},
  content:{type:contentSchema,required:true}
}, {timestamps:true,collection:'canva_designs'});
designSchema.index({owner:1,updatedAt:-1});
module.exports = mongoose.model('Design', designSchema);
