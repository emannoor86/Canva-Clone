const {escapeHtml:h,safeJSON,CATEGORIES}=require('./helpers');
const {csrfField,button,input}=require('./view');
function preview(content, classes='h-56 w-full object-contain bg-gray-50') {
 return '<canvas class="'+classes+'" width="'+Number(content.width)+'" height="'+Number(content.height)+'" data-preview="'+h(safeJSON(content))+'" aria-label="Design preview"></canvas>';
}
function templateCard(t, height='h-56', actualPreview=false) {
 const image = /^(?:\/assets\/photos\/photo-[a-z0-9-]+\.jpg|https:\/\/images\.unsplash\.com\/photo-[a-z0-9-]+\?.*)$/.test(t.image || '') ? t.image : '';
 const media = !actualPreview && image
  ? '<img src="'+h(image)+'" alt="'+h(t.title)+' inspiration photo" loading="lazy" class="'+height+' w-full bg-purple-50 object-cover transition duration-300 group-hover:scale-105" data-fallback="'+h(safeJSON(t.content))+'">'
  : preview(t.content,height+' w-full bg-purple-50 object-contain');
 return '<a href="/template/'+encodeURIComponent(t.slug)+'" class="group min-w-0 overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">'+media+
 '<div class="p-4"><h3 class="font-semibold">'+h(t.title)+'</h3><p class="mt-1 text-sm text-gray-500">'+h(t.description)+'</p></div></a>';
}
function listTemplates(data,height,actualPreview=false) {
 return data.length ? data.map(t=>templateCard(t,height,actualPreview)).join('') : '<p class="col-span-full rounded-2xl border border-gray-200 bg-white p-6 text-gray-500">No templates found. <a class="font-semibold text-purple-700" href="/templates.html">Browse all templates</a> or run the seed script if the gallery is empty.</p>';
}
function designCard(d,req) {
 const id=h(d._id), path='/designs/'+id;
 return '<article class="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"><a href="'+path+'/editor" aria-label="Open '+h(d.title)+'">'+preview(d.content)+'</a>'+
 '<div class="space-y-3 p-5"><div class="flex items-center justify-between gap-2"><h3 class="font-bold break-all">'+h(d.title)+'</h3><span class="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700">Design</span></div>'+
 '<p class="text-xs text-gray-500">Updated '+h(new Date(d.updatedAt).toLocaleDateString('en-GB',{timeZone:'UTC'}))+'</p>'+
 '<a class="font-semibold text-purple-700" href="'+path+'/editor">Open / edit →</a>'+
 '<form method="post" action="'+path+'/rename" class="flex flex-wrap gap-2">'+csrfField(req)+'<label class="sr-only" for="name-'+id+'">Design title</label><input id="name-'+id+'" name="title" required maxlength="100" value="'+h(d.title)+'" class="min-w-0 flex-1 rounded-lg border border-gray-300 p-2 text-sm"><button class="'+button+'">Rename</button></form>'+
 '<form method="post" action="'+path+'/delete" data-confirm="Delete this design permanently?">'+csrfField(req)+'<button class="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50">Delete</button></form></div></article>';
}
function filterForm(search,category,sort) {
 const options=Object.entries(CATEGORIES).map(([k,v])=>'<option value="'+k+'"'+(category===k?' selected':'')+'>'+h(v)+'</option>').join('');
 return '<form class="flex flex-wrap items-end gap-3 rounded-2xl border border-gray-200 bg-white p-4" method="get" action="/templates.html">'+
 '<label class="min-w-40 flex-1 text-sm font-medium">Search<input class="'+input+'" type="search" name="search" value="'+h(search)+'" maxlength="100"></label>'+
 '<label class="text-sm font-medium">Category<select name="category" class="'+input+'"><option value="">All categories</option>'+options+'</select></label>'+
 '<label class="text-sm font-medium">Sort<select name="sort" class="'+input+'"><option value=""'+(!sort?' selected':'')+'>Featured</option><option value="title"'+(sort==='title'?' selected':'')+'>A–Z</option><option value="newest"'+(sort==='newest'?' selected':'')+'>Newest</option></select></label><button class="'+button+'">Apply</button><a class="px-3 py-3 text-sm font-semibold text-purple-700" href="/templates.html">Reset</a></form>';
}
module.exports={preview,templateCard,listTemplates,designCard,filterForm};
