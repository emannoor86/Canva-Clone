const Template=require('../models/templateModel');
const {CATEGORIES,GROUPS,queryText,regexEscape,fail,escapeHtml:h}=require('../utils/helpers');
const {render,csrfField}=require('../utils/view');
const {listTemplates,preview,filterForm}=require('../utils/cards');

async function findTemplates(search='',category='',sort='') {
 const filter={};
 if (category) filter.category=category;
 if (search) {
   const pattern = new RegExp(regexEscape(search),'i');
   filter.$or=[{title:pattern},{description:pattern},{category:pattern}];
   const matchingCategories=Object.entries(CATEGORIES).filter(([,name])=>name.toLowerCase().includes(search.toLowerCase())).map(([key])=>key);
   if(matchingCategories.length) filter.$or.push({category:{$in:matchingCategories}});
 }
 const order=sort==='title'?{title:1}:sort==='newest'?{createdAt:-1}:{featured:-1,_id:1};
 return Template.find(filter).sort(order).limit(100).lean();
}
async function gallery(req,res) {
 const search=queryText(req.query.search), category=queryText(req.query.category), sort=queryText(req.query.sort);
 if(category && !CATEGORIES[category]) fail(404,'Category not found.');
 const templates=await findTemplates(search,category,sort);
 const filtered=Boolean(search||category||sort);
 const values={FILTERS:filterForm(search,category,sort),RESULTS:'',GAL_HIDE:filtered?'hidden':'',SEARCH:h(search)};
 if(filtered) values.RESULTS='<section class="px-5 py-8 lg:px-10"><h2 class="mb-5 text-2xl font-bold">Results ('+templates.length+')</h2><div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">'+listTemplates(templates,'h-56',true)+'</div></section>';
 for(const [group,cats] of Object.entries(GROUPS)) values['GRID_'+group.toUpperCase().replace(/-/g,'_')]=listTemplates(templates.filter(t=>cats.includes(t.category)),group==='social-media'?'h-64':group==='presentations'?'h-52':'h-56');
 values.GRID_EXTRA=listTemplates(templates.filter(t=>['video','whiteboard','sheets','websites'].includes(t.category)),'h-56');
 render(req,res,'templates.html',values);
}
async function category(req,res) {
 const key=req.params.category;
 if(!CATEGORIES[key] && !GROUPS[key]) fail(404,'Category not found.');
 const search=queryText(req.query.search),sort=queryText(req.query.sort);
 const all=await findTemplates(search,CATEGORIES[key]?key:'',sort);
 const data=CATEGORIES[key]?all:all.filter(t=>GROUPS[key].includes(t.category));
 render(req,res,'category.html',{CATEGORY:h(CATEGORIES[key] || 'Print'),FILTERS:filterForm(search,CATEGORIES[key]?key:'',sort),TEMPLATE_CARDS:listTemplates(data,'h-64',true)});
}
async function detail(req,res) {
 const t=await Template.findOne({slug:req.params.slug}).lean();
 if(!t) fail(404,'Template not found. Run npm run seed if you have not added the sample templates.');
 render(req,res,'template.html',{TITLE:h(t.title),DESCRIPTION:h(t.description),CATEGORY:h(CATEGORIES[t.category]),CATEGORY_URL:'/category/'+encodeURIComponent(t.category),PREVIEW:preview(t.content,'mx-auto max-h-[640px] w-full object-contain'),USE_ACTION:'/templates/'+encodeURIComponent(t.slug)+'/use',USE_TEMPLATE:req.session.user?'<form method="post" action="/templates/'+encodeURIComponent(t.slug)+'/use">'+csrfField(req)+'<button class="rounded-xl bg-purple-600 px-6 py-3 font-semibold text-white hover:bg-purple-700">Use This Template</button></form>':'<a class="inline-block rounded-xl bg-purple-600 px-6 py-3 font-semibold text-white hover:bg-purple-700" href="/login.html?next='+encodeURIComponent('/template/'+t.slug)+'">Log in to use this template</a>'});
}
module.exports={gallery,category,detail,findTemplates};
