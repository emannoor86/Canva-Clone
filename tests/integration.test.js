// Requires a real MongoDB server. Uses a random temporary database and drops ONLY it.
const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const mongoose=require('mongoose');
const MongoStore=require('connect-mongo');
const request=require('supertest');
const {createApp}=require('../app');
const User=require('../models/userModel');
const Design=require('../models/designModel');
const Template=require('../models/templateModel');
const seed=require('../seed/seed');
const {blankContent}=require('../utils/helpers');
require('dotenv').config({quiet:true});
const uri=process.env.TEST_MONGO_URI;
let app,store,dbName;
before(async()=>{
 if(!uri)return;
 dbName='canva_test_'+Date.now()+'_'+Math.random().toString(16).slice(2,10);
 await mongoose.connect(uri,{dbName,serverSelectionTimeoutMS:10000});
 await Promise.all([User.init(),Design.init(),Template.init()]);
 store=MongoStore.create({client:mongoose.connection.getClient(),dbName,collectionName:'canva_sessions'});
 app=createApp({store,secret:'test-secret-long-enough-for-express-session'});
});
after(async()=>{
 if(dbName&&mongoose.connection.readyState===1&&mongoose.connection.name===dbName)await mongoose.connection.dropDatabase();
 if(store) await store.close();
 await mongoose.disconnect().catch(()=>{});
});
function token(res){const match=res.text.match(/name="_csrf" value="([a-f0-9]+)"/);assert.ok(match,'CSRF token found');return match[1];}
async function get(agent,url,status=200){const response=await agent.get(url);assert.equal(response.status,status,response.text.slice(0,500));return response;}
async function post(agent,url,fields,status=303){const response=await agent.post(url).type('form').send(fields);assert.equal(response.status,status,response.text.slice(0,500));return response;}
async function register(agent,name,email) {
 const r=await get(agent,'/register.html');
 return post(agent,'/register',{_csrf:token(r),name,email,password:'StrongPass123',confirmPassword:'StrongPass123'});
}
test('real MongoDB: seed, navigation, search, sessions, CRUD, validation and ownership',{skip:!uri?'Set TEST_MONGO_URI to run real database tests':false},async()=>{
 assert.equal(await seed(),22);assert.equal(await seed(),0);
 assert.equal(await Template.countDocuments(),22);
 const visitor=request.agent(app);
 const homepage=await get(visitor,'/index.html');assert.match(homepage.text,/What will you/);
 const gallery=await get(visitor,'/templates.html');assert.match(gallery.text,/Fashion &amp; lifestyle/);
 const search=await get(visitor,'/templates.html?search=cafe&sort=title');assert.match(search.text,/Results \(1\)/);
 const byCategory=await get(visitor,'/category/presentations');assert.match(byCategory.text,/Professional presentation/);assert.doesNotMatch(byCategory.text,/Food &amp; cafe/);
 const detail=await get(visitor,'/template/food-cafe');assert.match(detail.text,/Log in to use this template/);
 for(const path of ['/brands.html','/ai.html'])await get(visitor,path);
 await get(visitor,'/projects.html',302);await get(visitor,'/create.html',302);await get(visitor,'/profile.html',302);
 await post(visitor,'/designs',{title:'unauthorized'},403);
 const a=request.agent(app);const b=request.agent(app);
 await register(a,'First user','first@example.test');
 const record=await User.findOne({email:'first@example.test'}).select('+passwordHash').lean();
 assert.ok(record.passwordHash.startsWith('$2'));assert.notEqual(record.passwordHash,'StrongPass123');
 const dup=request.agent(app);
 const duplicateForm=await get(dup,'/register.html');
 await post(dup,'/register',{_csrf:token(duplicateForm),name:'Duplicate',email:'first@example.test',password:'StrongPass123',confirmPassword:'StrongPass123'},409);
 const createPage=await get(a,'/create.html');
 const created=await post(a,'/designs',{_csrf:token(createPage),title:'My first design',format:'square'});
 const route=created.headers.location; const id=route.split('/')[2];
 const editor=await get(a,route);assert.match(editor.text,/My first design/);
 const content=blankContent('square');content.background='#e8e8ff';
 content.elements.push({id:'test-1',type:'text',x:50,y:60,width:250,height:100,color:'#111111',text:'Saved text',font:'Arial',fontSize:38,bold:true});
 await post(a,'/designs/'+id+'/update',{_csrf:token(editor),title:'Edited project',content:JSON.stringify(content)});
 const saved=await Design.findById(id).lean();
 assert.equal(saved.title,'Edited project');assert.deepEqual(saved.content,content);
 const refreshed=await get(a,route);assert.match(refreshed.text,/Saved text/);
 await post(a,'/designs/'+id+'/update',{_csrf:token(refreshed),title:'Invalid',content:'{}'},400);
 await post(a,'/designs/'+id+'/rename',{_csrf:token(refreshed),title:'Renamed'});
 const dashboard=await get(a,'/projects.html?search=Renamed');assert.match(dashboard.text,/Renamed/);
 const noMatch=await get(a,'/projects.html?search=zzzz');assert.match(noMatch.text,/No matching projects/);
 await register(b,'Second user','second@example.test');
 const bDashboard=await get(b,'/projects.html');assert.doesNotMatch(bDashboard.text,/Renamed/);
 await get(b,route,404);
 for(const [action,fields] of [['rename',{title:'hacked'}],['update',{title:'hacked',content:JSON.stringify(content)}],['delete',{}]])await post(b,'/designs/'+id+'/'+action,{_csrf:token(bDashboard),...fields},404);
 assert.equal((await Design.findById(id)).title,'Renamed');
 const templatePage=await get(a,'/template/food-cafe');
 const used=await post(a,'/templates/food-cafe/use',{_csrf:token(templatePage)});
 assert.match((await get(a,used.headers.location)).text,/CAFÉ DAYS/);
 const brand=await get(a,'/brands.html');
 await post(a,'/brand',{_csrf:token(brand),brandName:'Test brand',brandColor:'#112233',brandFont:'Georgia'});
 assert.match((await get(a,'/brands.html')).text,/Test brand/);
 const profile=await get(a,'/profile.html');
 await post(a,'/profile',{_csrf:token(profile),name:'Updated user'});
 assert.match((await get(a,'/profile.html')).text,/Updated user/);
 const removePage=await get(a,'/projects.html');
 await post(a,'/designs/'+id+'/delete',{_csrf:token(removePage)});
 assert.equal(await Design.findById(id),null);
 await get(a,route,404);
 const logoutPage=await get(a,'/projects.html');
 await post(a,'/logout',{_csrf:token(logoutPage)});
 await get(a,'/projects.html',302);
 const login=await get(a,'/login.html');
 await post(a,'/login',{_csrf:token(login),email:'first@example.test',password:'wrongpassword'},401);
 const again=await get(a,'/login.html');
 await post(a,'/login',{_csrf:token(again),email:'first@example.test',password:'StrongPass123'});
 await get(a,'/projects.html');
});
