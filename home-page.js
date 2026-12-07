/* Personal planning lives beside, and does not award, study XP. */
(()=>{
 'use strict';
 const nav=document.querySelector('.rex-sidebar-nav'),main=document.querySelector('main');if(!nav||!main)return;
 const key='rex-home-planner-v1',eventsKey='rex-home-countdown-targets-v1',countdownFormatKey='rex-countdown-format-v1';
 const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Australia/Sydney',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const sydneyClock=new Intl.DateTimeFormat('en-CA',{timeZone:'Australia/Sydney',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
 function sydneyDayStart(date){const wall=Date.parse(date+'T00:00:00Z');let instant=wall;for(let i=0;i<4;i++){const parts=Object.fromEntries(sydneyClock.formatToParts(new Date(instant)).map(part=>[part.type,part.value])),shown=Date.UTC(+parts.year,+parts.month-1,+parts.day,+parts.hour,+parts.minute,+parts.second),delta=shown-wall;if(!delta)break;instant-=delta}return instant}
 const validDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d;
 const shift=(d,n)=>new Date(Date.parse(d+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
 let model,blocked=false,selected=today(),lastToday=selected;
 function load(){try{model=JSON.parse(localStorage.getItem(key)||'{"tasks":[],"habits":[]}');if(!model||!Array.isArray(model.tasks)||!Array.isArray(model.habits)||!model.tasks.every(r=>r&&typeof r.id==='string'&&typeof r.title==='string'&&(r.date===''||validDate(r.date)))||!model.habits.every(r=>r&&typeof r.id==='string'&&typeof r.title==='string'&&Array.isArray(r.days)&&r.days.every(validDate))||(model.checkins!==undefined&&(!Array.isArray(model.checkins)||!model.checkins.every(validDate))))throw Error();blocked=false}catch{model={tasks:[],habits:[]};blocked=true}}
 load();
 const panel=document.createElement('section');panel.id='lifeHome';panel.className='panelview life-home';main.prepend(panel);
 panel.innerHTML=`<header class="life-heading"><div><h1>Home</h1><p class="life-date"></p></div><div class="life-heading-actions"><button type="button" class="life-focus"></button></div></header>
 <section class="life-overview" aria-label="Today"><div class="life-ring"><strong>0%</strong><span>Today</span></div><div class="life-stats" aria-label="Today at a glance"></div></section><p class="life-status" role="status"></p>
 <div class="life-columns"><section class="life-card life-agenda" data-view="day" aria-label="Agenda"><div class="agenda-tabs" role="tablist" aria-label="Agenda view"><span class="agenda-switch" role="presentation"><button type="button" id="agenda-tab-day" role="tab" data-agenda-view="day" aria-selected="true" aria-controls="agenda-content">My Day</button><button type="button" id="agenda-tab-month" role="tab" data-agenda-view="month" aria-selected="false" aria-controls="agenda-content" tabindex="-1">My Month</button></span><button type="button" id="agenda-tab-list" aria-label="清单" title="清单" role="tab" data-agenda-view="list" aria-selected="false" aria-controls="agenda-content" tabindex="-1">☷ List</button></div><div class="agenda-toolbar"><div class="agenda-hero"><b></b><div><small></small><h2></h2></div></div><label class="agenda-date"><strong class="agenda-caption"></strong><input type="date" class="agenda-date-input" aria-label="Select agenda date"></label><div class="agenda-date-actions"><button type="button" data-agenda-step="-1" aria-label="Previous agenda period">‹</button><button type="button" class="agenda-today">Today</button><button type="button" data-agenda-step="1" aria-label="Next agenda period">›</button><details class="agenda-menu"><summary aria-label="Agenda options">•••</summary><div class="life-filters"><button type="button" data-filter="all" aria-pressed="true">All</button><button type="button" data-filter="open" aria-pressed="false">To do</button><button type="button" data-filter="done" aria-pressed="false">Done</button></div></details></div></div><div class="agenda-week" role="group" aria-label="Browse dates"></div><div class="agenda-day-heading"><h2>My tasks</h2><span class="agenda-day-count"></span></div><div id="agenda-content" role="tabpanel" aria-labelledby="agenda-tab-day"><section class="month-sky" hidden><h2 class="month-sky-title"></h2><div class="agenda-month" aria-label="Month calendar" hidden></div></section><section class="month-planner" hidden></section><div class="life-tasks"></div></div><button type="button" data-add="task" class="agenda-add" aria-label="Add task">＋</button></section>
 <aside><section class="life-card life-dates-card"><header><h2>Countdowns</h2><button type="button" data-add="event" aria-label="Add important date">＋</button></header><div class="life-events"></div></section><section class="life-card"><header><h2>Habits</h2><button type="button" data-add="habit">＋ Habit</button></header><div class="life-habits"></div></section></aside></div>`;
 const countdownToggle=document.createElement('button');countdownToggle.type='button';countdownToggle.className='life-countdown-toggle';panel.querySelector('.life-heading-actions').prepend(countdownToggle);
 const countdownPage=document.createElement('section');countdownPage.className='life-countdown-page';countdownPage.hidden=true;countdownPage.setAttribute('aria-label','Countdowns');const countdownCard=panel.querySelector('.life-dates-card');countdownPage.append(countdownCard);panel.append(countdownPage);const countdownBack=document.createElement('button');countdownBack.type='button';countdownBack.className='life-countdown-back';countdownBack.textContent='⊙';countdownBack.setAttribute('aria-label','Close countdowns');countdownCard.querySelector('header').prepend(countdownBack);const countdownOptions=document.createElement('details');countdownOptions.className='countdown-options';countdownOptions.innerHTML='<summary aria-label="Countdown menu"><span aria-hidden="true">☰</span></summary><div><span class="countdown-menu-label">Filter</span><button type="button" data-countdown-filter="all" aria-pressed="true">全部</button><button type="button" data-countdown-filter="anniversary" aria-pressed="false">纪念日</button><button type="button" data-countdown-filter="birthday" aria-pressed="false">生日</button><button type="button" data-countdown-filter="holiday" aria-pressed="false">节日</button><span class="countdown-menu-label">Display</span><button type="button" data-countdown-format="days" aria-pressed="true">Days</button><button type="button" data-countdown-format="time" aria-pressed="false">Years · days · time</button></div>';countdownCard.querySelector('header').prepend(countdownOptions);let countdownFilter='all',countdownFormat='days';try{countdownFormat=localStorage.getItem(countdownFormatKey)==='time'?'time':'days'}catch{}countdownOptions.querySelectorAll('[data-countdown-format]').forEach(item=>item.setAttribute('aria-pressed',String(item.dataset.countdownFormat===countdownFormat)));countdownOptions.querySelectorAll('[data-countdown-filter]').forEach(button=>button.addEventListener('click',()=>{countdownFilter=button.dataset.countdownFilter;countdownOptions.querySelectorAll('[data-countdown-filter]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));countdownOptions.open=false;render()}));countdownOptions.querySelectorAll('[data-countdown-format]').forEach(button=>button.addEventListener('click',()=>{countdownFormat=button.dataset.countdownFormat;try{localStorage.setItem(countdownFormatKey,countdownFormat)}catch{}countdownOptions.querySelectorAll('[data-countdown-format]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));countdownOptions.open=false;render()}));document.addEventListener('pointerdown',event=>{if(!countdownOptions.contains(event.target))countdownOptions.open=false});countdownCard.querySelector('[data-add=event]').classList.add('countdown-add');
 const habitsToggle=document.createElement('button');habitsToggle.type='button';habitsToggle.className='life-habits-toggle';panel.querySelector('.life-heading-actions').prepend(habitsToggle);const habitsPage=document.createElement('section');habitsPage.className='life-habits-page';habitsPage.hidden=true;habitsPage.setAttribute('aria-label','Habits');const habitsCard=panel.querySelector('.life-habits').closest('.life-card');habitsPage.append(habitsCard);panel.append(habitsPage);panel.querySelector('.life-columns>aside').remove();const habitsClose=document.createElement('button');habitsClose.type='button';habitsClose.textContent='⊙';habitsClose.className='life-habits-close';habitsClose.setAttribute('aria-label','Close habits');habitsCard.querySelector('header').append(habitsClose);
 const headerIcons = [
  [habitsToggle, 'Habits', '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="m7.5 12 3 3 6-6"/>'],
  [countdownToggle, 'Countdowns', '<path d="M6 3h12M6 21h12M7 3v3c0 3 3 4 5 6-2 2-5 3-5 6v3m10-18v3c0 3-3 4-5 6 2 2 5 3 5 6v3"/>'],
  [panel.querySelector('.life-focus'), 'Focus timer', '<circle cx="12" cy="13.5" r="7.5"/><path d="M9.5 2.5h5M12 3v3m5.5 1.5 1.7-1.7M12 13.5l3-3"/>']
 ];
 for(const [button,name,shape] of headerIcons){
  button.title=name;button.setAttribute('aria-label',name);
  button.innerHTML='<svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+shape+'</svg>';
 }
 function showHabits(open){panel.classList.toggle('show-habits',open);habitsPage.hidden=!open;habitsToggle.setAttribute('aria-expanded',String(open));if(open){render();habitsClose.focus()}else habitsToggle.focus();window.scrollTo({top:0,behavior:'instant'})}
 habitsToggle.addEventListener('click',()=>showHabits(true));habitsClose.addEventListener('click',()=>showHabits(false));document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!habitsPage.hidden&&!document.querySelector('.life-editor'))showHabits(false)});
 function enableFloatingAdd(button,isVisible){let drag=null,suppressClick=false;
  function place(x,y){const size=button.getBoundingClientRect(),left=Math.max(8,Math.min(x,Math.max(8,innerWidth-size.width-8))),top=Math.max(8,Math.min(y,Math.max(8,innerHeight-size.height-8)));button.style.left=left+'px';button.style.top=top+'px';button.style.right='auto';button.style.bottom='auto'}
  button.addEventListener('pointerdown',event=>{if(event.button!==0||event.isPrimary===false)return;const rect=button.getBoundingClientRect();suppressClick=false;drag={id:event.pointerId,x:event.clientX,y:event.clientY,left:rect.left,top:rect.top,moved:false};button.setPointerCapture?.(event.pointerId)});
  document.addEventListener('pointermove',event=>{if(!drag||event.pointerId!==drag.id)return;if(event.cancelable)event.preventDefault();const dx=event.clientX-drag.x,dy=event.clientY-drag.y;if(Math.hypot(dx,dy)>6)drag.moved=true;if(drag.moved){place(drag.left+dx,drag.top+dy);button.classList.add('is-dragging')}});
  document.addEventListener('touchmove',event=>{if(drag&&event.cancelable)event.preventDefault()},{passive:false});
  function endDrag(event){if(!drag||event.pointerId!==drag.id)return;suppressClick=drag.moved;drag=null;button.classList.remove('is-dragging')}
  document.addEventListener('pointerup',endDrag);document.addEventListener('pointercancel',endDrag);button.addEventListener('lostpointercapture',endDrag);
  button.addEventListener('click',event=>{if(suppressClick&&event.detail!==0){event.preventDefault();event.stopImmediatePropagation();suppressClick=false}},true);
  addEventListener('resize',()=>{if(button.style.left&&isVisible()){const rect=button.getBoundingClientRect();place(rect.left,rect.top)}})
 }
 enableFloatingAdd(countdownCard.querySelector('.countdown-add'),()=>!countdownPage.hidden);
 enableFloatingAdd(panel.querySelector('.agenda-add'),()=>panel.classList.contains('active')&&!panel.classList.contains('show-countdowns')&&!panel.classList.contains('show-habits'));
 function showCountdowns(open){countdownOptions.open=false;panel.classList.toggle('show-countdowns',open);countdownPage.hidden=!open;countdownToggle.setAttribute('aria-expanded',String(open));if(open){render();countdownBack.focus()}else countdownToggle.focus();window.scrollTo({top:0,behavior:'instant'})}
 countdownToggle.addEventListener('click',()=>showCountdowns(true));countdownBack.addEventListener('click',()=>showCountdowns(false));document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!countdownPage.hidden&&!document.querySelector('.life-editor')){if(countdownOptions.open){countdownOptions.open=false;countdownOptions.querySelector('summary').focus()}else showCountdowns(false)}});
 const $=s=>panel.querySelector(s),el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
 const homeButton=el('button');homeButton.type='button';homeButton.dataset.sideView='lifeHome';homeButton.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m3 10 9-7 9 7v10h-6v-7H9v7H3Z"/></svg><span>Home</span>';
 homeButton.addEventListener('click',()=>{panel.classList.remove('show-countdowns','show-habits');habitsPage.hidden=true;habitsToggle.setAttribute('aria-expanded','false');countdownPage.hidden=true;countdownToggle.setAttribute('aria-expanded','false');document.querySelectorAll('.panelview').forEach(p=>p.classList.toggle('active',p===panel));nav.querySelectorAll('button').forEach(b=>{b.classList.toggle('active',b===homeButton);b.setAttribute('aria-current',b===homeButton?'page':'false')});render();window.scrollTo({top:0,behavior:'instant'})});nav.prepend(homeButton);
 const prep=nav.querySelector('[data-side-view="home"] span');if(prep){prep.textContent='PTE';const button=prep.closest('button');button.setAttribute('aria-label','PTE');const icon=button.querySelector('svg');if(icon)icon.innerHTML='<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6M9 11h6M9 15h2m3 1 1.5 1.5L18 14"/>'}
 function status(text){$('.life-status').textContent=text}
 function notify(message,tone='success'){dispatchEvent(new CustomEvent('rex-feedback',{detail:{message,tone}}))}
 function persist(next,message='Saved'){if(blocked){status('Planner storage could not be read. Existing data has been preserved.');return false}try{localStorage.setItem(key,JSON.stringify(next));updatePendingOrder(model.tasks,next.tasks);model=next;dispatchEvent(new Event('rex-local-changed'));render();notify(message);return true}catch{status('Could not save. Your changes are still in the form; check browser storage.');notify('Could not save. Your changes are retained.','error');return false}}
 function events(){try{const data=JSON.parse(localStorage.getItem(eventsKey)||'[]');if(!Array.isArray(data))throw Error();return data}catch{return null}}
 function saveEvents(next,message='Saved'){if(events()===null){status('Important dates could not be read. Existing data has been preserved.');return false}try{localStorage.setItem(eventsKey,JSON.stringify(next));dispatchEvent(new Event('rex-local-changed'));render();notify(message);return true}catch{status('Could not save important dates. Check browser storage.');notify('Could not save the date.','error');return false}}
 const action=(label,fn,cls)=>{const b=el('button',label,cls);b.type='button';b.addEventListener('click',fn);return b};
 let habitStatsMonth=today().slice(0,7);
 const habitStatsPanel=el('section',undefined,'habit-monthly-stats');habitStatsPanel.hidden=true;habitStatsPanel.setAttribute('aria-label','Monthly habit statistics');
 const habitStatsToolbar=el('div',undefined,'habit-monthly-toolbar'),habitStatsPrevious=action('‹',()=>changeHabitStatsMonth(-1)),habitStatsTitle=el('h3'),habitStatsNext=action('›',()=>changeHabitStatsMonth(1));habitStatsPrevious.setAttribute('aria-label','Previous month');habitStatsNext.setAttribute('aria-label','Next month');habitStatsToolbar.append(habitStatsPrevious,habitStatsTitle,habitStatsNext);
 const habitStatsSummary=el('div',undefined,'habit-monthly-summary'),habitStatsCheckins=el('article'),habitStatsActiveDays=el('article');habitStatsCheckins.append(el('strong','0'),el('span','Check-ins'));habitStatsActiveDays.append(el('strong','0'),el('span','Active days'));habitStatsSummary.append(habitStatsCheckins,habitStatsActiveDays);
 const habitStatsContent=el('div',undefined,'habit-monthly-content'),habitStatsCalendar=el('div',undefined,'habit-monthly-calendar'),habitStatsBreakdown=el('div',undefined,'habit-monthly-breakdown');habitStatsContent.append(habitStatsCalendar,habitStatsBreakdown);habitStatsPanel.append(habitStatsToolbar,habitStatsSummary,habitStatsContent);
 const habitStatsToggle=action('Month stats',()=>{habitStatsPanel.hidden=!habitStatsPanel.hidden;habitStatsToggle.setAttribute('aria-expanded',String(!habitStatsPanel.hidden));if(!habitStatsPanel.hidden)renderHabitStats()},'life-habit-stats-toggle');habitStatsToggle.setAttribute('aria-expanded','false');habitStatsToggle.setAttribute('aria-controls','habitMonthlyStats');habitStatsPanel.id='habitMonthlyStats';habitsCard.querySelector('header').insertBefore(habitStatsToggle,habitsClose);habitsCard.querySelector('.life-habits').before(habitStatsPanel);
 function changeHabitStatsMonth(offset){const [year,month]=habitStatsMonth.split('-').map(Number),date=new Date(Date.UTC(year,month-1+offset,1));habitStatsMonth=date.toISOString().slice(0,7);renderHabitStats()}
 function renderHabitStats(){const [year,month]=habitStatsMonth.split('-').map(Number),first=new Date(Date.UTC(year,month-1,1)),daysInMonth=new Date(Date.UTC(year,month,0)).getUTCDate(),monthKey=habitStatsMonth,monthHabits=model.habits.map(habit=>({habit,dates:new Set((habit.days||[]).filter(date=>date.startsWith(monthKey)))})),dayCounts=new Map();for(const {dates} of monthHabits)for(const date of dates)dayCounts.set(date,(dayCounts.get(date)||0)+1);const total=[...dayCounts.values()].reduce((sum,count)=>sum+count,0);habitStatsTitle.textContent=new Intl.DateTimeFormat('en-AU',{timeZone:'UTC',month:'long',year:'numeric'}).format(first);habitStatsCheckins.querySelector('strong').textContent=String(total);habitStatsActiveDays.querySelector('strong').textContent=String(dayCounts.size);habitStatsCalendar.replaceChildren();habitStatsCalendar.setAttribute('aria-label',habitStatsTitle.textContent+' check-in calendar');for(const label of ['M','T','W','T','F','S','S']){const cell=el('span',label,'habit-monthly-weekday');cell.setAttribute('aria-hidden','true');habitStatsCalendar.append(cell)}const offset=(first.getUTCDay()+6)%7;for(let blank=0;blank<offset;blank++)habitStatsCalendar.append(el('span',undefined,'habit-monthly-blank'));for(let day=1;day<=daysInMonth;day++){const date=monthKey+'-'+String(day).padStart(2,'0'),count=dayCounts.get(date)||0,cell=el('span',String(day),'habit-monthly-day');cell.dataset.count=String(Math.min(count,3));cell.title=date+': '+count+' check-ins';cell.setAttribute('aria-label',date+', '+count+' '+(count===1?'check-in':'check-ins'));habitStatsCalendar.append(cell)}habitStatsBreakdown.replaceChildren(el('h4','By habit'));if(!monthHabits.length){habitStatsBreakdown.append(el('p','No habits yet.','life-empty'));return}for(const {habit,dates} of monthHabits){const row=el('div',undefined,'habit-monthly-row'),name=el('span',habit.title),count=el('strong',String(dates.size));count.setAttribute('aria-label',dates.size+' check-ins');row.append(name,count);habitStatsBreakdown.append(row)}}
 function remove(kind,item){if(!confirm((kind==='task'&&item.repeat&&item.repeat!=='none'?'Delete recurring task and all its dates: “':'Delete “')+item.title+'”?'))return;if(kind==='event')saveEvents(events().filter(r=>r.id!==item.id),'Deleted');else persist({...model,[kind==='task'?'tasks':'habits']:model[kind==='task'?'tasks':'habits'].filter(r=>r.id!==item.id)},'Deleted')}
 function controls(row,kind,item){const group=el('span',undefined,'life-row-actions');const edit=action('Edit',()=>editor(kind,item)),del=action('×',()=>remove(kind,item));edit.className='life-edit-button';edit.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5 4 4M4 20l4-1L20 7a2.8 2.8 0 0 0-4-4L4 15Z"/></svg>';edit.title='Edit';del.title='Delete';edit.setAttribute('aria-label','Edit '+item.title);del.setAttribute('aria-label','Delete '+item.title);group.append(edit,del);row.append(group)}
 const morpekoModes={'morpeko-full':'莫鲁贝可 · 饱腹模式','morpeko-hangry':'莫鲁贝可 · 空腹模式','keldeo':'凯路迪欧'};
 function morpekoIcon(mode){const wrap=el('span',undefined,'habit-morpeko'),image=el('img');image.src=({'morpeko-full':'assets/habit-morpeko-full-clear.png','morpeko-hangry':'assets/habit-morpeko-hangry-clear.png','keldeo':'assets/habit-keldeo-clear.png'})[mode];image.alt=morpekoModes[mode];image.width=40;image.height=40;wrap.append(image);return wrap}
 function editor(kind,item,defaults={}){const d=el('dialog',undefined,'life-editor');if(kind==='task')d.classList.add('task-editor');const title=el('h2',(item?'Edit ': 'Add ')+(kind==='task'&&item?.repeat&&item.repeat!=='none'?'recurring task':{task:'task',habit:'habit',event:'important date'}[kind]));title.id='lifeEditorTitle';d.setAttribute('aria-labelledby',title.id);const form=el('form');function field(label,name,type,value){const wrap=el('label'),caption=el('span',label,'task-field-label'),input=el('input');wrap.append(caption);input.name=name;input.type=type;input.value=value||'';wrap.append(input);form.append(wrap);return input}const name=field('Name','title','text',item?.title);name.required=true;name.maxLength=80;let date,time,dueDate,dueTime,priority,repeat,interval,category,pinned,icon,subtaskRows=[],weekdayInputs=[];
 if(kind==='habit'){icon=field('图标（emoji 或符号）','icon','text',typeof item?.icon==='string'?item.icon:'');icon.maxLength=16;icon.placeholder='例如 📖';const choices=el('div',undefined,'habit-icon-choices');for(const symbol of ['📖','💧','🏃','🧘','🌱','✍️','💪','🎯']){const pick=action(symbol,()=>{icon.value=symbol});pick.setAttribute('aria-label','选择图标 '+symbol);choices.append(pick)}for(const [value,label]of Object.entries(morpekoModes)){const pick=action('',()=>{icon.value=value});pick.append(morpekoIcon(value));pick.title=label;pick.setAttribute('aria-label',label);choices.append(pick)}form.append(choices)}
 if(kind!=='habit'){date=field('Date','date','date',item?item.date:(defaults.date??(kind==='task'&&agendaView==='list'?'':selected)));date.required=kind!=='task'}if(kind==='task'){time=field('Time','time','time',item?.time||defaults.time);const label=el('fieldset',undefined,'task-priority-picker');
 label.append(el('legend','Priority'));
 priority=el('input');priority.type='hidden';priority.value=item?.priority||'normal';label.append(priority);
 const choices=el('div',undefined,'task-priority-choices');
 for(const [value,text]of [['normal','Normal'],['important','Important']]){
  const option=el('label'),radio=el('input'),caption=el('span',text);
  radio.type='radio';radio.name='priority';radio.value=value;radio.checked=priority.value===value;
  radio.addEventListener('change',()=>{if(radio.checked)priority.value=value});
  option.append(radio,caption);choices.append(option);
 }
 label.append(choices);form.append(label)}
 if(kind==='event'){const label=el('label','分类');category=el('select');category.name='category';for(const [value,text]of [['uncategorized','倒计时'],['anniversary','纪念日'],['birthday','生日'],['holiday','节日']]){const option=el('option',text);option.value=value;category.append(option)}category.value=item?.category|| (item?'uncategorized':countdownFilter==='all'?'anniversary':countdownFilter);label.append(category);form.append(label);const pinLabel=el('label','置顶日期');pinned=el('input');pinned.type='checkbox';pinned.name='pinned';pinned.checked=!!item?.pinned;pinLabel.prepend(pinned);form.append(pinLabel)}
 if(kind==='task'){
  const label=el('label','Repeat');repeat=el('select');repeat.name='repeat';repeat.setAttribute('aria-label','Repeat');
  for(const [value,text]of [['none','Does not repeat'],['daily','Daily'],['weekdays','Weekdays'],['weekly','Weekly'],['custom','Selected weekdays'],['interval','Custom']]){const option=el('option',text);option.value=value;repeat.append(option)}
  repeat.value=item?.repeat||'none';label.append(repeat);
  const schedule=el('div',undefined,'task-schedule-fields');
  schedule.append(date.parentElement,time.parentElement);form.append(schedule);
  const days=el('fieldset',undefined,'life-repeat-days'),legend=el('legend','Repeat on');days.append(legend);
  for(const [value,text]of [[1,'Mon'],[2,'Tue'],[3,'Wed'],[4,'Thu'],[5,'Fri'],[6,'Sat'],[0,'Sun']]){const dayLabel=el('label',text),input=el('input');input.type='checkbox';input.value=String(value);input.name='weekdays';input.checked=(item?.weekdays||[]).includes(value);dayLabel.prepend(input);days.append(dayLabel);weekdayInputs.push(input)}
  interval=field('Every (days)','intervalDays','number',String(item?.intervalDays||1));interval.min='1';interval.max='36500';interval.step='1';
  const updateRepeat=()=>{days.hidden=repeat.value!=='custom';interval.parentElement.hidden=repeat.value!=='interval';interval.disabled=repeat.value!=='interval';interval.required=repeat.value==='interval';date.required=repeat.value!=='none';date.parentElement.firstChild.textContent=repeat.value==='none'?'Date':'Start date'};repeat.addEventListener('change',updateRepeat);form.append(days);const options=el('div',undefined,'life-task-options task-configuration-fields');options.append(label,priority.parentElement);form.insertBefore(options,days);updateRepeat();
 }
 if(kind==='task'){
  const deadline=el('div',undefined,'task-deadline-editor');
  dueDate=field('Due date','dueDate','date',item?.dueDate);
  dueTime=field('Due time','dueTime','time',item?.dueTime);
  const fields=el('div',undefined,'task-deadline-fields');
  fields.append(dueDate.parentElement,dueTime.parentElement);
  const clearDeadline=action('Clear deadline',()=>{dueDate.value='';updateDue()});
  const updateDue=()=>{dueTime.disabled=!dueDate.value;clearDeadline.hidden=!dueDate.value;if(!dueDate.value)dueTime.value=''};
  dueDate.addEventListener('input',updateDue);updateDue();
  deadline.append(fields,clearDeadline);
  form.append(deadline);
 }
 if(kind==='task'){const section=el('section',undefined,'task-subtask-editor'),summary=el('h3','Subtasks'),rows=el('div',undefined,'task-subtask-fields');section.append(summary,rows);const update=()=>{summary.textContent=subtaskRows.length?'Subtasks · '+subtaskRows.length:'Subtasks'};const addRow=(item={})=>{if(subtaskRows.length>=30)return;const row=el('div',undefined,'task-subtask-field'),input=el('input');input.type='text';input.name='subtaskTitle';input.maxLength=80;input.placeholder='Subtask name';input.setAttribute('aria-label','Subtask name');input.value=item.title||'';const entry={id:item.id||crypto.randomUUID(),input};subtaskRows.push(entry);const remove=action('×',()=>{subtaskRows=subtaskRows.filter(r=>r!==entry);row.remove();update()},'subtask-remove');remove.setAttribute('aria-label','Remove subtask');row.append(input,remove);rows.append(row);update();return input};for(const child of subtasksOf(item||{}))addRow(child);section.append(action('＋ Add subtask',()=>{addRow()?.focus()},'subtask-add'));form.append(section)}
 const feedback=el('p');feedback.setAttribute('role','status');form.append(feedback);const buttons=el('div',undefined,'life-editor-actions'),cancel=action('Cancel',()=>d.close()),save=el('button','Save');save.type='submit';buttons.append(cancel,save);if(kind==='task'&&item)buttons.append(action('Delete',()=>{remove(kind,item);if(!model.tasks.some(record=>record.id===item.id))d.close()}));if(kind==='event'&&item)buttons.prepend(action('Delete',()=>{remove(kind,item);if(!(events()||[]).some(record=>record.id===item.id))d.close()}));form.append(buttons);d.append(title,form);document.body.append(d);d.addEventListener('close',()=>d.remove());form.addEventListener('submit',e=>{e.preventDefault();if(!name.value.trim()){name.setCustomValidity('Enter a name.');name.reportValidity();return}if(date&&((date.value&&!validDate(date.value))||date.required&&!date.value)){feedback.textContent='Choose a valid date.';return}if(kind==='task'&&repeat.value==='interval'&&(!Number.isSafeInteger(Number(interval.value))||Number(interval.value)<1||Number(interval.value)>36500)){feedback.textContent='Enter a whole number of days (1–36500).';return}if(kind==='task'&&repeat.value==='custom'&&!weekdayInputs.some(input=>input.checked)){feedback.textContent='Choose at least one day.';return}if(kind==='task'&&!date.value&&(time.value||repeat.value!=='none')){feedback.textContent='Choose a date for a scheduled time or repeating task.';return}if(kind==='task'&&dueDate.value&&!validDate(dueDate.value)){feedback.textContent='Choose a valid due date.';return}
 if(kind==='task'&&dueTime.value&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(dueTime.value)){feedback.textContent='Choose a valid due time.';return}
 if(kind==='task'&&repeat.value!=='none'&&dueDate.value&&dueDate.value<date.value){feedback.textContent='For a recurring task, choose a due date on or after its start date.';return}
 const record={...item,id:item?.id||crypto.randomUUID(),title:name.value.trim(),...(date?{date:date.value}:{}),...(kind==='task'?{subtasks:subtaskRows.filter(r=>r.input.value.trim()).map(r=>({id:r.id,title:r.input.value.trim().slice(0,80)})),time:time.value,priority:priority.value,repeat:repeat.value,intervalDays:Number(interval.value),weekdays:weekdayInputs.filter(input=>input.checked).map(input=>Number(input.value)),completedDates:{...(item?.completedDates||{}),...(item&&validDate(item.date)&&(!item.repeat||item.repeat==='none')?{[item.date]:!!item.done}:{})},done:item?.repeat&&item.repeat!=='none'?!!item.completedDates?.[date.value]:!!item?.done}:{}),...(kind==='event'?{category:category.value,pinned:pinned.checked}:{}),...(kind==='habit'?{days:item?.days||[],icon:icon.value.trim().slice(0,16)}:{})};if(kind==='task'){
 if(dueDate.value){record.dueDate=dueDate.value;if(dueTime.value)record.dueTime=dueTime.value;else delete record.dueTime}
 else{delete record.dueDate;delete record.dueTime}
 reconcileSubtasks(record,item);completionTime(record,item);
 }let ok;if(kind==='event'){const list=events();ok=list!==null&&saveEvents(item?list.map(r=>r.id===item.id?record:r):[...list,record])}else{const prop=kind==='task'?'tasks':'habits';ok=persist({...model,[prop]:item?model[prop].map(r=>r.id===item.id?record:r):[...model[prop],record]})}if(ok)d.close();else feedback.textContent='Could not save. Your input is retained. Check browser storage.'});name.addEventListener('input',()=>name.setCustomValidity(''));if(kind==='task'){
  const fields=el('div',undefined,'task-editor-fields');
  while(form.firstChild && form.firstChild!==buttons)fields.append(form.firstChild);
  form.prepend(fields);
  const mobile=window.matchMedia?.('(max-width:700px), (pointer:coarse) and (max-height:520px)')?.matches;
  if(mobile){title.tabIndex=-1;title.autofocus=true}
  const viewport=window.visualViewport;
  const fit=()=>{
   d.style.setProperty('--height',(viewport?.height??innerHeight)+'px');
   d.style.setProperty('--top',(viewport?.offsetTop??0)+'px');
  };
  fit();viewport?.addEventListener('resize',fit);viewport?.addEventListener('scroll',fit);
  d.addEventListener('close',()=>{viewport?.removeEventListener('resize',fit);viewport?.removeEventListener('scroll',fit)},{once:true});
  d.showModal();(mobile?title:name).focus({preventScroll:true})
 }else{d.showModal();name.focus()}}
 function occurs(task,date){
  if(!validDate(task.date)||date<task.date)return false;
  const weekday=new Date(date+'T12:00:00Z').getUTCDay();
  switch(task.repeat||'none'){
   case 'interval':return Number.isSafeInteger(task.intervalDays)&&task.intervalDays>0&&Math.round((Date.parse(date+'T12:00:00Z')-Date.parse(task.date+'T12:00:00Z'))/86400000)%task.intervalDays===0;
   case 'daily':return true;
   case 'weekdays':return weekday>=1&&weekday<=5;
   case 'weekly':return weekday===new Date(task.date+'T12:00:00Z').getUTCDay();
   case 'custom':return (task.weekdays||[]).includes(weekday);
   default:return task.date===date;
  }
 }
 const repeating=task=>task.repeat&&task.repeat!=='none';
 const subtasksOf=task=>Array.isArray(task.subtasks)?task.subtasks.filter(child=>child&&typeof child.id==='string'&&typeof child.title==='string'):[];
 const parentDone=(task,date)=>repeating(task)?!!task.completedDates?.[date]:!!task.done;
 function subtaskState(task,date){return task.subtaskChecks?.[date||'undated']||Object.fromEntries(subtasksOf(task).map(child=>[child.id,parentDone(task,date)]))}
 function completionTime(next,previous){
  if(repeating(next)||!next.done)delete next.completedAt;
  else if(previous?.done){
   if(Number.isSafeInteger(previous.completedAt)&&previous.completedAt>0)next.completedAt=previous.completedAt;
   else delete next.completedAt;
  }else next.completedAt=Date.now();
  return next;
 }
 function completeTask(task,date,done){const next=repeating(task)?{...task,completedDates:{...(task.completedDates||{}),[date]:done}}:{...task,done};if(subtasksOf(task).length)next.subtaskChecks={...(task.subtaskChecks||{}),[date||'undated']:Object.fromEntries(subtasksOf(task).map(child=>[child.id,done]))};return completionTime(next,task)}
 function reconcileSubtasks(record,previous){const children=subtasksOf(record);if(!children.length)return;const dates=new Set([record.date,...Object.keys(previous?.completedDates||{}).filter(validDate),...Object.keys(previous?.subtaskChecks||{}).filter(validDate)]);record.subtaskChecks={};for(const date of dates){const old=previous?subtaskState(previous,repeating(previous)?date:previous.date):{},checks=Object.fromEntries(children.map(child=>[child.id,!!old[child.id]]));record.subtaskChecks[date||'undated']=checks;const done=children.every(child=>checks[child.id]);if(repeating(record))record.completedDates[date]=done;else if(date===record.date)record.done=done}}
 const tasksOn=date=>model.tasks.filter(task=>occurs(task,date)).map(task=>({...task,done:subtasksOf(task).length?subtasksOf(task).every(child=>!!subtaskState(task,date)[child.id]):parentDone(task,date)}));
 function rollForwardOverdueTasks(day){if(blocked)return;let moved=0;const tasks=model.tasks.map(task=>{const children=subtasksOf(task),checks=subtaskState(task,task.date),done=children.length?children.every(child=>!!checks[child.id]):!!task.done;if(!validDate(task.date)||repeating(task)||done||task.date>=day)return task;moved++;const previousChecks=task.subtaskChecks?.[task.date],subtaskChecks=previousChecks?{...(task.subtaskChecks||{}),[day]:{...(task.subtaskChecks?.[day]||{}),...previousChecks}}:task.subtaskChecks;return {...task,date:day,...(subtaskChecks?{subtaskChecks}:{})}});if(!moved)return;try{localStorage.setItem(key,JSON.stringify({...model,tasks}));model={...model,tasks};dispatchEvent(new Event('rex-local-changed'))}catch{status('Could not move incomplete tasks to today. Check browser storage.')}}
 const expandedSubtasks=new Set();

 let agendaView='day',expandedMonthDate=null;
 function toggleMonthDate(date){expandedMonthDate=expandedMonthDate===date?null:date;selected=date;render()}
 const weekday=date=>new Date(date+'T12:00:00Z').getUTCDay();
 const weekStart=date=>shift(date,-((weekday(date)+6)%7));
 const filteredTasks=date=>tasksOn(date).filter(task=>filter==='all'||(filter==='done')===!!task.done).sort((a,b)=>(Number(a.done)-Number(b.done))||((a.time||'99:99').localeCompare(b.time||'99:99')));
 function moveMonth(date,step){const [year,month,day]=date.split('-').map(Number),first=new Date(Date.UTC(year,month-1+step,1)),last=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();first.setUTCDate(Math.min(day,last));return first.toISOString().slice(0,10)}
 function dateCaption(date,options){return new Intl.DateTimeFormat('en',{timeZone:'UTC',...options}).format(new Date(date+'T12:00:00Z'))}
 function taskDeadline(task,date,now=Date.now()){
  if(!validDate(task.dueDate))return null;
  const offset=repeating(task)?Math.round((Date.parse(date+'T12:00:00Z')-Date.parse(task.date+'T12:00:00Z'))/86400000):0;
  const due=shift(task.dueDate,offset),day=today();
  const clock=Object.fromEntries(sydneyClock.formatToParts(new Date(now)).map(part=>[part.type,part.value]));
  const time=/^([01]\d|2[0-3]):[0-5]\d$/.test(task.dueTime||'')?task.dueTime:'';
  const days=Math.round((Date.parse(day+'T12:00:00Z')-Date.parse(due+'T12:00:00Z'))/86400000);
  const overdue=days>0||(days===0&&time&&clock.hour+':'+clock.minute>=time);
  const suffix=time?' · '+time:'';
  const text=overdue?(days>0?'Overdue '+days+(days===1?' day':' days'):'Overdue')+suffix:days===0?'Due today'+suffix:'Due '+dateCaption(due,{day:'numeric',month:'short',...(due.slice(0,4)!==day.slice(0,4)?{year:'numeric'}:{})})+suffix;
  return {text,state:task.done?'completed':overdue?'overdue':days===0?'today':'upcoming'};
 }
 let openTask=null;
 const actionWidth=112;
 function setTaskOpen(row){
  if(openTask&&openTask!==row){openTask.classList.remove('actions-open');openTask.style.removeProperty('--task-reveal')}
  openTask=row;
  if(row){row.classList.add('actions-open');row.style.setProperty('--task-reveal',actionWidth+'px')}
 }
 function bindTaskSwipe(row){
  const actions=row.querySelector('.life-row-actions'),[edit,del]=actions.children;
  actions.classList.add('task-swipe-actions');
  edit.append(el('span','Edit'));
  del.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 10v8m4-8v8"/></svg><span>Delete</span>';
  let gesture=null,suppressClick=false;
  actions.addEventListener('focusin',()=>setTaskOpen(row));
  row.addEventListener('focusout',event=>{if(openTask===row&&!row.contains(event.relatedTarget))setTaskOpen(null)});
  row.addEventListener('contextmenu',event=>{event.preventDefault();setTaskOpen(row)});
  row.addEventListener('pointerdown',event=>{
   if(event.isPrimary===false||event.button!==0)return;
   suppressClick=false;
   if(actions.contains(event.target))return;
   gesture={id:event.pointerId,x:event.clientX,y:event.clientY,open:openTask===row,drag:false,amount:0};
  });
  row.addEventListener('pointermove',event=>{
   if(!gesture||event.pointerId!==gesture.id)return;
   const dx=Math.abs(event.clientX-gesture.x),dy=Math.abs(event.clientY-gesture.y);
   if(!gesture.drag){
    if(Math.max(dx,dy)<8)return;
    if(dy>=dx){gesture=null;return}
    gesture.drag=true;row.classList.add('is-swiping');row.setPointerCapture?.(event.pointerId);
    if(openTask!==row)setTaskOpen(null);
   }
   gesture.amount=Math.min(actionWidth,dx);
   row.style.setProperty('--task-reveal',(gesture.open?actionWidth-gesture.amount:gesture.amount)+'px');
  });
  function finish(event,cancelled){
   if(!gesture||event.pointerId!==gesture.id)return;
   const {drag,open,amount}=gesture;gesture=null;
   if(!drag)return;
   suppressClick=true;row.classList.remove('is-swiping');
   row.style.removeProperty('--task-reveal');
   setTaskOpen((cancelled||amount<actionWidth/3?open:!open)?row:null);
  }
  row.addEventListener('pointerup',event=>finish(event,false));
  row.addEventListener('pointercancel',event=>finish(event,true));
  row.addEventListener('lostpointercapture',event=>{if(event.target===row)finish(event,true)});
  row.addEventListener('click',event=>{
   if(suppressClick&&event.detail!==0){suppressClick=false;event.preventDefault();event.stopImmediatePropagation()}
   else if(openTask===row&&!actions.contains(event.target)&&event.detail!==0){setTaskOpen(null);event.preventDefault();event.stopImmediatePropagation()}
  },true);
 }
 function taskRow(task,date,index=0){
  const row=el('div',undefined,'life-task'+(task.done?' is-done':'')),check=el('input');row.dataset.date=date;row.dataset.taskId=task.id;check.type='checkbox';check.checked=!!task.done;check.setAttribute('aria-label','Complete '+task.title);row.setAttribute('role','group');row.setAttribute('aria-label',task.title+' · '+date);
  check.addEventListener('change',()=>{if(!persist({...model,tasks:model.tasks.map(r=>r.id===task.id?completeTask(r,date,check.checked):r)},check.checked?'Completed':'Reopened'))check.checked=!!task.done});
  const copy=el('div');copy.append(el('strong',task.title),el('small',((agendaView==='day'||agendaView==='month')?'Task':task.time||'Anytime')+(repeating(task)?' · '+(task.repeat==='interval'?'Every '+task.intervalDays+' days':{daily:'Daily',weekdays:'Weekdays',weekly:'Weekly',custom:'Selected weekdays'}[task.repeat]||''):'')));if(task.priority==='important'){row.classList.add('is-important');const badge=el('span','! Important','task-priority-badge');copy.querySelector('small').append(badge)}const children=subtasksOf(task);if(children.length){if(!repeating(task)&&task.priority!=='important')copy.querySelector('small').hidden=true;const state=subtaskState(task,date),details=el('details',undefined,'task-subtasks'),summary=el('summary','Subtasks '+children.filter(child=>state[child.id]).length+'/'+children.length),token=task.id+'|'+date;details.open=expandedSubtasks.has(token);details.append(summary);details.addEventListener('toggle',()=>{if(details.isConnected){if(details.open)expandedSubtasks.add(token);else expandedSubtasks.delete(token)}});for(const child of children){const label=el('label',undefined,'task-subtask'+(state[child.id]?' is-done':'')),input=el('input');input.type='checkbox';input.checked=!!state[child.id];input.setAttribute('aria-label','Complete subtask '+child.title);input.addEventListener('change',()=>{expandedSubtasks.add(token);const ok=persist({...model,tasks:model.tasks.map(current=>{if(current.id!==task.id)return current;const checks={...subtaskState(current,date),[child.id]:input.checked},done=subtasksOf(current).every(item=>checks[item.id]);return completionTime({...(repeating(current)?{...current,completedDates:{...(current.completedDates||{}),[date]:done}}:{...current,done}),subtaskChecks:{...(current.subtaskChecks||{}),[date||'undated']:checks}},current)})},input.checked?'Completed':'Reopened');if(!ok)input.checked=!!state[child.id]});label.append(input,el('span',child.title));details.append(label)}copy.append(details)}const due=taskDeadline(task,date);
 if(due){const hint=el('span',due.text,'task-due');hint.dataset.state=due.state;copy.append(hint)}
 if(agendaView==='list'&&task.done){
  const completed=el('span','Completed','task-completed-at');
  if(Number.isSafeInteger(task.completedAt)&&task.completedAt>0&&task.completedAt<=8640000000000000){
   const instant=new Date(task.completedAt);
   const completedDay=new Intl.DateTimeFormat('en-CA',{timeZone:'Australia/Sydney',year:'numeric',month:'2-digit',day:'2-digit'}).format(instant);
   const time=new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Sydney',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(instant);
   const dateText=completedDay===today()?'Today':new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Sydney',day:'numeric',month:'short',year:'numeric'}).format(instant);
   completed.textContent='Completed · '+dateText+' '+time;
   completed.title=new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Sydney',dateStyle:'full',timeStyle:'short'}).format(instant);
  }
  copy.append(completed);
 }
 row.append(check,copy);controls(row,'task',task);
  row.style.setProperty("--ring-color",["#efb9bd","#aacfeb","#b4d4a3","#cbb8ea","#e9c291","#aabce5","#dfd794","#e0b8c7"][index%8]);
  const title=copy.querySelector('strong'),open=action('',()=>editor('task',task),'agenda-day-title');
  open.append(title);copy.prepend(open);if(!repeating(task)&&task.priority!=='important')copy.querySelector('small').hidden=true;
  const meta=el('div',undefined,'agenda-task-meta'),time=el(date||task.time?'time':'span',task.time||(date?'All day':'Anytime'),'agenda-day-time');
  if(!date&&task.time)time.dateTime=task.time;else if(date)time.dateTime=date+(/^\d{2}:\d{2}$/.test(task.time||'')?'T'+task.time:'');
  meta.append(time);row.append(meta);
  bindTaskSwipe(row);
  return row;
 }
 let lunarFormatter=null;try{const candidate=new Intl.DateTimeFormat('zh-CN-u-ca-chinese',{month:'long',day:'numeric',timeZone:'Asia/Shanghai'});if(candidate.resolvedOptions().calendar==='chinese')lunarFormatter=candidate}catch{}
 function lunarLabel(date){
  if(window.RexCalendarLabels)return window.RexCalendarLabels.get(date).lunar;
  if(!lunarFormatter)return '';try{const parts=lunarFormatter.formatToParts(new Date(date+'T12:00:00Z')),n=Number(parts.find(p=>p.type==='day')?.value),digits=['','一','二','三','四','五','六','七','八','九'];if(n===1)return parts.find(p=>p.type==='month')?.value||'';if(n===10)return '初十';if(n===20)return '二十';if(n===30)return '三十';return n>0&&n<30?(n<10?'初':n<20?'十':'廿')+digits[n%10]:''}catch{return ''}
 }
 function pteCalendarDates(){try{const rows=JSON.parse(localStorage.getItem('rex-countdown-targets-v1')||'[]');return Array.isArray(rows)?rows.filter(row=>row&&validDate(row.date)).map(row=>({...row,title:'PTE',calendarKind:'pte'})):[]}catch{return []}}
 function openPteCountdown(){nav.querySelector('[data-side-view="home"]')?.click();document.querySelector('.countdown-metric')?.click()}
 function pteCalendarCard(record){const card=action('',openPteCountdown,'agenda-inline-milestone agenda-pte-card');card.setAttribute('aria-label','Open PTE Countdown · '+record.date);card.append(el('strong','PTE Exam'),el('small','PTE Countdown'));return card}
 function renderMonth(month,day){
  const planner=$('.month-planner'),plan=el('div',undefined,'month-plans');
  const dates=new Set(),heading=el('header',undefined,'month-plan-heading'),count=el('small');
  heading.append(el('h3','Month planner'),count);planner.replaceChildren(heading,plan);
  const summary=(date,title,kind)=>{
   dates.add(date);
   const row=action('',()=>{selected=date;expandedMonthDate=date;render();$('.agenda-inline-details')?.scrollIntoView?.({block:'nearest'})},'month-plan-row');
   row.dataset.kind=kind;
   const stamp=el('time',String(Number(date.slice(8)))),copy=el('span',undefined,'month-plan-copy');
   stamp.dateTime=date;copy.append(el('strong',title));row.append(stamp,copy);plan.append(row);
  };
  for(const name of ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'])month.append(el('span',name,'agenda-weekday'));
  const first=selected.slice(0,7)+'-01',gridStart=weekStart(first),last=new Date(Date.UTC(Number(selected.slice(0,4)),Number(selected.slice(5,7)),0)).getUTCDate(),cells=Math.ceil((((weekday(first)+6)%7)+last)/7)*7,milestones=[...(events()||[]).filter(r=>validDate(r.date)),...pteCalendarDates()];
  for(let i=0;i<cells;i++){
   const date=shift(gridStart,i),tasks=filteredTasks(date),entries=[...(filter==='done'?[]:milestones.filter(r=>r.date===date).map(record=>({kind:record.calendarKind==='pte'?'pte':'event',record}))),...tasks.map(record=>({kind:'task',record}))],cell=el('div',undefined,'agenda-month-cell'),button=action('',()=>toggleMonthDate(date),'agenda-month-day');
   const info=window.RexCalendarLabels?.get(date),labelsForDay=filter==='done'?[]:(info?.holidays||[]);
   if(date.slice(0,7)===selected.slice(0,7)){
    for(const {kind,record} of entries){
     const rent=/房租|租金|\brent\b/i.test(record.title);
     if(kind==='task'&&record.priority!=='important'&&!rent)continue;
     summary(date,kind==='pte'?'PTE 考试':record.title,rent?'rent':kind);
    }
    for(const title of labelsForDay)summary(date,title,'holiday');
   }
   cell.dataset.date=date;cell.setAttribute('role','group');cell.setAttribute('aria-label',date);cell.setAttribute('data-selected',String(date===expandedMonthDate));
   const number=el('span',String(Number(date.slice(8))),'agenda-date-number');if(date===day){number.classList.add('is-today');button.setAttribute('aria-current','date')}const annotation=el('span',labelsForDay.join(' · ')||info?.lunar||lunarLabel(date),'agenda-lunar');if(labelsForDay.length)annotation.classList.add('is-festival');if(labelsForDay.length){annotation.title=labelsForDay.join(' · ');button.setAttribute('aria-description',annotation.title)}button.append(number,annotation);button.setAttribute('aria-label',date);button.setAttribute('aria-pressed',String(date===expandedMonthDate));button.setAttribute('aria-expanded',String(date===expandedMonthDate));button.title=date+(entries.length?' · '+entries.length+' items':'');
   if(date.slice(0,7)!==selected.slice(0,7)){cell.classList.add('is-outside');button.classList.add('is-outside')}if(i%7===6)cell.classList.add('is-last-column');cell.append(button);
   const labels=el('div',undefined,'agenda-month-entries');
   for(const entry of entries.slice(0,2)){const item=entry.record,chip=action(item.title,()=>{selected=date;expandedMonthDate=date;render()},'agenda-month-chip'+(entry.kind==='pte'?' is-pte':entry.kind==='event'?' is-milestone':item.done?' is-done':''));if(entry.kind==='task'&&repeating(item)&&item.priority!=='important'&&!/房租|租金|\brent\b/i.test(item.title))chip.classList.add('routine-task');chip.dataset.kind=entry.kind;chip.dataset.recordId=item.id;chip.title=item.title;chip.setAttribute('aria-label','Show '+item.title+' · '+date);labels.append(chip)}
   if(entries.length>2){const more=action('+'+(entries.length-2)+' more',()=>{selected=date;expandedMonthDate=date;render()},'agenda-month-more');more.setAttribute('aria-label','Show all '+entries.length+' items on '+date);labels.append(more)}cell.append(labels);cell.addEventListener('click',event=>{if(!event.target.closest('button'))toggleMonthDate(date)});month.append(cell);
   if(i%7===6&&expandedMonthDate===selected&&selected>=shift(date,-6)&&selected<=date){const details=el('section',undefined,'agenda-inline-details');details.setAttribute('aria-label','Plans on '+selected);details.dataset.date=selected;
    const cards=el('div',undefined,'agenda-time-cards');
    filteredTasks(selected).forEach((task,index)=>cards.append(taskRow(task,selected,index)));
    if(cards.childElementCount)details.append(cards);
    if(filter!=='done')for(const milestone of milestones.filter(record=>record.date===selected)){if(milestone.calendarKind==='pte')details.append(pteCalendarCard(milestone));else{const card=action('',()=>editor('event',milestone),'agenda-inline-milestone');card.append(el('strong',milestone.title),el('small','Countdown'));details.append(card)}}
    if(filter!=='done'){
     for(const name of window.RexCalendarLabels?.get(selected)?.holidays||[])details.append(el('p',name,'agenda-holiday-detail'));
    }
    const add=action('＋ Add task',()=>editor('task'),'agenda-inline-add');add.setAttribute('aria-label','Add task on '+selected);details.append(add);month.append(details)}
  }
  const details=month.querySelector('.agenda-inline-details');if(details)planner.before(details);
  count.textContent=dates.size+(dates.size===1?' date':' dates');
  if(!plan.children.length)plan.append(el('p','No important dates this month.','life-empty'));
 }
 let weekAnchor=null,weekSelection=null,weekMeasured=false;
 function renderWeek(day){
  const strip=$('.agenda-week'),heading=$('.agenda-day-heading');
  strip.hidden=heading.hidden=agendaView!=='day';
  if(agendaView!=='day')return;
  const reset=weekSelection!==selected||!weekAnchor||!weekMeasured;
  const width=strip.clientWidth,offset=reset?width*2:strip.scrollLeft;
  if(reset)weekAnchor=weekStart(selected);
  weekSelection=selected;
  const start=shift(weekAnchor,-14);
  strip.replaceChildren();
  for(let index=0;index<35;index++){
   const date=shift(start,index),button=action('',()=>{weekSelection=date;selected=date;expandedMonthDate=null;render()},'agenda-week-day');
   button.dataset.date=date;button.tabIndex=(date===selected||(index===14&&(selected<start||selected>shift(start,34))))?0:-1;
   button.setAttribute('aria-label',dateCaption(date,{weekday:'long',day:'numeric',month:'long',year:'numeric'}));
   button.setAttribute('aria-pressed',String(date===selected));if(date===day)button.setAttribute('aria-current','date');
   const count=tasksOn(date).length;button.setAttribute('aria-description',count+' '+(count===1?'task':'tasks'));
   button.append(el('span',['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][index%7],'agenda-week-name'),el('span',String(Number(date.slice(8))),'agenda-week-number'));
   button.addEventListener('keydown',event=>{
    let target;if(event.key==='ArrowRight')target=shift(date,1);else if(event.key==='ArrowLeft')target=shift(date,-1);else if(event.key==='Home')target=weekStart(date);else if(event.key==='End')target=shift(weekStart(date),6);else return;
    event.preventDefault();selected=target;expandedMonthDate=null;render();strip.querySelector('[data-date="'+target+'"]')?.focus();
   });strip.append(button);
  }
  strip.scrollLeft=offset;weekMeasured=width>0;
  const count=filteredTasks(selected).length;$('.agenda-day-count').textContent=count+' '+(count===1?'task':'tasks');
 }
 let expandedDayKey=null;
 function daySortOrder(items, key){
  let saved=[];
  try{const value=JSON.parse(localStorage.getItem(key));if(Array.isArray(value))saved=value}catch{}
  const ranks=new Map(saved.map((id,index)=>[id,index]));
  const ordered=items.slice().sort((a,b)=>(ranks.get(a.id)??Infinity)-(ranks.get(b.id)??Infinity));
  return {ordered,save(ids){
   const visible=new Set(ids);
   const all=[...new Set([...saved,...ordered.map(task=>task.id)])];
   let next=0;
   const result=all.map(id=>visible.has(id)?ids[next++]:id);
   localStorage.setItem(key,JSON.stringify(result));saved=result;
  }};
 }
 function isPendingListTask(task){
  if(task.date!=='')return false;
  const children=subtasksOf(task);
  return children.length?!children.every(child=>subtaskState(task,'')[child.id]):!task.done;
 }
 function pendingOrder(tasks){
  const pending=tasks.filter(isPendingListTask).reverse();
  let ids=[];
  try{const value=JSON.parse(localStorage.getItem('rex-list-task-order'));if(Array.isArray(value))ids=value}catch{}
  const ranks=new Map(ids.map((id,i)=>[id,i]));
  // Tasks added on another device also appear ahead of the saved local order.
  const ordered=pending.sort((a,b)=>(ranks.get(a.id)??-1)-(ranks.get(b.id)??-1));
  return {ordered,save(ids){localStorage.setItem('rex-list-task-order',JSON.stringify(ids))}};
 }
 function updatePendingOrder(previous,next){
  if(previous===next)return;
  const before=new Set(previous.filter(isPendingListTask).map(task=>task.id));
  const order=pendingOrder(next),promoted=order.ordered.filter(task=>!before.has(task.id));
  if(!promoted.length&&before.size===order.ordered.length)return;
  try{order.save([...promoted,...order.ordered.filter(task=>before.has(task.id))].map(task=>task.id))}catch{}
 }
 function addSortHandles(cards,order,selector='.life-task'){
  const sortableRows=()=>Array.from(cards.querySelectorAll(selector));
  let active=null;
  const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function arrange(rows,from,to){
   if(from===to)return;
   const next=rows.slice(),[moved]=next.splice(from,1);next.splice(to,0,moved);
   try{order.save(next.map(row=>row.dataset.taskId))}
   catch{status('Could not save task order');return}
   if(to<from)next[to+1].before(moved);else next[to-1].after(moved);
  }
  function finish(commit){
   if(!active)return;
   const {timer,rows,from,to,handle,id,lifted}=active;active=null;clearTimeout(timer);
   cards.removeAttribute('data-sort-active');
   if(handle.hasPointerCapture?.(id))handle.releasePointerCapture(id);
   if(!lifted)return;
   for(const row of rows){row.style.removeProperty('transform');row.style.removeProperty('transition');row.style.removeProperty('z-index')}
   if(commit&&cards.isConnected)arrange(rows,from,to);
  }
  function track(){
   const {rows,rects,from,y,lastY}=active,origin=rects[from];
   const delta=Math.max(rects[0].top-origin.top,Math.min(rects.at(-1).bottom-origin.bottom,lastY-y));
   const edge=(delta<0?origin.top:origin.bottom)+delta;
   let to=from;
   for(let i=0;i<rows.length;i++){
    const mid=rects[i].top+rects[i].height/2;
    if(i<from&&delta<0&&edge<mid){to=i;break}
    if(i>from&&delta>0&&edge>mid)to=i;
   }
   active.to=to;
   rows.forEach((row,i)=>{
    const shift=i===from?delta:i>=to&&i<from?origin.height:i<=to&&i>from?-origin.height:0;
    row.style.transform='translateY('+shift+'px)';
   });
  }
  for(const row of sortableRows()){
   const handle=el('button');handle.type='button';handle.className='agenda-sort-handle';
   handle.setAttribute('aria-label','Reorder '+row.getAttribute('aria-label'));handle.setAttribute('aria-keyshortcuts','ArrowUp ArrowDown');handle.title='Drag to reorder · ↑ / ↓';
   handle.innerHTML='<svg width="16" height="14" viewBox="0 0 16 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3 4h10M3 7h10M3 10h10"/></svg>';
   handle.style.cssText='display:inline-grid;place-items:center;min-width:30px;height:26px;padding:0;border:0;background:transparent;color:inherit;opacity:.65;box-shadow:none;touch-action:none;user-select:none;-webkit-touch-callout:none;cursor:grab';
   row.querySelector('.agenda-task-meta').append(handle);
   handle.addEventListener('touchstart',e=>{if(e.touches.length===1&&e.cancelable)e.preventDefault()},{passive:false});
   handle.addEventListener('selectstart',e=>e.preventDefault());
   handle.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation()});
   handle.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()});
   handle.addEventListener('pointerdown',e=>{
    if(e.button!==0||e.isPrimary===false||active)return;
    e.preventDefault();e.stopPropagation();setTaskOpen(null);
    cards.setAttribute('data-sort-active','');
    const selection=window.getSelection?.();
    if(selection?.rangeCount&&!selection.isCollapsed&&selection.getRangeAt(0).intersectsNode(cards))selection.removeAllRanges();
    const rows=sortableRows(),from=rows.indexOf(row);
    active={handle,rows,from,to:from,id:e.pointerId,y:e.clientY,lastY:e.clientY,lifted:false};
    handle.setPointerCapture?.(e.pointerId);
    active.timer=setTimeout(()=>{
     if(!cards.isConnected){finish(false);return}
     active.rects=rows.map(r=>r.getBoundingClientRect());active.lifted=true;
     rows.forEach(r=>{r.style.transition=r===row||reduced()?'none':'transform 100ms ease'});
     row.style.zIndex='2';track();
    },100);
   });
   handle.addEventListener('pointermove',e=>{
    if(active?.handle!==handle||active.id!==e.pointerId)return;
    e.stopPropagation();active.lastY=e.clientY;if(active.lifted)track();
   });
   for(const type of ['pointerup','pointercancel','lostpointercapture'])handle.addEventListener(type,e=>{
    if(active?.handle!==handle||active.id!==e.pointerId)return;
    e.stopPropagation();finish(type==='pointerup');
   });
   handle.addEventListener('keydown',e=>{
    if(!['ArrowUp','ArrowDown'].includes(e.key)||active)return;
    e.preventDefault();e.stopPropagation();
    const rows=sortableRows(),from=rows.indexOf(row);
    arrange(rows,from,Math.max(0,Math.min(rows.length-1,from+(e.key==='ArrowUp'?-1:1))));handle.focus();
   });
  }
 }

 function renderDay(list,day){
  const tasks=filteredTasks(selected),allDay=tasks.filter(task=>!/^\d{2}:\d{2}$/.test(task.time||'')),timed=tasks.filter(task=>/^\d{2}:\d{2}$/.test(task.time||'')).sort((a,b)=>a.time.localeCompare(b.time));
  const listKey=selected+"|"+filter;
  if(expandedDayKey!==listKey)expandedDayKey=null;
  const limit=8;let position=0;
  const group=(label,items)=>{const slot=el('div',undefined,'agenda-time-slot');slot.append(el('span',label,'agenda-time-label'));const cards=el('div',undefined,'agenda-time-cards');const order=daySortOrder(items,'rex-day-order:'+selected+':'+label);for(const task of order.ordered){const index=position++;if(index>=limit&&!expandedDayKey)continue;const row=taskRow(task,selected,index);cards.append(row)}if(!cards.childElementCount)return;if(cards.childElementCount>1)addSortHandles(cards,order);slot.append(cards);list.append(slot)};
  if(filter!=='done')for(const record of pteCalendarDates().filter(row=>row.date===selected))list.append(pteCalendarCard(record));if(allDay.length)group('All day',allDay);
  const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Australia/Sydney',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());let nowShown=false;
  const now=()=>{const line=el('div',undefined,'agenda-now');line.setAttribute('aria-label','Current time '+clock);line.append(el('time',clock),el('span'));list.append(line);nowShown=true};
  const times=[...new Set(timed.map(task=>task.time))];for(const time of times){if(selected===day&&!nowShown&&clock<=time)now();group(time,timed.filter(task=>task.time===time))}if(selected===day&&!nowShown)now();
  if(position>limit){const more=action(expandedDayKey?'Show fewer tasks':'Show '+(position-limit)+' more tasks',()=>{expandedDayKey=expandedDayKey?null:listKey;render();$('.agenda-more-tasks')?.focus()},'agenda-more-tasks');more.setAttribute('aria-expanded',String(!!expandedDayKey));list.append(more)}
  if(!tasks.length&&!list.querySelector('.agenda-pte-card')){const empty=el('div',undefined,'agenda-empty');empty.append(el('span',filter==='done'?'No completed tasks':filter==='open'?'Nothing to do':'No plans yet'));list.append(empty)}
 }
 function renderAgenda(day){
  const agenda=$('.life-agenda');agenda.dataset.view=agendaView;$('#agenda-content').setAttribute('aria-labelledby','agenda-tab-'+agendaView);
  panel.querySelectorAll('[data-agenda-view]').forEach(button=>{const active=button.dataset.agendaView===agendaView;button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;if(button.dataset.agendaView==='list')button.innerHTML='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="m8 11 1 1 2-2M13 11h3m-8 5 1 1 2-2M13 16h3"/></svg>'});
  const hero=$('.agenda-hero'),isMonth=agendaView==='month';hero.hidden=agendaView!=='day';$('.month-sky').hidden=!isMonth;if(isMonth)$('.month-sky-title').textContent=dateCaption(selected,{month:'long'});
  hero.querySelector('b').textContent=selected.slice(isMonth?5:8,isMonth?7:10);
  hero.querySelector('small').textContent=isMonth?selected.slice(0,4):dateCaption(selected,{month:'long',year:'numeric'});
  hero.querySelector('h2').textContent=dateCaption(selected,isMonth?{month:'long'}:{weekday:'long'});
  $('.month-planner').hidden=!isMonth;
  $('.agenda-date-input').value=selected;updateCompactHeader();renderWeek(day);
  $('.agenda-caption').textContent=agendaView==='month'?dateCaption(selected,{month:'long',year:'numeric'}):selected.slice(5,7)+' / '+selected.slice(8)+' '+dateCaption(selected,{weekday:'short'});
  const month=$('.agenda-month');$('#agenda-content > .agenda-inline-details')?.remove();month.hidden=agendaView!=='month';month.replaceChildren();
  if(agendaView==='month')renderMonth(month,day);
  const list=$('.life-tasks');list.replaceChildren();if(agendaView==='day')renderDay(list,day);
  if(agendaView==='list'){
   const order=pendingOrder(model.tasks);
   const timestamp=task=>Number.isSafeInteger(task.completedAt)&&task.completedAt>0?task.completedAt:0;
   const completed=model.tasks.filter(task=>task.date===''&&!isPendingListTask(task)).sort((a,b)=>timestamp(b)-timestamp(a));
   const pending=filter==='done'?[]:order.ordered.map(task=>({...task,done:false}));
   const tasks=pending.concat(filter==='open'?[]:completed.map(task=>({...task,done:true})));
   if(!tasks.length)list.append(el('p',filter==='done'?'No completed tasks':'No undated tasks. Add a task with the ＋ button.','life-empty'));
   if(tasks.length){const cards=el('div',undefined,'agenda-time-cards');tasks.forEach((task,index)=>cards.append(taskRow(task,'',index)));if(pending.length>1)addSortHandles(cards,order,'.life-task:not(.is-done)');list.append(cards)}
  }
 }
 function updateCompactHeader(){
  const tabs=$('.agenda-tabs'), toolbar=$('.agenda-toolbar'), menu=$('.agenda-menu');
  const summary=menu.querySelector('summary'), listTab=$('#agenda-tab-list');
  let top=$('.agenda-compact-header');
  if(agendaView!=='day'){
   if(top){top.replaceWith(tabs,toolbar);listTab.innerHTML=listTab.dataset.beforeCompact;delete listTab.dataset.beforeCompact;menu.open=false;summary.textContent='•••';summary.setAttribute('aria-label','Agenda options');listTab.setAttribute('aria-label','清单');menu.querySelectorAll('[data-day-command]').forEach(node=>node.remove())}
   return;
  }
  if(!top){
   top=el('div',undefined,'agenda-compact-header');tabs.before(top);top.append(tabs,toolbar);
   listTab.dataset.beforeCompact=listTab.innerHTML;listTab.innerHTML='<svg aria-hidden="true" width="15" height="18" viewBox="0 0 18 22" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 4H3v16h12V4h-3"/><rect x="6" y="2" width="6" height="4" rx="1"/><path d="m5 11 1 1 2-3m2 2h2m-7 5 1 1 2-3m2 2h2"/></svg>';listTab.setAttribute('aria-label','Undated');
   const filters=menu.querySelector('.life-filters');
   const todayButton=action('Today',()=>{menu.open=false;$('.agenda-today').click()});
   todayButton.dataset.dayCommand='today';
   const picker=document.createElement('input');picker.type='date';picker.dataset.dayCommand='date';picker.setAttribute('aria-label','Select agenda date');picker.style.cssText='font:16px system-ui;max-width:100%;min-width:0';
   picker.onchange=()=>{if(validDate(picker.value)){const original=$('.agenda-date-input');original.value=picker.value;menu.open=false;original.dispatchEvent(new Event('change',{bubbles:true}))}};
   filters.prepend(todayButton,picker);
  }
  summary.textContent=dateCaption(selected,{month:'short',year:'numeric'});summary.setAttribute('aria-label',summary.textContent+' · Today, select date or filter');
  menu.querySelector('[data-day-command=date]').value=selected;
 }
 function initialiseAgenda(){
  const strip=$('.agenda-week');
  let drag=null,suppressClick=false,settleTimer;
  function extendWeek(){
   if(drag||agendaView!=='day'||!strip.clientWidth)return;
   const width=strip.clientWidth,pos=strip.scrollLeft;
   const weeks=pos<width?Math.floor(pos/width)-2:pos>width*3?Math.floor(pos/width)-2:0;
   if(!weeks)return;
   weekAnchor=shift(weekAnchor,weeks*7);
   renderWeek(today());strip.scrollLeft=pos-weeks*width;
  }
  strip.addEventListener('scroll',()=>{clearTimeout(settleTimer);settleTimer=setTimeout(extendWeek,180)},{passive:true});
  strip.addEventListener('pointerdown',e=>{
   suppressClick=false;
   if(e.pointerType!=='mouse'||e.button!==0)return;
   drag={x:e.clientX,offset:strip.scrollLeft,active:false};
  });
  strip.addEventListener('pointermove',e=>{
   if(!drag)return;
   const delta=drag.x-e.clientX;
   if(!drag.active){if(Math.abs(delta)<4)return;strip.setPointerCapture(e.pointerId);drag.active=true;suppressClick=true}
   strip.scrollLeft=drag.offset+delta;
  });
  for(const event of ['pointercancel','pointerup','lostpointercapture'])strip.addEventListener(event,()=>{drag=null});
  strip.addEventListener('pointerleave',()=>{if(!drag?.active)drag=null});
  strip.addEventListener('click',e=>{if(suppressClick&&e.detail){e.preventDefault();e.stopPropagation();suppressClick=false}},true);
  const tabs=[...panel.querySelectorAll('[data-agenda-view]')];
  tabs.forEach((button,index)=>{button.addEventListener('click',()=>{agendaView=button.dataset.agendaView;expandedMonthDate=null;render()});button.addEventListener('keydown',event=>{let next;if(event.key==='ArrowRight')next=(index+1)%tabs.length;else if(event.key==='ArrowLeft')next=(index+tabs.length-1)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;event.preventDefault();tabs[next].click();tabs[next].focus()})});
  $('.agenda-date-input').addEventListener('change',event=>{if(validDate(event.target.value)){selected=event.target.value;expandedMonthDate=null;render()}});
  $('.agenda-today').addEventListener('click',()=>{weekAnchor=null;selected=today();expandedMonthDate=null;render()});
  panel.querySelectorAll('[data-agenda-step]').forEach(button=>button.addEventListener('click',()=>{const step=Number(button.dataset.agendaStep);expandedMonthDate=null;selected=agendaView==='month'?moveMonth(selected,step):shift(selected,step);render()}));
  document.addEventListener('pointerdown',event=>{if(openTask&&!openTask.contains(event.target))setTaskOpen(null)});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&openTask){const row=openTask;setTaskOpen(null);row.querySelector('.agenda-day-title')?.focus()}});

  const menu=$('.agenda-menu');document.addEventListener('pointerdown',event=>{if(menu.open&&!menu.contains(event.target))menu.open=false});document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}});
 }

 let filter='all';
 function updateCountdownRow(row){const date=row.dataset.countdownDate,at=Number(row.dataset.countdownAt),todayDate=today(),diff=Math.round((Date.parse(date+'T12:00:00Z')-Date.parse(todayDate+'T12:00:00Z'))/86400000),count=row.querySelector('.life-day-count'),number=count.querySelector('b'),label=count.querySelector('small');count.classList.toggle('is-detailed',countdownFormat==='time');if(countdownFormat==='days'){number.textContent=diff===0?'Today':String(Math.abs(diff));label.textContent=diff===0?'':diff>0?'days left':'days ago';count.setAttribute('aria-label',diff===0?'Today':Math.abs(diff)+(diff>0?' days left':' days ago'));return}if(diff===0){number.textContent='Today';label.textContent='';count.setAttribute('aria-label','Today');return}if(diff<0){const elapsed=Math.abs(diff),years=Math.floor(elapsed/365),days=elapsed-years*365;number.textContent=(years?years+'y ':'')+days+'d';label.textContent='ago';count.setAttribute('aria-label',(years?years+' years, ':'')+days+' days ago');return}let seconds=Math.max(0,Math.ceil((at-Date.now())/1000));const years=Math.floor(seconds/31536000);seconds-=years*31536000;const days=Math.floor(seconds/86400);seconds-=days*86400;const hours=Math.floor(seconds/3600);seconds-=hours*3600;const minutes=Math.floor(seconds/60);seconds-=minutes*60;const pad=value=>String(value).padStart(2,'0');number.textContent=(years?years+'y ':'')+days+'d';label.textContent=pad(hours)+'h '+pad(minutes)+'m '+pad(seconds)+'s';count.setAttribute('aria-label',(years?years+' years, ':'')+days+' days, '+hours+' hours, '+minutes+' minutes, '+seconds+' seconds remaining')}
 function render(){setTaskOpen(null);const day=today();if(day!==lastToday){if(selected===lastToday){selected=day;expandedMonthDate=null}lastToday=day}rollForwardOverdueTasks(day);const tasks=tasksOn(day),done=tasks.filter(r=>r.done).length,habitsDone=model.habits.filter(r=>(r.days||[]).includes(day)).length,total=tasks.length+model.habits.length,percent=total?Math.round((done+habitsDone)/total*100):0;$('.life-date').textContent=new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Sydney',weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date());$('.life-ring strong').textContent=percent+'%';$('.life-ring').style.setProperty('--progress',percent+'%');
 const stats=$('.life-stats');stats.replaceChildren();for(const [value,label]of [[tasks.length-done,'To do'],[habitsDone+'/'+model.habits.length,'Habits'],[Math.floor((window.RexDashboardStore?.focusTotal?.(day)||0)/60)+' min','Focus']]){const cell=el('div');cell.append(el('strong',String(value)),el('span',label));stats.append(cell)}
 renderAgenda(day);
 const habits=$('.life-habits');habits.replaceChildren();if(!model.habits.length)habits.append(el('p','No habits','life-empty'));for(const habit of model.habits){const days=new Set(habit.days||[]);let streak=0,cursor=days.has(day)?day:shift(day,-1);while(days.has(cursor)){streak++;cursor=shift(cursor,-1)}const row=el('div',undefined,'life-habit'),copy=el('div');const heading=el('div',undefined,'habit-name');if(typeof habit.icon==='string'&&habit.icon.trim()){const mark=morpekoModes[habit.icon]?morpekoIcon(habit.icon):el('span',habit.icon.slice(0,16),'habit-custom-icon');mark.setAttribute('aria-hidden','true');heading.append(mark)}heading.append(el('strong',habit.title));copy.append(heading,el('small',streak+' day streak · '+days.size+' check-ins'));const history=el('div',undefined,'life-habit-week');for(let n=-6;n<=0;n++){const date=shift(day,n),mark=el('span',days.has(date)?'✓':date.slice(8));mark.title=date;mark.setAttribute('aria-label',date+(days.has(date)?' checked in':' not checked in'));if(days.has(date))mark.className='is-done';history.append(mark)}copy.append(history);const check=action(days.has(day)?'✓ Done':'Check in',()=>{const next=new Set(habit.days||[]);next.has(day)?next.delete(day):next.add(day);persist({...model,habits:model.habits.map(r=>r.id===habit.id?{...r,days:[...next].sort()}:r)},next.has(day)?'Checked in':'Check-in undone')},'life-check');check.setAttribute('aria-label','Check in '+habit.title);check.setAttribute('aria-pressed',String(days.has(day)));row.append(copy,check);controls(row,'habit',habit);habits.append(row)}
 if(!habitStatsPanel.hidden)renderHabitStats();const dates=$('.life-events');dates.replaceChildren();const milestones=events();if(milestones===null)dates.append(el('p','Important dates could not be loaded.','life-empty'));else{const visible=milestones.filter(r=>validDate(r.date)&&(countdownFilter==='all'||r.category===countdownFilter));if(!visible.length)dates.append(el('p','No dates','life-empty'));for(const event of [...visible].sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned)||a.date.localeCompare(b.date))){const row=el('article',undefined,'life-event'),copy=el('div');row.dataset.countdownDate=event.date;row.dataset.countdownAt=String(sydneyDayStart(event.date));const name=action(event.title,()=>editor('event',event),'countdown-event-title');copy.append(name,el('small',event.date+' · '+lunarLabel(event.date)));name.setAttribute('aria-label','Edit '+event.title);if(event.pinned){row.classList.add('is-pinned');copy.prepend(el('span','置顶','countdown-pin-badge'))}const count=el('div',undefined,'life-day-count');count.append(el('b'),el('small'));row.append(copy,count);controls(row,'event',event);dates.append(row);updateCountdownRow(row)}}if(blocked)status('Planner storage could not be read. Existing data has been preserved.');
 }
 initialiseAgenda();
 panel.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>editor(b.dataset.add)));panel.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;panel.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render()}));panel.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>nav.querySelector('[data-side-view="'+b.dataset.go+'"]')?.click()));panel.querySelectorAll('.life-focus').forEach(b=>b.addEventListener('click',()=>window.RexFocusTimer?.open('home',b)));
 addEventListener('rex-cloud-changed',()=>{load();render()});addEventListener('rex-local-changed',render);addEventListener('storage',event=>{load();if(event.key===countdownFormatKey){countdownFormat=localStorage.getItem(countdownFormatKey)==='time'?'time':'days';countdownOptions.querySelectorAll('[data-countdown-format]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.countdownFormat===countdownFormat)))}render()});
 setInterval(()=>{
  if(!document.hidden&&panel.classList.contains('active')&&!countdownPage.hidden&&countdownFormat==='time')panel.querySelectorAll('.life-event').forEach(updateCountdownRow);
 },1000);
 setInterval(()=>{
  if(!document.hidden&&panel.classList.contains('active'))render();
 },60000);
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&panel.classList.contains('active')){load();render()}
 });
 homeButton.click();
})();
