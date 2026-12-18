const fs = require('node:fs');
const path = require('node:path');
const {escapeHtml: h} = require('./helpers');
const button = 'rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-purple-700';
const input = 'w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100';
const csrfField = req => '<input type="hidden" name="_csrf" value="'+h(req.session.csrf)+'">';
function account(req) {
  if (!req.session.user) return '<a href="/login.html" class="font-semibold text-purple-700">Log in</a><a href="/register.html" class="'+button+'">Sign up</a>';
  return '<a class="font-semibold text-purple-700" href="/profile.html">'+h(req.session.user.name)+'</a><form method="post" action="/logout">'+csrfField(req)+'<button class="rounded-xl border border-gray-200 px-3 py-2 hover:bg-gray-50">Log out</button></form>';
}
function render(req,res,file,values={},status=200) {
  let source = fs.readFileSync(path.join(__dirname,'../views',file),'utf8');
  const shared = {
    ACCOUNT: account(req), CSRF: csrfField(req),
    FLASH: req.session.flash ? '<p role="status" class="mx-5 my-4 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800">'+h(req.session.flash)+'</p>' : '',
    APP_HEADER: fs.readFileSync(path.join(__dirname,'../public/components/header.html'),'utf8'),
    APP_FOOTER: fs.readFileSync(path.join(__dirname,'../public/components/footer.html'),'utf8')
  };
  delete req.session.flash;
  const fields = {...shared,...values};
  // Resolve fragments first, then data markers. Never interpret any user input as HTML.
  source = source.replace(/<!--\s*(APP_HEADER|APP_FOOTER)\s*-->/g,(_,k)=>fields[k]);
  source = source.replace(/<!--\s*([A-Z][A-Z0-9_]*)\s*-->/g,(whole,k)=>Object.hasOwn(fields,k) ? fields[k] : whole);
  res.status(status).set('Cache-Control','no-store').send(source);
}
module.exports = {render,account,csrfField,button,input};
