const {validateContent} = require('../utils/helpers');
const records = [
 ['fashion-lifestyle','Fashion & lifestyle','Instagram post','social-media','1490481651871-ab68de25d43d','#f9e5df','#9a4b62','STYLE NOTES', 'New season • new stories'],
 ['food-cafe','Food & cafe','Instagram post','social-media','1540189549336-e6e99c3679fe','#fff1d3','#9a482e','CAFÉ DAYS','Fresh flavors every morning'],
 ['digital-creator','Digital creator','Story template','social-media','1516321318423-f06f85e504b3','#e2efff','#305abb','CREATE MORE','Ideas worth sharing'],
 ['business-updates','Business updates','Social post','social-media','1497366754035-f200968a6e72','#e1f4ef','#25685b','BIG NEWS','A fresh chapter starts here'],
 ['professional-presentation','Professional presentation','Clean and modern slides','presentations','1454165804606-c3d57bc86b40','#e8edf7','#283a78','YOUR NEXT BIG IDEA','A professional presentation'],
 ['team-project','Team project','Present your next big idea','presentations','1552664730-d307ca884978','#fff0dc','#7847a6','WORK TOGETHER','Plan • build • share'],
 ['creative-pitch','Creative pitch deck','For ideas and startups','presentations','1516321318423-f06f85e504b3','#dde6ff','#4d2fa5','THE PITCH','Make every idea count'],
 ['creative-posters','Creative posters','Promote an idea','posters','1541701494587-cb58502866ab','#f3ddff','#6a319c','MAKE IT HAPPEN','An event for curious minds'],
 ['flyers-notices','Flyers and notices','Share information','flyers','1517842645767-c639042777db','#dff4e9','#136455','JOIN US','Date • time • location'],
 ['study-planners','Study planners','Plan your week','education','1519682337058-a94d519337bc','#fff6d9','#936126','MY STUDY PLAN','Focus on one goal today'],
 ['art-invitations','Art and invitations','Celebrate in style','invitations','1513364776144-60967b0f800f','#f9e4ee','#933568','YOU ARE INVITED','An evening of creativity'],
 ['invitations','Invitations','Celebrate important moments','invitations','1511988617509-a57c8a288659','#fce3e1','#8c4545','LET’S CELEBRATE','Join our special occasion'],
 ['photo-cards','Photo cards','Make memories memorable','personal','1517841905240-472988babdf9','#dcebe6','#386959','A LITTLE MOMENT','Make a lasting memory'],
 ['greeting-cards','Greeting cards','Send a thoughtful message','personal','1490750967868-88aa4486c946','#fce5f2','#9a3d70','HELLO, FRIEND','Sending good wishes'],
 ['business-brand','Business brand kit','A versatile brand introduction','business','1497366754035-f200968a6e72','#f1e6d9','#543e37','STUDIO BLOOM','Identity • purpose • style'],
 ['modern-resume','Modern resume','A clean resume cover','resumes','1517842645767-c639042777db','#edf1fa','#293e68','YOUR NAME','Skills • experience • education'],
 ['class-notes','Class notes','A structured study cover','education','1519682337058-a94d519337bc','#dff1ff','#315b7e','CLASS NOTES','Learn something new'],
 ['document-cover','Document cover','A title page for reports','documents','1454165804606-c3d57bc86b40','#f7efdf','#795335','MY REPORT','Research • findings • next steps'],
 ['video-cover','Video cover','Static video thumbnail design','video','1516321318423-f06f85e504b3','#e8defc','#6545a4','PRESS PLAY','An eye-catching cover'],
 ['idea-board','Idea board','A static visual brainstorm board','whiteboard','1552664730-d307ca884978','#e8f6e5','#446a45','IDEA BOARD','Discover • explore • refine'],
 ['sheet-cover','Sheet cover','A static cover graphic for tables','sheets','1454165804606-c3d57bc86b40','#e0edf8','#32567f','THE NUMBERS','A visual summary'],
 ['website-mockup','Website mockup','A static landing-page design','websites','1516321318423-f06f85e504b3','#e9e5ff','#6053a3','YOUR WEBSITE','A fresh digital experience']
];
function makeTemplate(row,i) {
 const [slug,title,description,category,photo,background,accent,headline,subtitle] = row;
 const [width,height] = category==='presentations' ? [960,540] : ['posters','flyers','resumes','documents','education'].includes(category) ? [600,800] : [800,800];
 const mx=Math.round(width*.085), top=Math.round(height*.30), textWidth=width-2*mx;
 const elements=[
   {id:'accent',type:'rectangle',x:mx,y:mx,width:Math.round(width*.18),height:12,color:accent},
   {id:'circle',type:'circle',x:width-Math.round(width*.31),y:Math.round(height*.07),width:Math.round(width*.23),height:Math.round(height*.21),color:accent},
   {id:'headline',type:'text',x:mx,y:top,width:textWidth,height:Math.round(height*.32),color:accent,text:headline,fontSize:Math.round(width*.083),font:'Arial',bold:true},
   {id:'subtitle',type:'text',x:mx,y:Math.round(height*.70),width:textWidth,height:Math.round(height*.17),color:accent,text:subtitle,fontSize:Math.round(width*.038),font:'Georgia',bold:false}
 ];
 return {slug,title,description,category,image:'/assets/photos/photo-'+photo+'.jpg',featured:i<7,content:validateContent({width,height,background,elements})};
}
module.exports = records.map(makeTemplate);
