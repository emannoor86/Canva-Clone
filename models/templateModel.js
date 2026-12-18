const mongoose = require('mongoose');
const contentSchema = require('./contentSchema');
const { CATEGORIES } = require('../utils/helpers');
const templateSchema = new mongoose.Schema({
  slug:{type:String,required:true,unique:true}, title:{type:String,required:true,maxlength:100},
  description:{type:String,required:true,maxlength:300},
  category:{type:String,required:true,enum:Object.keys(CATEGORIES)},
  image:{type:String,default:''}, featured:{type:Boolean,default:false},
  content:{type:contentSchema,required:true}
}, {timestamps:true,collection:'canva_templates'});
module.exports = mongoose.model('Template', templateSchema);
