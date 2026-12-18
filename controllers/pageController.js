const Template=require('../models/templateModel');
const {render}=require('../utils/view');
const {listTemplates}=require('../utils/cards');
async function home(req,res){
 const templates=await Template.find({featured:true}).sort({_id:1}).limit(4).lean();
 render(req,res,'index.html',{FEATURED:listTemplates(templates,'h-48',true)});
}
function ai(req,res){render(req,res,'ai.html');}
module.exports={home,ai};
