const {test}=require('node:test');
const assert=require('node:assert/strict');
const {validateContent,blankContent,safeNext,regexEscape,escapeHtml,safeJSON,title}=require('../utils/helpers');
const templates=require('../seed/templates');
test('blank canvases are valid for every editor preset',()=>{for(const f of ['square','landscape','portrait'])assert.deepEqual(validateContent(blankContent(f)),blankContent(f));});
test('all seed templates are valid and use unique slugs',()=>{assert.equal(new Set(templates.map(t=>t.slug)).size,templates.length);for(const t of templates)assert.deepEqual(validateContent(t.content),t.content);});
test('invalid or out-of-bounds content and duplicate ids rejected',()=>{
 const data=blankContent('square');
 assert.throws(()=>validateContent('{'),/Invalid design JSON/);
 assert.throws(()=>validateContent({...data,background:'red'}),/valid background/);
 assert.throws(()=>validateContent({...data,elements:[{id:'a',type:'rectangle',x:790,y:0,width:20,height:20,color:'#eeeeee'}]}),/fit inside/);
 const e={id:'a',type:'rectangle',x:1,y:1,width:20,height:20,color:'#eeeeee'};
 assert.throws(()=>validateContent({...data,elements:[e,e]}),/Invalid design element/);
});
test('safe redirects and literals',()=>{
 for(const value of ['https://example.org','//example.org','/%2fexample.org','/\\example.org','javascript:alert(1)'])assert.equal(safeNext(value),'/projects.html');
 assert.equal(safeNext('/template/art-invitations'),'/template/art-invitations');
 assert.equal(escapeHtml('<img>'), '&lt;img&gt;');
 assert.ok(!safeJSON({text:'</script>'}).includes('<'));
 assert.equal(new RegExp(regexEscape('[a.*]')).test('[a.*]'),true);
 assert.throws(()=>title('   '),/Design title/);
});
