const {chromium}=require('playwright-core');
const os=require('node:os');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
 if(process.env.TEST_BROWSER!=='1'||!process.env.CHROME_PATH)throw new Error('Set TEST_BROWSER=1 and CHROME_PATH; use a separate seeded test database.');
 const output=fs.mkdtempSync(path.join(os.tmpdir(),'canva-browser-'));
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true});
 try {
 const context=await browser.newContext({viewport:{width:1440,height:950},acceptDownloads:true});
 const page=await context.newPage();page.setDefaultTimeout(12000);const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 const base=process.env.TEST_BASE_URL||'http://localhost:3000';
 const go=async path=>{const response=await page.goto(base+path);assert.equal(response.status(),200);await page.waitForLoadState('domcontentloaded');};
 await go('/index.html');
 assert.equal(await page.locator('h1').count(),1);
 assert.ok(await page.locator('img').first().evaluate(img=>img.complete&&img.naturalWidth>0));
 await page.locator('form[action="/templates.html"]').getByRole('searchbox').fill('cafe');
 await page.locator('form[action="/templates.html"]').getByRole('button',{name:'Search'}).click();
 await page.getByRole('heading',{name:'Results (1)'}).waitFor();
 await page.getByRole('link',{name:/Food & cafe Instagram post/}).first().click();
 await page.getByRole('heading',{name:'Food & cafe'}).waitFor();
 await page.getByRole('link',{name:'Log in to use this template'}).click();
 await page.getByRole('link',{name:'Create an account'}).click();
 await page.locator('[name=name]').fill('Browser Tester');
 await page.locator('[name=email]').fill('browser'+Date.now()+'@example.test');
 await page.locator('[name=password]').fill('StrongPass123');
 await page.locator('[name=confirmPassword]').fill('StrongPass123');
 await page.getByRole('button',{name:'Sign up'}).click();
 await page.getByRole('heading',{name:'Food & cafe'}).waitFor();
 await page.getByRole('button',{name:'Use This Template'}).click();
 await page.locator('#design-canvas').waitFor();
 const editorURL=page.url();
 await page.locator('#design-title').fill('Browser edited design');
 await page.locator('#add-text').click();
 await page.locator('#element-text').fill('HELLO CANVA');
 await page.locator('#font-size').fill('42');await page.locator('#font-size').press('Tab');
 await page.locator('#add-rectangle').click();
 let x=Number(await page.locator('#element-x').inputValue()),y=Number(await page.locator('#element-y').inputValue());
 const w=Number(await page.locator('#element-width').inputValue()),h=Number(await page.locator('#element-height').inputValue());
 const canvas=page.locator('#design-canvas');const box=await canvas.boundingBox();
 const scaleX=box.width/800,scaleY=box.height/800;
 await page.mouse.move(box.x+(x+w/2)*scaleX,box.y+(y+h/2)*scaleY);
 await page.mouse.down();await page.mouse.move(box.x+(x+w/2+60)*scaleX,box.y+(y+h/2+50)*scaleY,{steps:9});await page.mouse.up();
 const movedX=Number(await page.locator('#element-x').inputValue()),movedY=Number(await page.locator('#element-y').inputValue());assert.ok(movedX>x);assert.ok(movedY>y);
 await page.mouse.move(box.x+(movedX+w)*scaleX,box.y+(movedY+h)*scaleY);await page.mouse.down();await page.mouse.move(box.x+(movedX+w+50)*scaleX,box.y+(movedY+h+30)*scaleY,{steps:7});await page.mouse.up();
 assert.ok(Number(await page.locator('#element-width').inputValue())>w);
 await page.locator('#add-circle').click();await page.locator('#delete-element').click();
 await page.locator('#background').fill('#aaccee');
 
 const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#download').click()]);
 assert.match(download.suggestedFilename(),/\.png$/);
 const png=path.join(output,'export.png');await download.saveAs(png);assert.deepEqual([...fs.readFileSync(png).subarray(0,8)],[137,80,78,71,13,10,26,10]);
 await page.getByRole('button',{name:'Save design'}).click();
 await page.getByRole('status').filter({hasText:'Design saved successfully.'}).waitFor();
 assert.equal(await page.locator('#background').inputValue(),'#aaccee');
 assert.match(await page.locator('#initial-content').textContent(),/HELLO CANVA/);
 await page.getByRole('link',{name:'My projects'}).click();
 await page.getByRole('heading',{name:'Browser edited design'}).waitFor();
 
 await page.locator('form[action$="/rename"] input[name="title"]').fill('Renamed browser design');
 await page.getByRole('button',{name:'Rename'}).click();await page.getByRole('heading',{name:'Renamed browser design'}).waitFor();
 await page.getByRole('link',{name:'Open / edit →'}).click();assert.equal(page.url(),editorURL);
 assert.equal(await page.locator('#design-title').inputValue(),'Renamed browser design');
 await page.getByRole('link',{name:'My projects'}).click();
 page.once('dialog',dialog=>dialog.accept());
 await page.getByRole('button',{name:'Delete',exact:true}).click();await page.getByRole('heading',{name:'Your workspace is ready'}).waitFor();
 await go('/brands.html');await page.locator('[name=brandName]').fill('Browser brand');await page.getByRole('button',{name:'Save brand kit'}).click();await page.getByRole('status').filter({hasText:'Brand kit saved'}).waitFor();
 await go('/ai.html');await page.locator('#idea-topic').fill('Campus festival');await page.getByRole('button',{name:'Generate an idea'}).click();assert.match(await page.locator('#idea-text').textContent(),/Campus festival/);
 await page.locator('#start-idea').click();assert.match(await page.locator('[name=title]').inputValue(),/Campus festival/);
 // Check the five main navigation routes at mobile size and no missing local assets.
 await page.setViewportSize({width:390,height:844});
 for(const path of ['/index.html','/templates.html','/projects.html','/brands.html','/ai.html']){
   await go(path);
   const dims=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
   assert.ok(dims.scroll<=dims.width+2,path+' has horizontal overflow '+JSON.stringify(dims));
 }
 
 assert.deepEqual(errors,[]);console.log('BROWSER PASS: account, template, editor text, shapes, drag, resize, PNG, save/reopen, rename/delete, brand kit and AI ideas; all five pages checked at mobile width.');
 } finally{await browser.close();fs.rmSync(output,{recursive:true,force:true});}
})().catch(error=>{console.error(error);process.exit(1);});
