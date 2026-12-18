const crypto = require('node:crypto');
const mongoose = require('mongoose');
const CATEGORIES = {
  'social-media': 'Social media', presentations: 'Presentations',
  posters: 'Posters', flyers: 'Flyers', resumes: 'Resumes',
  invitations: 'Invitations', business: 'Business', education: 'Education',
  personal: 'Personal', documents: 'Documents', video: 'Video cover graphics',
  whiteboard: 'Whiteboards', sheets: 'Sheet graphics', websites: 'Website mockups'
};
const GROUPS = {
  'social-media': ['social-media'], presentations: ['presentations'],
  print: ['posters', 'flyers', 'education', 'invitations'],
  personal: ['personal', 'invitations'], business: ['business', 'resumes', 'documents'],
  education: ['education']
};
const colorPattern = /^#[0-9a-f]{6}$/i;
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeJSON = value => JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
const queryText = (value, max = 100) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const regexEscape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function fail(status, message) { const error = new Error(message); error.status = status; throw error; }
function requiredText(value, label, max = 100) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) fail(400, label + ' must be 1–' + max + ' characters.');
  return value.trim();
}
function validId(id) { if (typeof id !== 'string' || !mongoose.isObjectIdOrHexString(id)) fail(404, 'Design not found.'); return id; }
function safeNext(value) {
  return typeof value === 'string' && /^\/(?!\/)[a-zA-Z0-9/?=&_%.-]*$/.test(value) && !/%(?:2f|5c)/i.test(value) ? value : '/projects.html';
}
function title(value) { return requiredText(value, 'Design title', 100); }
function number(value, min, max, label) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) fail(400, 'Invalid ' + label + '.');
  return value;
}
function validateContent(value) {
  let data;
  try { data = typeof value === 'string' ? JSON.parse(value) : value; } catch { fail(400, 'Invalid design JSON.'); }
  if (!data || typeof data.background !== 'string' || !colorPattern.test(data.background) || !Array.isArray(data.elements) || data.elements.length > 100) fail(400, 'Design must have a valid background and no more than 100 elements.');
  const width = number(data.width, 300, 1600, 'canvas width');
  const height = number(data.height, 300, 1600, 'canvas height');
  if (!Number.isInteger(width) || !Number.isInteger(height)) fail(400, 'Canvas dimensions must be integers.');
  const ids = new Set();
  const elements = data.elements.map(e => {
    if (!e || !['text','rectangle','circle'].includes(e.type) || typeof e.id !== 'string' || !/^[a-zA-Z0-9-]{1,64}$/.test(e.id) || ids.has(e.id) || typeof e.color !== 'string' || !colorPattern.test(e.color)) fail(400, 'Invalid design element.');
    ids.add(e.id);
    const result = {id:e.id,type:e.type,x:number(e.x,0,width,'element x'),y:number(e.y,0,height,'element y'),width:number(e.width,10,width,'element width'),height:number(e.height,10,height,'element height'),color:e.color};
    if (result.x + result.width > width + 0.001 || result.y + result.height > height + 0.001) fail(400, 'Element must fit inside canvas.');
    if (e.type === 'text') {
      if (typeof e.text !== 'string' || e.text.length > 500) fail(400, 'Text must be at most 500 characters.');
      result.text = e.text; result.fontSize = number(e.fontSize, 10, 160, 'font size');
      result.font = ['Arial','Georgia','Courier New'].includes(e.font) ? e.font : 'Arial';
      result.bold = e.bold === true;
    }
    return result;
  });
  return {width,height,background:data.background,elements};
}
function blankContent(format) {
  const sizes = { square:[800,800], landscape:[960,540], portrait:[600,800] };
  const [width,height] = sizes[format] || sizes.square;
  return {width,height,background:'#ffffff',elements:[]};
}
function newToken() { return crypto.randomBytes(32).toString('hex'); }
module.exports = { CATEGORIES,GROUPS,escapeHtml,safeJSON,queryText,regexEscape,fail,requiredText,validId,safeNext,title,validateContent,blankContent,newToken,colorPattern };
