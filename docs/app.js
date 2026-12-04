'use strict';
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const escapeHTML = s => String(s).replace(/\.\s*$/,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])).replace(/\n/g,' <br> ');
const normalize = s => s.toLocaleLowerCase('ru').replace(/ё/g,'е').trim();

const strategy = (()=>{
if(!$('#bets-list'))return null;
$('#bets-list').innerHTML = CONTENT.bets.map((b,i)=>`<details class="bet" id="bet-${i+1}"><summary><span class="bet-n">0${i+1}</span><span class="bet-label ${b[1]==='Ставка'?'core':''}">${b[1].toUpperCase()}</span><h3>${escapeHTML(b[0])}</h3><span class="plus" aria-hidden="true">+</span></summary><p>${escapeHTML(b[2])}</p></details>`).join('');

const tabs = $('#indicator-tabs');
tabs.innerHTML = CONTENT.indicators.map((p,i)=>`<button role="tab" id="priority-${i}" aria-controls="indicator-panel" aria-selected="${i===0}" tabindex="${i===0?0:-1}" data-priority="${i}"><span>0${i+1}</span>${escapeHTML(p.title)}</button>`).join('');
function selectPriority(i,focus = false){
  const p = CONTENT.indicators[i];
  $$('[role=tab]',tabs).forEach((b,n)=>{b.setAttribute('aria-selected',String(n===i));b.tabIndex=n===i?0:-1;});
  const panel=$('#indicator-panel');
  panel.setAttribute('aria-labelledby',`priority-${i}`);
  panel.innerHTML=`<div class="panel-heading"><h3>${escapeHTML(p.title)}</h3><div class="year-labels"><span>2026 · БАЗА</span><span>2030 · ЦЕЛЬ</span></div></div>`+p.metrics.map(m=>`<article class="metric"><div><h4>${escapeHTML(m[0])}</h4>${m[3]?`<small>${escapeHTML(m[3])}</small>`:''}</div><div class="metric-values ${/[А-Яа-я]/.test(m[1]+m[2])?'word':''} ${m[1].length>7?'range':''}"><span><span class="sr-only">База 2026: </span>${escapeHTML(m[1])}</span><span class="metric-arrow" aria-hidden="true">→</span><strong><span class="sr-only">Цель 2030: </span>${escapeHTML(m[2])}</strong></div></article>`).join('');
  if(focus){const b=$(`#priority-${i}`);b.focus();b.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'});}
}
selectPriority(0);
tabs.addEventListener('click',e=>{const b=e.target.closest('[data-priority]');if(b)selectPriority(Number(b.dataset.priority));});
tabs.addEventListener('keydown',e=>{
  const n=Number(e.target.dataset.priority);if(!Number.isInteger(n))return;
  let i=n;
  if(e.key==='ArrowDown'||e.key==='ArrowRight')i=(n+1)%CONTENT.indicators.length;
  else if(e.key==='ArrowUp'||e.key==='ArrowLeft')i=(n-1+CONTENT.indicators.length)%CONTENT.indicators.length;
  else if(e.key==='Home')i=0;
  else if(e.key==='End')i=CONTENT.indicators.length-1;
  else return;
  e.preventDefault();selectPriority(i,true);
});
const tabsMedia=matchMedia('(max-width:640px)');
function setOrientation(){tabs.setAttribute('aria-orientation',tabsMedia.matches?'horizontal':'vertical');}
setOrientation();tabsMedia.addEventListener('change',setOrientation);
$('#secondary-rows').innerHTML=CONTENT.secondary.map((r,n)=>{
if(n===12||n===13)return `<tr><th scope="row">${escapeHTML(r[0])}</th><td colspan="4">По результатам исследования 2026 года</td><td>${escapeHTML(r[5])}</td></tr>`;
return `<tr>${r.map((s,i)=>i===0?`<th scope="row">${escapeHTML(s)}</th>`:`<td>${escapeHTML(s)}</td>`).join('')}</tr>`;
}).join('');

$('#decisions-list').innerHTML=CONTENT.decisions.map(d=>{
  const iso=d.date.includes('.')?d.date.split('.').reverse().join('-'):'';
  return `<details class="decision" id="decision-${d.id}" data-group="${d.group}"><summary><span class="decision-num">${String(d.id).padStart(2,'0')}</span><span class="decision-title">${escapeHTML(d.title)}</span>${iso?`<time datetime="${iso}">${escapeHTML(d.date)}</time>`:'<span class="no-date">Без срока</span>'}<span class="plus" aria-hidden="true">+</span></summary><div class="decision-content"><p>${escapeHTML(d.text)}</p><dl class="decision-meta"><dt>Ответственный</dt><dd>${d.owner==='-'?'Не указан в протоколе':escapeHTML(d.owner).replace(/\n/g,' <br> ')}</dd></dl></div></details>`;
}).join('');
let decisionFilter='all';
function filterDecisions(){
  const q=normalize($('#decision-query').value);let count=0;
  CONTENT.decisions.forEach(d=>{
    const show=(decisionFilter==='all'||d.group===decisionFilter)&&normalize([d.title,d.text,d.owner,d.date].join(' ')).includes(q);
    $(`#decision-${d.id}`).hidden=!show;if(show)count++;
  });
  $('#decision-empty').hidden=count>0;
  $('#decision-count').textContent=`Показано поручений: ${count} из ${CONTENT.decisions.length}`;
}
$$('.filter').forEach(b=>b.addEventListener('click',()=>{
  decisionFilter=b.dataset.filter;
  $$('.filter').forEach(f=>{const selected=f===b;f.classList.toggle('active',selected);f.setAttribute('aria-pressed',String(selected));});
  filterDecisions();
}));
$('#decision-query').addEventListener('input',filterDecisions);filterDecisions();
function resetDecisionFilter(){decisionFilter='all';$('#decision-query').value='';$$('.filter').forEach(b=>{const on=b.dataset.filter==='all';b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});filterDecisions();}


return {selectPriority,resetDecisionFilter};
})();
const menu=$('#mobile-nav'), menuButton=$('.menu-toggle');
function closeMenu(){menu.hidden=true;menuButton.setAttribute('aria-expanded','false');menuButton.setAttribute('aria-label','Открыть меню');}
menuButton.addEventListener('click',()=>{const open=menu.hidden;menu.hidden=!open;menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');});
$$('a',menu).forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){closeMenu();menuButton.focus();}});
matchMedia('(width > 1200px)').addEventListener('change',e=>{if(e.matches)closeMenu();});

