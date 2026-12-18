// The canvas is design content, not webpage CSS. The same renderer is used
// for gallery previews, saved project thumbnails, the editor and PNG export.
(function () {
  function drawText(ctx,e) {
    ctx.font=(e.bold?'bold ':'')+e.fontSize+'px '+(e.font||'Arial');
    ctx.textBaseline='top';
    const step=e.fontSize*1.18;
    let y=e.y;
    ctx.save();ctx.beginPath();ctx.rect(e.x,e.y,e.width,e.height);ctx.clip();
    for (const paragraph of (e.text||'').split('\n')) {
      let line='';
      for (const word of paragraph.split(' ')) {
        const candidate=line?line+' '+word:word;
        if(line && ctx.measureText(candidate).width>e.width) {
          if(y+step<=e.y+e.height+step*.2)ctx.fillText(line,e.x,y);
          y+=step;line=word;
        } else line=candidate;
        // Break very long words instead of silently overflowing the text box.
        while(line.length>1 && ctx.measureText(line).width>e.width) {
          let cut=1;while(cut<line.length && ctx.measureText(line.slice(0,cut+1)).width<=e.width)cut++;
          if(y+step<=e.y+e.height+step*.2)ctx.fillText(line.slice(0,cut),e.x,y);
          line=line.slice(cut);y+=step;
        }
      }
      if(y+step<=e.y+e.height+step*.2)ctx.fillText(line,e.x,y);
      y+=step;
    }
    ctx.restore();
  }
  function draw(canvas,design,selected=null) {
    if(canvas.width!==design.width)canvas.width=design.width;
    if(canvas.height!==design.height)canvas.height=design.height;
    const ctx=canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle=design.background;ctx.fillRect(0,0,canvas.width,canvas.height);
    for(const e of design.elements) {
      ctx.fillStyle=e.color;
      if(e.type==='text')drawText(ctx,e);
      else if(e.type==='rectangle')ctx.fillRect(e.x,e.y,e.width,e.height);
      else if(e.type==='circle'){
        ctx.beginPath();ctx.ellipse(e.x+e.width/2,e.y+e.height/2,e.width/2,e.height/2,0,0,Math.PI*2);ctx.fill();
      }
    }
    const e=design.elements.find(x=>x.id===selected);
    if(e) {
      ctx.save();ctx.strokeStyle='#7c3aed';ctx.lineWidth=3;ctx.setLineDash([8,4]);ctx.strokeRect(e.x,e.y,e.width,e.height);
      ctx.setLineDash([]);ctx.fillStyle='#7c3aed';ctx.fillRect(e.x+e.width-12,e.y+e.height-12,24,24);ctx.restore();
    }
  }
  window.CanvaRenderer={draw};
  window.addEventListener('DOMContentLoaded',()=>{
    document.querySelectorAll('canvas[data-preview]').forEach(canvas=>{
      try{draw(canvas,JSON.parse(canvas.dataset.preview));}catch(e){console.warn('Invalid preview',e);}
    });
    document.querySelectorAll('img[data-fallback]').forEach(img=>{
      function fallback(){
        if(!img.isConnected)return;
        const canvas=document.createElement('canvas');canvas.className=img.className.replace('object-cover','object-contain');
        canvas.setAttribute('aria-label',img.alt);img.replaceWith(canvas);
        draw(canvas,JSON.parse(img.dataset.fallback));
      }
      img.addEventListener('error',fallback,{once:true});
      if(img.complete && !img.naturalWidth)fallback();
    });
  });
})();
