'use strict';
const all = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const one = (sel, root = document) => root.querySelector(sel);
const byId = id => document.getElementById(id);
const header = one('.masthead');
const nav = byId('navigation');
const burger = byId('burger');
const openers = all('.opener');
const smallNav = matchMedia('(max-width: 960px)');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const updateHeader = () => header.classList.toggle('scrolled', window.scrollY > 8);
window.addEventListener('scroll', updateHeader, {passive:true});
updateHeader();

function showDropdown(target) {
  openers.forEach(button => {
    const open = button === target;
    button.setAttribute('aria-expanded', String(open));
    byId(button.getAttribute('aria-controls')).hidden = !open;
  });
}
function mobileMenu(open) {
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  one('use', burger).setAttribute('href', open ? '#close' : '#menu');
  if (!open) showDropdown(null);
}
burger.addEventListener('click', () => {
  const show = !nav.classList.contains('open');
  mobileMenu(show);
  if (show) openers[0].focus({preventScroll:true});
});
smallNav.addEventListener('change', () => mobileMenu(false));
openers.forEach(button => {
  button.addEventListener('click', () => showDropdown(button.getAttribute('aria-expanded') === 'false' ? button : null));
  button.addEventListener('keydown', event => {
    if(event.key==='ArrowDown') {
      event.preventDefault();
      showDropdown(button);
      one('a', button.nextElementSibling).focus();
    }
  });
});
document.addEventListener('click', event => {
  if (!event.target.closest('.nav-group')) showDropdown(null);
  if (!header.contains(event.target)) mobileMenu(false);
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) mobileMenu(false);
  else if (!event.target.closest('.nav-group')) showDropdown(null);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const active = openers.find(button => button.getAttribute('aria-expanded') === 'true');
  if (active) {showDropdown(null); active.focus();}
  else if (nav.classList.contains('open')) {mobileMenu(false);burger.focus();}
});

const tabs = all('.audiences button');
const audienceIDs = tabs.map(tab => tab.getAttribute('aria-controls'));
const trainingIDs = all('.features details').map(d => d.id);
function selectCase(id) {
  tabs.forEach((tab,i) => {
    const selected = audienceIDs[i] === id;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    byId(audienceIDs[i]).hidden = !selected;
  });
}
tabs.forEach((button,i) => {
  button.addEventListener('click', () => {
    selectCase(audienceIDs[i]);
    history.replaceState(null, '', '#' + audienceIDs[i]);
  });
  button.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowLeft') next = (i + tabs.length - 1) % tabs.length;
    else if (event.key === 'ArrowRight') next = (i+1) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length-1;
    else return;
    event.preventDefault();
    tabs[next].click();
    tabs[next].focus();
  });
});

// An interactive explanation. No patient records or model data are processed here.
const workflows = {
  train:[
    ['Agree on a training plan', 'Each hospital reviews the shared plan, checks which sites will participate and selects its own dataset. Training begins once all sites approve.'],
    ['Train inside each hospital', 'A local Agent trains on the hospital’s records. It encrypts the resulting model update before sending it to the Hub.'],
    ['Combine encrypted updates', 'The Hub uses homomorphic encryption to add the updates while they are still encrypted. It can calculate the sum without reading each hospital’s contribution.'],
    ['Return the updated model', 'The Agents contribute decryption shares automatically for the approved run. A coordinating Agent uses the combined update to refresh the model and sends it to the sites.']
  ],
  infer:[
    ['Encrypt the input', 'In this separate workflow, a requester prepares the input locally and encrypts it before sending it to a model service. The demonstration uses synthetic data.'],
    ['Run the model', 'The service evaluates the model on the encrypted input. The prediction stays encrypted during the calculation.'],
    ['Read the prediction locally', 'The service returns the encrypted prediction. The requester uses their own key to decrypt it within their environment.']
  ]
};
const diagram = one('.diagram');
const stageList = one('.step-list');
const play = byId('play-tour');
const modes = all('.switch button');
const progress = one('.progress span');
let mode='train', phase=0, frame=0, elapsed=0, last=0, isPlaying=false, complete=false;
const stepTime = 8800;
function updateProgress() {
  progress.style.transform='scaleX(' + ((phase+elapsed/stepTime)/workflows[mode].length) + ')';
}
function setPhase(index) {
  phase=index;
  elapsed=0;
  last=performance.now();
  complete=false;
  diagram.dataset.phase=index;
  const trainingIcons=['building','database','lock','check'];
  const predictionIcons=['lock','lock','check'];
  all('.site use', diagram).forEach(icon => icon.setAttribute('href','#'+trainingIcons[index]));
  if (mode==='infer') one('.requester use',diagram).setAttribute('href','#'+predictionIcons[index]);
  all('.step',stageList).forEach((step,i) => {
    one('button',step).setAttribute('aria-expanded',String(i===index));
    one('p',step).hidden = i!==index;
  });
  updateProgress();
}
function playState(active) {
  cancelAnimationFrame(frame);
  isPlaying=active;
  last=performance.now();
  one('span',play).textContent=active ? 'Pause walkthrough' : complete ? 'Replay walkthrough' : elapsed > 0 ? 'Resume walkthrough' : 'Play walkthrough';
  one('use',play).setAttribute('href',active ? '#pause' : '#play');
  if (active) frame=requestAnimationFrame(tick);
}
function tick(now) {
  if(!isPlaying) return;
  elapsed+=Math.max(0,now-last);
  last=now;
  if(elapsed>=stepTime) {
    if(phase===workflows[mode].length-1){
      complete=true;
      elapsed=stepTime;
      updateProgress();
      playState(false);
      return;
    }
    setPhase(phase+1);
  }
  updateProgress();
  frame=requestAnimationFrame(tick);
}
function setMode(next) {
  mode=next;
  diagram.dataset.mode=mode;
  modes.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.mode===mode)));
  stageList.replaceChildren();
  workflows[mode].forEach(([heading,copy],i) => {
    const step=document.createElement('div');
    step.className='step';
    const button=document.createElement('button');
    const description=document.createElement('p');
    description.id='stage-'+i;
    description.textContent=copy;
    button.type='button';
    button.setAttribute('aria-controls',description.id);
    button.append(heading,one('.opener svg').cloneNode(true));
    button.addEventListener('click',()=>{setPhase(i);playState(false)});
    step.append(button,description);
    stageList.appendChild(step);
  });
  setPhase(0);
  playState(false);
}
setMode('train');
modes.forEach(button => button.addEventListener('click',()=>setMode(button.dataset.mode)));
play.addEventListener('click',()=>{
  if(complete) setPhase(0);
  playState(!isPlaying);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden && isPlaying) playState(false)});
