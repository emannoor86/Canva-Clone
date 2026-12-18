const User=require('../models/userModel');
const {render,csrfField,button,input}=require('../utils/view');
const {escapeHtml:h,requiredText,fail,colorPattern}=require('../utils/helpers');
async function getUser(req) {
 const user=await User.findById(req.session.user.id).lean();
 if(!user)fail(401,'Account not found. Please log in again.');
 return user;
}
async function profile(req,res) {
 const u=await getUser(req);
 render(req,res,'profile.html',{NAME:h(u.name),EMAIL:h(u.email),JOINED:h(new Date(u.createdAt).toLocaleDateString('en-GB',{timeZone:'UTC'}))});
}
async function update(req,res) {
 const name=requiredText(req.body.name,'Name',80);
 const user=await User.findByIdAndUpdate(req.session.user.id,{$set:{name}},{runValidators:true});
 if(!user)fail(401,'Account not found.');
 req.session.user.name=name;req.session.flash='Profile updated.';
 res.redirect(303,'/profile.html');
}
async function brands(req,res) {
 let form='<p class="text-gray-600">Create your own reusable brand kit.</p><a href="/login.html?next=%2Fbrands.html" class="mt-4 inline-block '+button+'">Log in to edit your brand kit</a>';
 if(req.session.user) {
  const u=await getUser(req);
  form='<form method="post" action="/brand" class="grid gap-4 sm:grid-cols-3">'+csrfField(req)+
   '<label class="text-sm font-medium">Brand name<input name="brandName" required maxlength="80" value="'+h(u.brandName)+'" class="'+input+'"></label>'+
   '<label class="text-sm font-medium">Brand color<input name="brandColor" type="color" value="'+h(u.brandColor)+'" class="block h-11 w-full rounded-xl border border-gray-300"></label>'+
   '<label class="text-sm font-medium">Brand font<select name="brandFont" class="'+input+'">'+['Arial','Georgia','Courier New'].map(f=>'<option'+(f===u.brandFont?' selected':'')+'>'+f+'</option>').join('')+'</select></label><button class="'+button+' sm:col-span-3 sm:w-fit">Save brand kit</button></form>';
 }
 render(req,res,'brands.html',{BRAND_FORM:form});
}
async function saveBrand(req,res) {
 const brandName=requiredText(req.body.brandName,'Brand name',80),brandColor=req.body.brandColor,brandFont=req.body.brandFont;
 if(typeof brandColor!=='string'||!colorPattern.test(brandColor)||!['Arial','Georgia','Courier New'].includes(brandFont))fail(400,'Choose a valid color and font.');
 const u=await User.findByIdAndUpdate(req.session.user.id,{$set:{brandName,brandColor,brandFont}},{runValidators:true});
 if(!u)fail(401,'Account not found.');
 req.session.flash='Brand kit saved. Use the brand color and font in your editor.';
 res.redirect(303,'/brands.html');
}
module.exports={profile,update,brands,saveBrand,getUser};
