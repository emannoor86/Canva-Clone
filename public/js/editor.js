(function () {
  const $=id=>document.getElementById(id);
  const canvas=$('design-canvas'), form=$('save-form');
  const design=JSON.parse($('initial-content').textContent);
  const draw=window.CanvaRenderer.draw;
  let selected=null, drag=null, dirty=false;
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const current=()=>design.elements.find(e=>e.id===selected);
  const status=text=>{$('editor-status').textContent=text;};
  function render(){draw(canvas,design,selected);}
  function mark(){dirty=true;status('Unsaved changes');}
  function syncPanel() {
    const e=current(), list=$('element-list');
    list.replaceChildren(new Option('No selection',''));
    for(const el of design.elements)list.add(new Option(el.type==='text'?(el.text||'Empty text').slice(0,45):el.type,el.id));
    list.value=selected||'';
    $('selection-fields').disabled=!e;
    $('selection-fields').classList.toggle('opacity-50',!e);
    $('selection-empty').classList.toggle('hidden',Boolean(e));
    $('text-fields').classList.toggle('hidden',!e||e.type!=='text');
    if(e){
      $('element-color').value=e.color; $('element-x').value=Math.round(e.x);$('element-y').value=Math.round(e.y);
      $('element-width').value=Math.round(e.width);$('element-height').value=Math.round(e.height);
      if(e.type==='text'){$('element-text').value=e.text;$('font-size').value=e.fontSize;$('element-font').value=e.font;$('bold').checked=e.bold;}
    }
  }
  function select(id){selected=id;syncPanel();render();}
  function add(type) {
    if(design.elements.length>=100){status('The maximum is 100 elements.');return;}
    const w=Math.round(design.width*(type==='text'?.6:.25)),h=Math.round(design.height*(type==='text'?.22:.25));
    const e={id:crypto.randomUUID(),type,x:Math.round((design.width-w)/2),y:Math.round((design.height-h)/2),width:w,height:h,color:type==='text'?'#272344':'#8b5cf6'};
    if(type==='text')Object.assign(e,{text:'Your text here',font:'Arial',fontSize:Math.max(20,Math.round(design.width*.065)),bold:true});
    design.elements.push(e);mark();select(e.id);
    if(type==='text'){$('element-text').focus();$('element-text').select();}
  }
  $('add-text').addEventListener('click',()=>add('text'));
  $('add-rectangle').addEventListener('click',()=>add('rectangle'));
  $('add-circle').addEventListener('click',()=>add('circle'));
  $('background').value=design.background;
  $('background').addEventListener('input',e=>{design.background=e.target.value;mark();render();});
  $('brand-bg').addEventListener('click',()=>{design.background=$('brand-bg').dataset.brandColor;$('background').value=design.background;mark();render();});
  $('element-list').addEventListener('change',e=>select(e.target.value||null));
  $('canvas-size').textContent=design.width+' × '+design.height+' px';
  function update(key,value){const e=current();if(!e)return;e[key]=value;mark();render();}
  $('element-text').addEventListener('input',e=>update('text',e.target.value));
  $('element-text').addEventListener('change',syncPanel);
  $('element-color').addEventListener('input',e=>update('color',e.target.value));
  $('element-font').addEventListener('change',e=>update('font',e.target.value));
  $('font-size').addEventListener('change',e=>{const n=clamp(Number(e.target.value)||10,10,160);update('fontSize',n);e.target.value=n;});
  $('bold').addEventListener('change',e=>update('bold',e.target.checked));
  $('brand-font').addEventListener('click',()=>{update('font',$('brand-font').dataset.brandFont);syncPanel();});
  for(const key of ['x','y','width','height']){
    $('element-'+key).addEventListener('change',ev=>{
      const e=current();if(!e)return;
      const limits={x:[0,design.width-e.width],y:[0,design.height-e.height],width:[10,design.width-e.x],height:[10,design.height-e.y]};
      update(key,clamp(Math.round(Number(ev.target.value)||0),...limits[key]));syncPanel();
    });
  }
  function remove(){if(!current())return;design.elements=design.elements.filter(e=>e.id!==selected);mark();select(null);}
  $('delete-element').addEventListener('click',remove);
  $('bring-front').addEventListener('click',()=>{const e=current();if(!e)return;design.elements=design.elements.filter(v=>v.id!==selected);design.elements.push(e);mark();select(e.id);});
  function point(event) {
    const r=canvas.getBoundingClientRect();
    return {x:(event.clientX-r.left)*design.width/r.width,y:(event.clientY-r.top)*design.height/r.height};
  }
  function hit(p,e){return p.x>=e.x&&p.x<=e.x+e.width&&p.y>=e.y&&p.y<=e.y+e.height;}
  canvas.addEventListener('pointerdown',event=>{
    if(event.button!==0)return;
    const p=point(event), e=current();
    if(e&&Math.abs(p.x-e.x-e.width)<24&&Math.abs(p.y-e.y-e.height)<24){
      drag={mode:'resize',p,x:e.x,y:e.y,w:e.width,h:e.height};
    } else {
      const found=[...design.elements].reverse().find(el=>hit(p,el));
      select(found?.id||null);if(!found)return;
      drag={mode:'move',p,x:found.x,y:found.y,w:found.width,h:found.height};
    }
    canvas.setPointerCapture(event.pointerId);event.preventDefault();canvas.focus();
  });
  canvas.addEventListener('pointermove',event=>{
    const e=current();if(!drag||!e)return;
    const p=point(event),dx=p.x-drag.p.x,dy=p.y-drag.p.y;
    if(drag.mode==='move'){
      e.x=clamp(Math.round(drag.x+dx),0,design.width-e.width);
      e.y=clamp(Math.round(drag.y+dy),0,design.height-e.height);
    } else {
      e.width=clamp(Math.round(drag.w+dx),10,design.width-e.x);
      e.height=clamp(Math.round(drag.h+dy),10,design.height-e.y);
    }
    mark();render();syncPanel();
  });
  ['pointerup','pointercancel','lostpointercapture'].forEach(type=>canvas.addEventListener(type,()=>{drag=null;}));
  canvas.addEventListener('keydown',event=>{
    const e=current();if(!e)return;
    if(event.key==='Delete'||event.key==='Backspace'){event.preventDefault();remove();return;}
    const offsets={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if(!offsets[event.key])return;event.preventDefault();
    const [dx,dy]=offsets[event.key],step=event.shiftKey?10:1;
    e.x=clamp(e.x+dx*step,0,design.width-e.width);e.y=clamp(e.y+dy*step,0,design.height-e.height);
    mark();syncPanel();render();
  });
  $('design-title').addEventListener('input',mark);
  form.addEventListener('submit',()=>{$('design-content').value=JSON.stringify(design);dirty=false;});
  window.addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue='';}});
  $('download').addEventListener('click',()=>{
    const exportCanvas=document.createElement('canvas');draw(exportCanvas,design);
    exportCanvas.toBlob(blob=>{
      if(!blob){status('Could not render PNG.');return;}
      const url=URL.createObjectURL(blob),link=document.createElement('a');
      link.href=url;link.download=($('design-title').value.trim().replace(/[^a-z0-9_-]+/gi,'-')||'design')+'.png';
      document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
      status('PNG downloaded. Save design separately to keep changes in MongoDB.');
    },'image/png');
  });
  syncPanel();render();
})();
