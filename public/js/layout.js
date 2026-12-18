document.querySelectorAll('form[data-confirm]').forEach(form=>{
  form.addEventListener('submit',event=>{if(!window.confirm(form.dataset.confirm))event.preventDefault();});
});
document.getElementById('go-back')?.addEventListener('click',()=>{
  if(document.referrer.startsWith(location.origin+'/'))history.back();else location.assign('/index.html');
});
