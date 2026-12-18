const ideaForm=document.getElementById('idea-form');
let generatedIdea='';
ideaForm?.addEventListener('submit',event=>{
  event.preventDefault();
  const topic=document.getElementById('idea-topic').value.trim();
  if(!topic)return;
  const style=document.getElementById('idea-style').value;
  const ideas={
    Modern:['bold sans-serif title, geometric accents and a cool blue palette','A fresh take on'],
    Playful:['bright blocks, rounded shapes and friendly typography','Make it happen:'],
    Minimal:['lots of white space, a single accent color and simple hierarchy','Introducing'],
    Elegant:['warm neutral tones, refined serif text and soft rounded details','Discover']
  };
  const [direction,heading]=ideas[style];
  generatedIdea='Title: '+heading+' '+topic+'\nVisual direction: '+direction+'.\nSuggested layout: Place the headline at the upper left, a large shape or accent in the center, and one clear call to action below.\nCaption: Explore '+topic+' with a '+style.toLowerCase()+' touch.';
  document.getElementById('idea-text').textContent=generatedIdea;
  document.getElementById('idea-result').classList.remove('hidden');
  document.getElementById('start-idea').href='/create.html?title='+encodeURIComponent((heading+' '+topic).slice(0,100));
  document.getElementById('idea-status').textContent='';
});
document.getElementById('copy-idea')?.addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(generatedIdea);document.getElementById('idea-status').textContent='Idea copied.';}
  catch{document.getElementById('idea-status').textContent='Clipboard unavailable. Select the idea text to copy it.';}
});
