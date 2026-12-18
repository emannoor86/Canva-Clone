require('dotenv').config({quiet:true});
const path=require('node:path');
const express=require('express');
const session=require('express-session');
const MongoStore=require('connect-mongo');
const mongoose=require('mongoose');
const connectDB=require('./config/db');
const User=require('./models/userModel');
const Template=require('./models/templateModel');
const Design=require('./models/designModel');
const {csrf}=require('./middleware/auth');
const {render}=require('./utils/view');
const {escapeHtml:h}=require('./utils/helpers');

function createApp({store,secret,production=false}={}) {
 if(!secret || secret.length<32)throw new Error('SESSION_SECRET must be at least 32 characters.');
 const app=express();
 app.disable('x-powered-by');
 if(production)app.set('trust proxy',1);
 app.use((req,res,next)=>{
  res.set({'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'same-origin',
   'Content-Security-Policy':"default-src 'self'; img-src 'self' https://images.unsplash.com data:; script-src 'self'; style-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"});
  next();
 });
 app.use('/icons',express.static(path.join(__dirname,'node_modules/@fortawesome/fontawesome-free')));
 app.use(express.static(path.join(__dirname,'public'),{index:false}));
 app.use(express.urlencoded({extended:false,limit:'512kb',parameterLimit:25}));
 app.use(session({name:'canva.sid',secret,store,resave:false,saveUninitialized:false,
  cookie:{httpOnly:true,sameSite:'lax',secure:production,maxAge:24*60*60*1000}}));
 app.use(csrf);
 for(const file of ['pageRoutes','authRoutes','templateRoutes','designRoutes','userRoutes']) app.use(require('./routes/'+file));
 app.use((req,res)=>render(req,res,'error.html',{STATUS:'404',MESSAGE:'Page not found.'},404));
 app.use((err,req,res,next)=>{
  if(res.headersSent)return next(err);
  let status=err.status||500;
  if(err.name==='ValidationError')status=400;
  if(status>=500)console.error('Application error:',err.name);
  const message=status>=500?'Something went wrong. Check the server terminal and database connection.':err.message;
  if(!req.session)return res.status(status).send(h(message));
  render(req,res,'error.html',{STATUS:String(status),MESSAGE:h(message)},status);
 });
 return app;
}
async function start() {
 const secret=process.env.SESSION_SECRET;
 if(!secret||secret.length<32||secret.includes('replace_with'))throw new Error('Set a private SESSION_SECRET of at least 32 characters in .env.');
 const port=Number(process.env.PORT||3000);
 if(!Number.isInteger(port)||port<1||port>65535)throw new Error('PORT must be between 1 and 65535.');
 await connectDB();
 // Ensure indexes (including unique email and seed slug) are ready before accepting traffic.
 await Promise.all([User.init(),Template.init(),Design.init()]);
 const store=MongoStore.create({client:mongoose.connection.getClient(),dbName:mongoose.connection.name,collectionName:'canva_sessions',touchAfter:60});
 const app=createApp({store,secret,production:process.env.NODE_ENV==='production'});
 app.listen(port,()=>console.log('Canva is running at http://localhost:'+port));
}
if(require.main===module)start().catch(async err=>{console.error('Startup failed:',err.message);await mongoose.disconnect();process.exitCode=1;});
module.exports={createApp,start};
