'use strict';
const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('#navigation');
menu?.addEventListener('click',()=>{const opened=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!opened));menu.setAttribute('aria-label',opened?'فتح القائمة':'إغلاق القائمة');nav.classList.toggle('open',!opened)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav?.classList.contains('open')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','فتح القائمة');menu.focus()}});
function notify(t){const el=document.querySelector('#toast');el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),3500)}
let proposal='';const form=document.querySelector('#proposal-form');
form?.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const topic=form.elements.topic.value.trim(),why=form.elements.why.value.trim(),question=form.elements.question.value.trim(),contribution=form.elements.contribution.value.trim();if(!topic||!why){notify('أكمل عنوان الموضوع وسبب أهميته.');return}proposal=`اقتراح موضوع للقاء Leadership Circle\n\nالموضوع: ${topic}\n\nلماذا يهمنا الآن؟\n${why}${question?'\n\nسؤال الحوار:\n'+question:''}${contribution?'\n\nما يمكنني إضافته:\n'+contribution:''}`;document.querySelector('#proposal-text').textContent=proposal;const result=document.querySelector('#proposal-result');result.hidden=false;result.scrollIntoView({behavior:'smooth',block:'start'})});
async function copyProposal(){try{await navigator.clipboard.writeText(proposal);notify('تم نسخ الاقتراح. يمكنك لصقه في المحادثة المناسبة.')}catch{const range=document.createRange();range.selectNodeContents(document.querySelector('#proposal-text'));const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);notify('تم تحديد النص. استخدم أمر النسخ في جهازك.')}}
document.querySelector('#copy-proposal')?.addEventListener('click',copyProposal);
document.querySelector('#share-proposal')?.addEventListener('click',async()=>{if(navigator.share){try{await navigator.share({title:'اقتراح للقاء Leadership Circle',text:proposal})}catch(err){if(err.name!=='AbortError')await copyProposal()}}else await copyProposal()});
document.querySelector('#edit-proposal')?.addEventListener('click',()=>{document.querySelector('#topic').focus();form.scrollIntoView({behavior:'smooth',block:'start'})});

const searchInput=document.querySelector('#topic-search'),topicFilter=document.querySelector('#topic-filter');
function filterTopics(){let count=0;const q=(searchInput?.value||'').trim().normalize('NFKD').replace(/[\u064B-\u065F]/g,'');document.querySelectorAll('.gathering').forEach(a=>{a.hidden=!(a.textContent.normalize('NFKD').replace(/[\u064B-\u065F]/g,'').includes(q)&&(topicFilter.value==='all'||a.id===topicFilter.value));if(!a.hidden)count++});const clear=document.getElementById('reset-search');if(clear)clear.hidden=!q&&topicFilter.value==='all';document.querySelector('#search-status').textContent=count?'عدد الموضوعات المطابقة: '+count:'لا توجد موضوعات مطابقة. جرّب كلمة أخرى أو جميع المجالات.'}
searchInput?.addEventListener('input',filterTopics);topicFilter?.addEventListener('change',filterTopics);
let savedReadings=[];try{const x=JSON.parse(localStorage.getItem('lc-saved-readings')||'[]');if(Array.isArray(x))savedReadings=x.filter(x=>['results','questions','shared'].includes(x))}catch{}
let savedOnly=false;function renderSaved(){document.querySelectorAll('.save-reading').forEach(b=>{const yes=savedReadings.includes(b.dataset.reading);b.setAttribute('aria-pressed',String(yes));b.textContent=yes?'محفوظة على جهازي — إلغاء الحفظ':'حفظ القراءة على جهازي';b.closest('article').hidden=savedOnly&&!yes});document.querySelectorAll('.insight-index a').forEach(a=>{a.hidden=savedOnly&&!savedReadings.includes(a.hash.slice(1))});const s=document.querySelector('#saved-status');if(s)s.textContent=savedReadings.length?'عدد قراءاتك المحفوظة: '+savedReadings.length:'لم تحفظ قراءات بعد.'}
function persistSaved(next){try{localStorage.setItem('lc-saved-readings',JSON.stringify(next));savedReadings=next;renderSaved()}catch{notify('تعذّر الحفظ المحلي. تحقق من سماح المتصفح بالتخزين.')}}
document.querySelectorAll('.save-reading').forEach(b=>b.addEventListener('click',()=>persistSaved(savedReadings.includes(b.dataset.reading)?savedReadings.filter(x=>x!==b.dataset.reading):[...savedReadings,b.dataset.reading])));
document.querySelector('#saved-only')?.addEventListener('click',e=>{savedOnly=!savedOnly;e.currentTarget.setAttribute('aria-pressed',String(savedOnly));e.currentTarget.textContent=savedOnly?'عرض جميع القراءات':'عرض المحفوظ فقط';renderSaved()});document.querySelector('#clear-saved')?.addEventListener('click',()=>{persistSaved([]);notify('تم مسح محفوظات القراءة من هذا المتصفح.')});renderSaved();

const prompts=[
 {key:'impact',label:'الاستراتيجية والأثر',title:'من التنفيذ إلى الأثر',body:'ما الذي تغيّر للمستفيد بعد أن أنهينا المشروع؟',hint:'اذكر نتيجة واحدة لاحظتها، ودليلًا واحدًا تستند إليه.'},
 {key:'decision',label:'اتخاذ القرار',title:'متى نراجع القرار؟',body:'ما المعلومة التي لو عرفناها مبكرًا لغيّرت قرارنا؟',hint:'اختر قرارًا واحدًا، وحدّد الافتراض الذي بنيتم عليه.'},
 {key:'partnership',label:'التعاون بين القطاعات',title:'مسؤولية مشتركة',body:'عندما تشترك أكثر من جهة في خدمة واحدة، من يتابع تجربة المستفيد كاملة؟',hint:'استحضر نقطة تسليم واحدة بين جهتين وكيف أثّرت في النتيجة.'},
 {key:'learning',label:'التعلّم من التجربة',title:'درس من تجربة لم تنجح',body:'ما الذي تعلّمناه من محاولة لم تنجح، وكيف غيّر المحاولة التالية؟',hint:'ركّز على التغيير في طريقة العمل، واترك أسماء الأشخاص خارج القصة.'}
];
const nextPrompt=document.getElementById('next-prompt');
if(nextPrompt){let index=0;nextPrompt.hidden=false;nextPrompt.addEventListener('click',()=>{
 index=(index+1)%prompts.length;const p=prompts[index];
 document.getElementById('prompt-category').textContent=p.label;
 document.getElementById('prompt-text').textContent=p.body;
 document.getElementById('prompt-hint').textContent=p.hint;
 document.getElementById('prompt-count').textContent=(index+1).toLocaleString('ar-SA')+' من ٤';
 document.getElementById('use-prompt').href='participate.html?prompt='+p.key+'#proposal-form';
})}
if(form){const key=new URLSearchParams(location.search).get('prompt'),p=prompts.find(i=>i.key===key);
 if(p){form.elements.topic.value=p.title;form.elements.question.value=p.body;document.getElementById('prefill-note').hidden=false;}}

document.getElementById('reset-search')?.addEventListener('click',()=>{searchInput.value='';topicFilter.value='all';filterTopics();searchInput.focus()});