const searchIndex=[
  {
    "title": "HR-стратегия — полный план мероприятий",
    "text": "Оплата труда HR-бренд компетенции рейтингование социальные льготы цифровая экосистема сроки результаты",
    "href": "hr-strategy.html",
    "type": "HR-стратегия"
  },
  {
    "title": "КЭДО — регистрация и электронная подпись",
    "text": "Приглашение Госуслуги УНЭП телефон документы поддержка support555",
    "href": "kedo.html#registration",
    "type": "Автоматизация"
  },
  {
    "title": "Оформление командировок",
    "text": "Оформление командировки, служебное задание, приказ, СЭД, 1С:ЗУП, КЭДО, Trivio Тривио, билеты, гостиница, такси, авансовый отчёт",
    "href": "travel.html",
    "type": "Автоматизация"
  },
  {
    "title": "1С:ЗУП · заявки Портала",
    "text": "Битрикс24, заявка на подбор персонала, планирование обучения персонала, заявка на включение в список кадрового резерва, оценка 360/180, согласование, интеграция 1С:ЗУП",
    "href": "zup.html#portal",
    "type": "Автоматизация"
  },
  {
    "title": "Оценка 360/180 в Битрикс24",
    "text": "Компетенции, оценка резервиста, руководителя, самооценка, баллы, уровни, кадровый резерв, передача в 1С:ЗУП",
    "href": "zup.html#portal-assessment",
    "type": "1С:ЗУП"
  },
  {
    "title": "Обучение и развитие в 1С:ЗУП",
    "text": "План факт обучение НОК мероприятия договор затраты часы учебные заведения Битрикс24 СЭД отчеты 161-газ",
    "href": "zup.html#training",
    "type": "Автоматизация"
  },
  {
    "title": "Кадровый резерв в 1С:ЗУП",
    "text": "Резервисты оперативный перспективный включение исключение оценка 360 180 списки справки отчет 161-газ преемники",
    "href": "zup.html#reserve",
    "type": "Автоматизация"
  },
  {
    "title": "Подбор персонала в 1С:ЗУП",
    "text": "Вакансия кандидат профиль должности заявка оффер этапы отказы сроки выход прием адаптация",
    "href": "zup.html#recruitment",
    "type": "Автоматизация"
  },
  {
    "title": "Зарплатный трекер",
    "text": "Рынок труда ФОТ оплата зарплата медиана перцентили hh Авито SuperJob Работа.ру Росстат конкуренты ИИ прогноз",
    "href": "salary.html",
    "type": "Автоматизация"
  },
  {
    "title": "Дашборды HR-сессии",
    "text": "Зарплатный трекер, ПУЛЬС, Персонал, ГИД, СМУС и абсентеизм",
    "href": "dashboards.html",
    "type": "Автоматизация"
  },
  {
    "title": "Корпоративная культура · пример дашборда",
    "text": "Спираль типов, вовлечённость, eNPS, инициатива, увлечённость, приверженность, организационная эффективность, мотивационный профиль, барьеры, корпоративные ценности",
    "href": "dashboards.html#culture-dashboard",
    "type": "Дашборды"
  },
  {
    "title": "Зарплатный трекер · пример дашборда",
    "text": "Машинист подъёмника каротажной станции, HH, Работа России, вакансии, резюме, регионы, распределение зарплат, медиана, мода",
    "href": "dashboards.html#salary-dashboard",
    "type": "Дашборды"
  },
  {
    "title": "ПУЛЬС · Персонал",
    "text": "PERSONAL численность, текучесть, оплата, возрастные группы, социальная политика, обучение",
    "href": "dashboards.html#personnel-dashboard",
    "type": "Дашборды"
  },
  {
    "title": "ПУЛЬС · ГИД",
    "text": "GID подключение работников по филиалам",
    "href": "dashboards.html#gid-dashboard",
    "type": "Дашборды"
  },
  {
    "title": "ПУЛЬС · СМУС",
    "text": "SMUS совет молодых учёных и специалистов, конференции, проекты, патенты",
    "href": "dashboards.html#smus-dashboard",
    "type": "Дашборды"
  },
  {
    "title": "Абсентеизм — потери рабочего времени",
    "text": "Отсутствия частота длительность Брэдфорд больничные прогулы дни часы формула",
    "href": "dashboards.html#absence-dashboard",
    "type": "Дашборды"
  },
  {
    "title": "Отдел организации труда и заработной платы",
    "text": "Оплата ФОТ бенчмаркинг рынок труда системы ступени оклады",
    "href": "departments.html#labor",
    "type": "Отделы"
  },
  {
    "title": "Отдел кадров и трудовых отношений",
    "text": "Кадровые процессы, трудовые отношения",
    "href": "departments.html#relations",
    "type": "Отделы"
  },
  {
    "title": "Отдел развития персонала",
    "text": "Подбор, обучение, оценка, кадровый резерв, спорт и организация мероприятий. Развитие, компетенции и HR-бренд",
    "href": "departments.html#development",
    "type": "Отделы"
  },
  {"title": "Трудозатраты по процессам ОРП", "text": "Разделы функции часы штатные единицы филиалы Администрация", "href": "departments.html#orp-workload", "type": "Отдел развития персонала"},
  {"title": "Трудозатраты по процессам ОКиТО", "text": "Кадровые процессы отчётность часы штатные единицы филиалы Администрация", "href": "departments.html#relations-workload", "type": "Отдел кадров и трудовых отношений"},
  {"title": "Корпоративное обучение руководителей в 2026–2027", "text": "СКОЛКОВО исследование Точка пересборки навыки бюджеты форматы обучения", "href": "leadership-learning.html", "type": "Отдел развития персонала"},
  {
    "title": "Стратегия развития и брошюра",
    "text": "Стратегия развития Общества, брошюра, документы PDF",
    "href": "strategy.html#documents",
    "type": "Стратегия Общества"
  },
  {
    "title": "Реализовать комплекс мероприятий, направленных на совершенствование процесса оплаты труда.",
    "text": "01.01.2026—31.12.2026 Внедрена система ступеней оплаты труда по должностям; сформированы карьерные треки; проведен отраслевой бенчмаркинг систем оплаты труда и разработаны не менее трех систем оплаты труда с привязкой к объему выполненных работ; внедрен новый подход к управлению фондом оплаты труда.",
    "href": "hr-strategy.html#hr-7.1",
    "type": "HR-стратегия · 7.1"
  },
  {
    "title": "Разработать комплекс мер по совершенствованию системы оплаты труда путем систематизированного управления должностными окладами",
    "text": "31.12.2026 Новый подход к управлению фондом оплаты труда внедрен.",
    "href": "hr-strategy.html#step-7.1.1",
    "type": "HR-стратегия · 7.1.1"
  },
  {
    "title": "Сформировать устойчивый и привлекательный HR-бренд Общества",
    "text": "01.01.2027—31.12.2030 Усиление репутации на рынке труда, повышение вовлеченности и мотивации работников",
    "href": "hr-strategy.html#hr-7.2",
    "type": "HR-стратегия · 7.2"
  },
  {
    "title": "Провести аудит текущего состояния HR-бренда",
    "text": "30.03.2027 Сформирована база метрик (отзывы на hh, DreamJob, уровень текучести, eNPS и т.п.) для принятия стратегических решений",
    "href": "hr-strategy.html#step-7.2.1",
    "type": "HR-стратегия · 7.2.1"
  },
  {
    "title": "Сформировать профиль ключевых работников и потенциальных кандидатов",
    "text": "31.08.2027 Сформирован профиль компетенций и требований должности в соответствии с миссией и ценностями Общества",
    "href": "hr-strategy.html#step-7.2.2",
    "type": "HR-стратегия · 7.2.2"
  },
  {
    "title": "Сформулировать ценностное предложение работодателя",
    "text": "31.12.2027 Ценностное предложение работодателя сформулировано (включая материальную и нематериальную мотивацию, в том числе гибкие социальные льготы и ценности)",
    "href": "hr-strategy.html#step-7.2.3",
    "type": "HR-стратегия · 7.2.3"
  },
  {
    "title": "Разработать комплексную программу взаимодействия с профильными учебными заведениями для привлечения талантливых молодых специалистов и повышения узнаваемости HR-бренда (конкретные форматы: практика, научно-проектная деятельность, участие в ярмарках вакансий и Днях компании, совместная разработка образовательных программ, ориентированных на практические задачи Общества, создание базовых кафедр и кейс-клуба, факультативные занятия по будущей профессии)",
    "text": "31.12.2030 Оперативное закрытие вакансий из состава молодых специалистов, подготовленных по ключевым направлениям Общества",
    "href": "hr-strategy.html#step-7.2.4",
    "type": "HR-стратегия · 7.2.4"
  },
  {
    "title": "Разработать и внедрить гибкую, прозрачную систему управления развитием персонала",
    "text": "01.01.2027—15.12.2028 Внедрена гибкая, прозрачная система управления развитием персонала: утверждена матрица и полная библиотека компетенций; запущена система оценки персонала по компетенциям с цифровым инструментом «Тепловая карта компетенций»; ежегодно формируются индивидуальные планы развития (ИПР) для группы потенциального преемства; выполнение ИПР интегрировано в систему мотивации и является обязательным критерием включения в кадровый резерв и назначения на должность",
    "href": "hr-strategy.html#hr-7.4",
    "type": "HR-стратегия · 7.4"
  },
  {
    "title": "Разработать и утвердить матрицу компетенций и профили компетенций персонала",
    "text": "15.07.2027 Утверждена матрица компетенций и полная библиотека компетенций (управленческие, личностно-деловые и профессиональные) персонала.",
    "href": "hr-strategy.html#step-7.4.1",
    "type": "HR-стратегия · 7.4.1"
  },
  {
    "title": "Разработать и внедрить в систему оценки персонала оценку по компетенциям на основе утвержденной матрицы и профилей компетенций",
    "text": "15.12.2027 Разработана система оценки персонала, в том числе по компетенциям; реализован цифровой инструмент «Тепловая карта компетенций»",
    "href": "hr-strategy.html#step-7.4.2",
    "type": "HR-стратегия · 7.4.2"
  },
  {
    "title": "Запустить ежегодный цикл «Прохождение оценки по компетенциям → заполнение тепловой карты → выявление разрывов → формирование ИПР» для работников, включенных в группу потенциального преемства.",
    "text": "15.07.2028 Сформированы индивидуальные планы развития работников, включенных в группу потенциального преемства.",
    "href": "hr-strategy.html#step-7.4.3",
    "type": "HR-стратегия · 7.4.3"
  },
  {
    "title": "Привязать выполнение ИПР к системе мотивации, а динамику закрытия разрывов в тепловых картах сделать обязательным критерием для включения в кадровый резерв и назначений на должности",
    "text": "15.12.2028 Выполнение индивидуального плана развития работника является одной из индивидуальных целей УПЦ",
    "href": "hr-strategy.html#step-7.4.4",
    "type": "HR-стратегия · 7.4.4"
  },
  {
    "title": "Внедрить систему рейтингования персонала и использовать ее результаты при формировании кадрового резерва.",
    "text": "01.11.2026—31.12.2028 Рейтинг персонала проводится ежегодно по утвержденной методике; по его итогам работники распределяются по группам эффективности, результаты используются при формировании кадрового резерва, в системе мотивации и при планировании развития работников.",
    "href": "hr-strategy.html#hr-7.5",
    "type": "HR-стратегия · 7.5"
  },
  {
    "title": "Провести пилотные работы по рейтингованию персонала.",
    "text": "31.03.2027 Пилотный рейтинг проведен по формальным и неформальным критериям (участие в программах СУОД, предложения по улучшению, участие в проектах развития, степень достижения целей УПЦ); работники пилотных подразделений распределены на четыре группы по эффективности; результаты пилота оценены.",
    "href": "hr-strategy.html#step-7.5.1",
    "type": "HR-стратегия · 7.5.1"
  },
  {
    "title": "Утвердить методику рейтингования персонала и порядок использования его результатов при формировании кадрового резерва и в системе мотивации.",
    "text": "30.06.2027 Методика рейтингования персонала и порядок использования его результатов утверждены.",
    "href": "hr-strategy.html#step-7.5.2",
    "type": "HR-стратегия · 7.5.2"
  },
  {
    "title": "Ежегодно проводить рейтингование персонала Общества и формировать по его результатам кадровый резерв.",
    "text": "ежегодно, начиная с 31.12.2027 Рейтингование проводится ежегодно; работники с наивысшими результатами включаются в кадровый резерв; по работникам с низкими результатами принимаются решения об их развитии.",
    "href": "hr-strategy.html#step-7.5.3",
    "type": "HR-стратегия · 7.5.3"
  },
  {
    "title": "Повысить эффективность социальной политики Общества",
    "text": "01.11.2026 - 31.12.2027 Разработана и внедрена на пилотный проект система гибких социальных льгот работникам Общества",
    "href": "hr-strategy.html#hr-7.6",
    "type": "HR-стратегия · 7.6"
  },
  {
    "title": "Разработать систему гибких социальных льгот работникам Общества на основе комплексного исследования удовлетворенности работников действующим социальным пакетом",
    "text": "01.11.2026 Разработана система гибких социальных льгот работникам Общества план мероприятий по внедрению системы гибких социальных льгот работниками отражен в Распоряжении №371-Р от 12.11.2026. По состоянию на 01.11.2026 завершено формирование списков участников пилотного проекта, подготовлен реестр на выпуск карт в ИУС «1С:ЗУП», собраны обязательные документы участников пилотного проекта",
    "href": "hr-strategy.html#step-7.6.1",
    "type": "HR-стратегия · 7.6.1"
  },
  {
    "title": "Внедрить пилотный проект по гибким социальным льготам",
    "text": "01.12.2026 Внедрен пилотный проект",
    "href": "hr-strategy.html#step-7.6.2",
    "type": "HR-стратегия · 7.6.2"
  },
  {
    "title": "После согласования результатов пилотного проекта в профильном департаменте ПАО «Газпром» внедрить систему гибких социальных льгот на постоянной основе",
    "text": "31.12.2027 Внедрена система гибких социальных льгот работникам Общества",
    "href": "hr-strategy.html#step-7.6.3",
    "type": "HR-стратегия · 7.6.3"
  },
  {
    "title": "Сформировать единую цифровую экосистему управления персоналом",
    "text": "01.01.2026—31.12.2028 Сформирована цифровая экосистема управления персоналом",
    "href": "hr-strategy.html#hr-8.2",
    "type": "HR-стратегия · 8.2"
  },
  {
    "title": "Реализовать сквозную автоматизацию процессов развития персонала",
    "text": "15.12.2026 Процессы обучения и развития персонала автоматизированы",
    "href": "hr-strategy.html#step-8.2.1",
    "type": "HR-стратегия · 8.2.1"
  },
  {
    "title": "Внедрить кадровый электронный документооборот (КЭДО) в администрации и филиалах и перевести в КЭДО основные кадровые процессы",
    "text": "15.12.2027 Кадровый электронный документооборот внедрен в администрации и филиалах",
    "href": "hr-strategy.html#step-8.2.2",
    "type": "HR-стратегия · 8.2.2"
  },
  {
    "title": "Обеспечить охват не менее 50% работников программами развития цифровых навыков, повысив уровень цифровой грамотности персонала в среднем на 10%",
    "text": "30.12.2027 Не менее 50% работников обучены по программам развития цифровых навыков. Уровень цифровой грамотности персонала повысился в среднем на 10%",
    "href": "hr-strategy.html#step-8.2.3",
    "type": "HR-стратегия · 8.2.3"
  },
  {
    "title": "Развить раздел «Персонал» интерактивной панели «Пульс», интегрировав данные процессов: подбор, обучение и развитие, данные по условиям труда и социальной поддержке.",
    "text": "31.12.2028 Данные по условиям труда, развитию персонала и социальной поддержке интегрированы в единую панель.",
    "href": "hr-strategy.html#step-8.2.4",
    "type": "HR-стратегия · 8.2.4"
  }
,
...CONTENT.bets.map((b,i)=>({title:b[0],text:b[2],href:`strategy.html#bet-${i+1}`,type:'Стратегические ставки'})),
...CONTENT.indicators.flatMap((p,i)=>p.metrics.map(m=>({title:m[0],text:[p.title,...m].join(' '),href:`strategy.html?priority=${i}#indicators`,priority:i,type:'Показатели стратегии'}))),
...CONTENT.secondary.map(r=>({title:r[0],text:r.join(' '),href:'strategy.html?secondary=1#indicators',secondary:true,type:'Дополнительные показатели стратегии'})),
...CONTENT.decisions.map(d=>({title:d.title,text:[d.text,d.owner,d.date].join(' '),href:`strategy.html#decision-${d.id}`,type:`Протокол · Поручение ${String(d.id).padStart(2,'0')} · ${d.date==='-'?'Без срока':d.date}`}))
];
const dialog=$('#search-dialog');let resultItems=[];
function openSearch(){if($('dialog[open]:not(#search-dialog)'))return;closeMenu();if(!dialog.open)dialog.showModal();document.body.style.overflow='hidden';$('#global-search').focus();}
function closeSearch(){dialog.close();}
$$('.search-toggle').forEach(b=>b.addEventListener('click',openSearch));$('.close-search').addEventListener('click',closeSearch);
dialog.addEventListener('close',()=>{document.body.style.overflow='';});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeSearch();}});
$('#global-search').addEventListener('input',()=>{
  const words=normalize($('#global-search').value).split(/\s+/).filter(Boolean);
  resultItems=words.length?searchIndex.filter(r=>words.every(w=>normalize(r.title+' '+r.text).includes(w))):[];
  $('#search-status').textContent=!words.length?'Введите слово или фразу':resultItems.length?`Найдено: ${resultItems.length}`:'Ничего не найдено — попробуйте другое слово';
  $('#search-results').innerHTML=resultItems.map((r,i)=>`<a class="search-result" href="${r.href}" data-result="${i}"><small>${escapeHTML(r.type)}</small><strong>${escapeHTML(r.title)}</strong></a>`).join('');
});
$('#search-results').addEventListener('click',e=>{
const a=e.target.closest('[data-result]');if(!a)return;const r=resultItems[Number(a.dataset.result)];const target=new URL(r.href,location.href);const current=new URL(location.href);closeSearch();
if(target.pathname===current.pathname){e.preventDefault();history.pushState(null,'',target.pathname+target.search+target.hash);applyStrategyLocation();requestAnimationFrame(()=>revealHash(target.hash,true));}
});
document.addEventListener('keydown',e=>{const editing=/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)||document.activeElement.isContentEditable;if((e.key==='k'&&(e.ctrlKey||e.metaKey))||(e.key==='/'&&!editing)){e.preventDefault();openSearch();}});
function revealHash(hash,focus=false){
 if(!hash||hash==='#')return;const target=document.getElementById(hash.slice(1));if(!target)return;
 if(target.matches('.decision'))strategy?.resetDecisionFilter();
 if(target.tagName==='DETAILS')target.open=true;
 if(focus){const focusTarget=target.tagName==='DETAILS'?$('summary',target):target;if(!focusTarget.hasAttribute('tabindex')&&focusTarget.tagName!=='SUMMARY')focusTarget.tabIndex=-1;focusTarget.focus({preventScroll:true});}
 target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&!a.matches('.search-result')){const hash=a.getAttribute('href');if(/^#(decision-|bet-)/.test(hash)){e.preventDefault();history.replaceState(null,'',hash);revealHash(hash,true);}}});
window.addEventListener('hashchange',()=>revealHash(location.hash));
function applyStrategyLocation(){if(!strategy)return;const params=new URLSearchParams(location.search);const value=params.get('priority');if(value!==null&&/^\d+$/.test(value)&&Number(value)<CONTENT.indicators.length)strategy.selectPriority(Number(value));if(params.get('secondary')==='1')$('#indicators .secondary-indicators').open=true;}
applyStrategyLocation();
if(location.hash)requestAnimationFrame(()=>revealHash(location.hash));
window.addEventListener('popstate',()=>{applyStrategyLocation();revealHash(location.hash);});
const sectionLinks=$$('.section-nav a');
const activeObserver=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){sectionLinks.forEach(a=>{const on=a.hash==='#'+entry.target.id;a.classList.toggle('current',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}}},{rootMargin:'-155px 0px -55% 0px',threshold:0});
['strategy','bets','indicators','decisions','documents'].forEach(id=>{const el=$('#'+id);if(el)activeObserver.observe(el);});