const pauseOffscreen = new IntersectionObserver(entries => {
  if (!entries[0].isIntersecting && isPlaying) playState(false);
});
pauseOffscreen.observe(byId('technology'));

function route(id, fromWatch=false) {
  let target=byId(id);
  if (!target) return;
  if (audienceIDs.includes(id)) {
    selectCase(id);
    target=byId('use-cases');
  }
  if (trainingIDs.includes(id)) {
    byId(id).open=true;
    target=byId('platform');
  }
  if (fromWatch){
    setMode('train');
    playState(true);
  } else if(isPlaying) playState(false);
  mobileMenu(false);
  target.setAttribute('tabindex','-1');
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'start',behavior:reduceMotion.matches?'instant':'smooth'});
}
all('a[href^="#"]').forEach(link => link.addEventListener('click',event=>{
  if(event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const hash=link.hash;
  if(!hash || !byId(hash.slice(1))) return;
  event.preventDefault();
  if(location.hash!==hash) history.pushState(null,'',hash);
  route(hash.slice(1),link.id==='watch');
}));
window.addEventListener('popstate',()=>route(location.hash.slice(1)||'top'));
if(location.hash) requestAnimationFrame(()=>route(location.hash.slice(1)));

const demo=byId('demo-dialog');
const form=byId('demo-form');
const topic=byId('topic');
const draft=byId('draft');
const statusText=byId('copy-status');
const email='B.Ghaleb@napier.ac.uk';
function formChange(){
  byId('demo-title').textContent=topic.value==='pilot'?'Discuss a pilot':'Request a demo';
  draft.hidden=true;
  draft.value='';
  statusText.textContent='';
}
all('[data-demo]').forEach(button => button.addEventListener('click',()=>{
  mobileMenu(false);
  if(isPlaying) playState(false);
  topic.value=button.dataset.topic || 'overview';
  formChange();
  demo.showModal();
}));
byId('privacy-open').addEventListener('click',()=>byId('privacy-dialog').showModal());
all('dialog').forEach(dialog=>{
  one('.dismiss',dialog).addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
});
form.addEventListener('input',formChange);
function compose(){
  const organisation=byId('organisation').value.trim();
  const note=byId('comments').value.trim();
  const pilot=topic.value==='pilot';
  const choice=topic.selectedOptions[0].textContent;
  const subject=pilot?'PrivAI research pilot':'PrivAI demo request — '+choice;
  const ask=pilot?'I would like to discuss a potential research pilot with the PrivAI team.':'I would like to arrange a PrivAI demonstration covering '+(topic.value==='overview'?'the platform as a whole':choice.toLowerCase())+'.';
  const body=['Dear Dr Ghaleb,',organisation?'I am getting in touch from '+organisation+'.':'',ask,note,'Could we arrange a time to speak?','Kind regards,'].filter(Boolean).join('\n\n');
  return {body,subject};
}
form.addEventListener('submit',event=>{
  event.preventDefault();
  const {body,subject}=compose();
  statusText.textContent='If your email app does not open, choose “Copy draft” and paste it into your preferred email service.';
  window.location.href='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
});
byId('copy-message').addEventListener('click',async()=>{
  const {body,subject}=compose();
  const text='To: '+email+'\nSubject: '+subject+'\n\n'+body;
  try{
    await navigator.clipboard.writeText(text);
    statusText.textContent='Draft copied. Paste it into your email app to review and send.';
    draft.hidden=true;
  } catch {
    draft.hidden=false;
    draft.value=text;
    draft.focus();
    draft.select();
    statusText.textContent='Copy the selected draft and paste it into your email app.';
  }
});
