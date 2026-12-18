const Design=require('../models/designModel');
const Template=require('../models/templateModel');
const {render,button,csrfField}=require('../utils/view');
const {escapeHtml:h,safeJSON,validId,fail,title,validateContent,blankContent,queryText,regexEscape}=require('../utils/helpers');
const {designCard}=require('../utils/cards');
const owner=req=>req.session.user.id;
async function owned(req) {
 const design=await Design.findOne({_id:validId(req.params.id),owner:owner(req)}).lean();
 if(!design) fail(404,'Design not found.');
 return design;
}
async function dashboard(req,res) {
 const search=queryText(req.query.search);
 const filter={owner:owner(req)};
 if(search) filter.title=new RegExp(regexEscape(search),'i');
 const designs=await Design.find(filter).sort({updatedAt:-1}).lean();
 render(req,res,'projects.html',{DESIGNS:designs.length?designs.map(d=>designCard(d,req)).join(''):'<div class="col-span-full rounded-2xl border border-dashed border-purple-200 bg-white p-10 text-center"><h3 class="text-xl font-bold">'+(search?'No matching projects':'Your workspace is ready')+'</h3><p class="mt-2 text-gray-500">Create a new design or start with a template.</p><a href="/create.html" class="mt-5 inline-block '+button+'">Create a design</a></div>',SEARCH:h(search)});
}
function createPage(req,res) { render(req,res,'create.html',{NEW_TITLE:h(queryText(req.query.title)||'Untitled design')}); }
async function create(req,res) {
 const design=await Design.create({owner:owner(req),title:title(req.body.title),content:blankContent(req.body.format)});
 res.redirect(303,'/designs/'+design.id+'/editor');
}
async function useTemplate(req,res) {
 const t=await Template.findOne({slug:req.params.slug}).lean();
 if(!t) fail(404,'Template not found.');
 const d=await Design.create({owner:owner(req),title:t.title,template:t._id,content:validateContent(t.content)});
 res.redirect(303,'/designs/'+d.id+'/editor');
}
async function editor(req,res) {
 const d=await owned(req);
 const user=await require('./userController').getUser(req);
 render(req,res,'editor.html',{TITLE:h(d.title),ACTION:'/designs/'+h(d._id)+'/update',CONTENT:safeJSON(d.content),BRAND_COLOR:h(user.brandColor),BRAND_FONT:h(user.brandFont)});
}
async function update(req,res) {
 const id=validId(req.params.id);
 const result=await Design.findOneAndUpdate({_id:id,owner:owner(req)},{$set:{title:title(req.body.title),content:validateContent(req.body.content)}},{runValidators:true});
 if(!result) fail(404,'Design not found.');
 req.session.flash='Design saved successfully.';
 res.redirect(303,'/designs/'+id+'/editor');
}
async function rename(req,res) {
 const d=await Design.findOneAndUpdate({_id:validId(req.params.id),owner:owner(req)},{$set:{title:title(req.body.title)}},{runValidators:true});
 if(!d) fail(404,'Design not found.');
 req.session.flash='Design renamed.';
 res.redirect(303,'/projects.html');
}
async function remove(req,res) {
 const d=await Design.findOneAndDelete({_id:validId(req.params.id),owner:owner(req)});
 if(!d) fail(404,'Design not found.');
 req.session.flash='Design deleted.';
 res.redirect(303,'/projects.html');
}
module.exports={dashboard,createPage,create,useTemplate,editor,update,rename,remove};
