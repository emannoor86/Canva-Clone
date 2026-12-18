const bcrypt=require('bcryptjs');
const User=require('../models/userModel');
const {render}=require('../utils/view');
const {escapeHtml:h,requiredText,safeNext,fail,newToken}=require('../utils/helpers');
function email(value) {
 const result=requiredText(value,'Email',254).toLowerCase();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result)) fail(400,'Enter a valid email address.');
 return result;
}
function loginPage(req,res){ if(req.session.user)return res.redirect(safeNext(req.query.next)); render(req,res,'login.html',{NEXT:h(safeNext(req.query.next)),NEXT_URL:encodeURIComponent(safeNext(req.query.next))}); }
function registerPage(req,res){ if(req.session.user)return res.redirect('/projects.html'); render(req,res,'register.html',{NEXT:h(safeNext(req.query.next)),NEXT_URL:encodeURIComponent(safeNext(req.query.next))}); }
async function signIn(req,user) {
 // Regenerate session id to prevent session fixation.
 await new Promise((resolve,reject)=>req.session.regenerate(e=>e?reject(e):resolve()));
 req.session.user={id:String(user._id),name:user.name};
 req.session.csrf=newToken();
 await new Promise((resolve,reject)=>req.session.save(e=>e?reject(e):resolve()));
}
async function register(req,res) {
 const name=requiredText(req.body.name,'Name',80), mail=email(req.body.email);
 const password=req.body.password;
 if(typeof password!=='string'||password.length<8||Buffer.byteLength(password)>72) fail(400,'Password must be at least 8 characters and no more than 72 UTF-8 bytes.');
 if(password!==req.body.confirmPassword) fail(400,'Passwords do not match.');
 let user;
 try { user=await User.create({name,email:mail,passwordHash:await bcrypt.hash(password,12)}); }
 catch(e){if(e.code===11000)fail(409,'An account with that email already exists. Please log in.');throw e;}
 await signIn(req,user);
 req.session.flash='Account created. Welcome, '+user.name+'!';
 res.redirect(303,safeNext(req.body.next));
}
async function login(req,res) {
 const mail=email(req.body.email), password=req.body.password;
 if(typeof password!=='string'||Buffer.byteLength(password)>72)fail(400,'Invalid credentials.');
 const user=await User.findOne({email:mail}).select('+passwordHash');
 if(!user||!(await bcrypt.compare(password,user.passwordHash)))fail(401,'Email or password is incorrect.');
 await signIn(req,user);
 req.session.flash='Welcome back, '+user.name+'!';
 res.redirect(303,safeNext(req.body.next));
}
async function logout(req,res) {
 await new Promise((resolve,reject)=>req.session.destroy(e=>e?reject(e):resolve()));
 res.clearCookie('canva.sid',{path:'/'});
 res.redirect(303,'/index.html');
}
module.exports={loginPage,registerPage,register,login,logout,email};
