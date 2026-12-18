const mongoose = require('mongoose');
const elementSchema = new mongoose.Schema({
  id:{type:String,required:true}, type:{type:String,enum:['text','rectangle','circle'],required:true},
  x:{type:Number,required:true}, y:{type:Number,required:true}, width:{type:Number,required:true}, height:{type:Number,required:true},
  color:{type:String,required:true}, text:String, fontSize:Number, font:String, bold:Boolean
}, {_id:false});
module.exports = new mongoose.Schema({
  width:{type:Number,required:true}, height:{type:Number,required:true},
  background:{type:String,required:true}, elements:{type:[elementSchema],default:[]}
}, {_id:false});
