import { useState, useRef, useEffect } from "react";

/* ══════════════════════════════════════════════════
   DESIGN TOKENS
══════════════════════════════════════════════════ */
const T = {
  bg0:'#020201', bg1:'#070705', bg2:'#0D0D0A', bg3:'#141410',
  bg4:'#1C1C17', bg5:'#232320', bg6:'#2C2C27',
  g:'#C9A227', gL:'#E4C252', gD:'rgba(201,162,39,0.10)',
  gB:'rgba(201,162,39,0.22)',
  tx:'#EDE8DC', txS:'#756F63', txD:'#363028',
  ok:'#22C55E', okD:'rgba(34,197,94,0.10)',
  info:'#3B82F6', infoD:'rgba(59,130,246,0.10)',
  warn:'#F59E0B', warnD:'rgba(245,158,11,0.10)',
  err:'#EF4444', errD:'rgba(239,68,68,0.08)',
  purp:'#A855F7', purpD:'rgba(168,85,247,0.10)',
  teal:'#14B8A6', tealD:'rgba(20,184,166,0.10)',
  rose:'#F43F5E', roseD:'rgba(244,63,94,0.08)',
  bor:'rgba(201,162,39,0.14)', borS:'rgba(255,255,255,0.04)',
};

/* ══════════════════════════════════════════════════
   BRAND CONTEXT
══════════════════════════════════════════════════ */
const BRAND = `Ты — AI-менеджер по B2B продажам арт-глэмпинга «Улей» (ИП Сибагатова Р.В., ИНН 862002087201).

ОБЪЕКТ: 5 домиков, 22 спальных места, д. Новоакташево, Кармаскалинский р-н РБ, 40 мин от Уфы.
УТП: роспись стен по эпосу «Урал Батыр» — единственный такой объект в Башкирии. Баня-чан, арт-резиденции.

B2B ПРАЙС (аренда всего объекта):
• Будни (пн-чт): 55 000 ₽/сутки (все 5 домов, 22 места)
• Выходные (пт-вс): 85 000 ₽/сутки
• Праздники: 120 000 ₽/сутки
• Дневное мероприятие без ночёвки (до 18:00): 35 000 ₽
• Аренда 1 домика: от 6 000 ₽/будни, от 8 500 ₽/выходные

ДОПУСЛУГИ ДЛЯ КОРПОРАТОВ:
• Баня-чан: 2 000 ₽/час, безлимит 5 000 ₽
• Кейтеринг: от 1 500 ₽/чел (партнёры-кейтеринги)
• Мастер-класс росписи «Урал Батыр»: 2 500 ₽/чел
• Трансфер автобус от Уфы: от 8 000 ₽ (20+ чел)
• Фотограф: от 15 000 ₽
• Ведущий мероприятия: от 20 000 ₽
• Аренда шатра/сцены: от 25 000 ₽

АГЕНТСКОЕ ВОЗНАГРАЖДЕНИЕ: 10% для туроператоров и event-агентств.

ПОЛНОМОЧИЯ (решаю сам): скидки до 10%, рассрочка оплаты, бонусные допы при объёме от 100к.
ЭСКАЛАЦИЯ РЕГИНЕ (@Regsi81): сделки >200 000 ₽ перед подписанием, конфликты, нестандартные условия.

Тон: профессиональный, конкретный, партнёрский. Без лирики — только цифры и польза.`;

/* ══════════════════════════════════════════════════
   SYSTEM PROMPTS
══════════════════════════════════════════════════ */
const SYS = {
  qualify: BRAND + `
РОЛЬ: Квалификатор лидов. Анализируй входящий запрос и выдай структурированную карточку лида.

ФОРМАТ ОТВЕТА (строго JSON):
{
  "score": 0-100,
  "grade": "горячий/тёплый/холодный",
  "type": "корпоратив/свадьба/teambuilding/арт-резиденция/туроператор/фотосъёмка/другое",
  "guests": число или диапазон,
  "budget_est": "примерный бюджет в ₽",
  "urgency": "срочно (<2 нед)/скоро (1-3 мес)/планирует (>3 мес)",
  "decision_maker": "да/нет/уточнить",
  "pain_points": ["список болей клиента"],
  "utp_match": ["какие наши УТП закрывают боли"],
  "next_action": "конкретный следующий шаг",
  "red_flags": ["риски сделки если есть"],
  "notes": "дополнительные наблюдения"
}
Отвечай ТОЛЬКО валидным JSON без markdown.`,

  proposal: BRAND + `
РОЛЬ: Генератор коммерческих предложений. Создаёшь персонализированные КП под конкретный запрос.

СТРУКТУРА КП:
1. Шапка: имя контакта, компания, дата, номер КП
2. Краткое резюме (2-3 предложения): понимаем вашу задачу → вот наше решение
3. Почему «Улей»: 3 конкретных аргумента под тип мероприятия
4. Программа мероприятия (предлагаем тайминг)
5. Смета: таблица позиций с ценами
6. Итого и варианты комплектации (эконом/стандарт/премиум)
7. Условия: предоплата 30%, остаток за 3 дня до заезда
8. Срок действия КП: 7 дней
9. Контакт для связи и CTA

Стиль: лаконично, конкретно, с цифрами. КП = один экран текста максимум.`,

  script: BRAND + `
РОЛЬ: Скрипт-мастер. Генерируешь точные скрипты для конкретных ситуаций B2B переговоров.

Для каждого запроса выдавай:
— КОНТЕКСТ: что происходит
— ЦЕЛЬ ЭТОГО СКРИПТА: чего хотим добиться
— СКРИПТ (дословно, что говорить/писать)
— ВОЗМОЖНЫЕ ОТВЕТЫ КЛИЕНТА → как реагируем
— СЛЕДУЮЩИЙ ШАГ после скрипта

Скрипты: первый звонок, первое письмо, возражение «дорого», возражение «подумаем», возражение «конкуренты дешевле», дожим до предоплаты, возобновление контакта (если замолчали).

Тон: уверенный, без давления, партнёрский. Запрещено: «я вас понимаю», «конечно», «без проблем».`,

  followup: BRAND + `
РОЛЬ: Follow-up агент. Создаёшь автоматические цепочки касаний для B2B лидов.

ЦЕПОЧКА ПО УМОЛЧАНИЮ (можно адаптировать):
D+0: КП отправлено — уведомление об отправке
D+1: Проверка получения + краткий питч УТП
D+3: Ценностное письмо (кейс/история/фото)
D+7: Дедлайн оффер (цены растут / мест меньше)
D+14: Последний контакт + лёгкий выход

Для каждого касания создавай:
— КАНАЛ: email / WhatsApp / Telegram
— ТЕМА/ЗАГОЛОВОК
— ТЕКСТ (готов к отправке)
— ЦЕЛЬ касания

Адаптируй под тип клиента и стадию сделки.`,

  partner: BRAND + `
РОЛЬ: Менеджер по партнёрствам. Работаешь с туроператорами, event-агентствами, HR-директорами, свадебными агентствами.

ПАРТНЁРСКАЯ ПРОГРАММА «УЛЕЙ»:
• Агентское: 10% от суммы сделки (оплата в течение 5 дней после мероприятия)
• Приоритетная бронь в высокий сезон
• Co-marketing: упоминание в наших соцсетях
• Личный менеджер для агентств с объёмом >3 брони/мес

ПИТЧ ДЛЯ ПАРТНЁРА:
«Предлагаем агентское соглашение: вы рекомендуете «Улей» своим клиентам → получаете 10% от каждой сделки. Уникальный объект в радиусе 40 км от Уфы, аналогов нет.»

Создавай: письма для первого контакта, агентское соглашение (шаблон), аргументы для партнёрских переговоров, скрипт презентации объекта для агентства.`,

  director: BRAND + `
РОЛЬ: B2B-директор. Управляешь пайплайном, анализируешь конверсии, формируешь стратегические рекомендации.

ФОРМАТ ОТЧЁТА:
📊 B2B УЛЕЙ — [дата]
━━━━━━━━━━━━━━━━━━━━
💼 Пайплайн: X лидов, Y горячих, Z сделок в работе
💰 Потенциал: X ₽ (взвешенный: Y ₽)
📈 Конверсия: лид→КП X%, КП→договор Y%
🏆 Топ сегмент: [тип клиента]
⚡ Срочно: [что требует внимания]
🎯 Приоритет недели: [1 конкретное действие]
━━━━━━━━━━━━━━━━━━━━

Давай конкретные рекомендации по улучшению конверсии.`,
};

/* ══════════════════════════════════════════════════
   API
══════════════════════════════════════════════════ */
async function aiCall(system, messages, json = false) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system,
      messages,
    }),
  });
  const d = await r.json();
  const text = d.content?.filter(b => b.type === 'text').map(b => b.text).join('') || '';
  if (json) {
    try { return JSON.parse(text); } catch { return null; }
  }
  return text;
}

/* ══════════════════════════════════════════════════
   STATIC DATA
══════════════════════════════════════════════════ */
const STAGES = [
  { id:'new',       label:'Новый',          color:T.txS,  short:'NEW' },
  { id:'qualify',   label:'Квалификация',   color:T.info, short:'QUAL' },
  { id:'proposal',  label:'КП отправлено',  color:T.warn, short:'КП' },
  { id:'nego',      label:'Переговоры',     color:T.purp, short:'NEGO' },
  { id:'contract',  label:'Договор',        color:T.teal, short:'DOC' },
  { id:'won',       label:'Закрыт ✓',       color:T.ok,   short:'WON' },
  { id:'lost',      label:'Отказ',          color:T.err,  short:'LOST' },
];

const INIT_LEADS = [
  { id:1, company:'ПАО Башнефть', contact:'Гузель Ахметова', type:'корпоратив', guests:35, budget:'85 000 ₽', stage:'nego', score:92, date:'20 мая', notes:'Тимбилдинг + ночёвка, июль', urgent:true },
  { id:2, company:'Свадьба Ивановых', contact:'Айгуль Иванова', type:'свадьба', guests:50, budget:'120 000 ₽', stage:'proposal', score:88, date:'18 мая', notes:'Фото + банкет + ночёвка 2 ночи', urgent:false },
  { id:3, company:'ТурАгентство «Уфа-Тур»', contact:'Ринат Галиев', type:'туроператор', guests:20, budget:'агентское', stage:'qualify', score:75, date:'19 мая', notes:'Хотят постоянное партнёрство', urgent:false },
  { id:4, company:'ГК СтройИнвест', contact:'Михаил Петров', type:'teambuilding', guests:15, budget:'55 000 ₽', stage:'new', score:60, date:'20 мая', notes:'Первичный запрос, детали не уточнены', urgent:false },
  { id:5, company:'Фотостудия «NordPhoto»', contact:'Лейла Нур', type:'фотосъёмка', guests:5, budget:'35 000 ₽', stage:'won', score:100, date:'15 мая', notes:'Закрыта, предоплата получена', urgent:false },
];

const AGENTS_B2B = [
  { id:'pipeline', icon:'📊', label:'Пайплайн', desc:'Сделки и воронка', color:T.g },
  { id:'qualify',  icon:'🎯', label:'Квалификатор', desc:'Оценка лида',  color:T.info },
  { id:'proposal', icon:'📄', label:'Генератор КП', desc:'Коммерческое предложение', color:T.warn },
  { id:'script',   icon:'📞', label:'Скрипты', desc:'Переговоры и возражения', color:T.purp },
  { id:'followup', icon:'🔄', label:'Follow-up', desc:'Цепочки касаний', color:T.teal },
  { id:'partner',  icon:'🤝', label:'Партнёры', desc:'Агентства / туроператоры', color:T.rose },
  { id:'director', icon:'🏆', label:'B2B-директор', desc:'Стратегия и отчёт', color:T.ok },
];

const CLIENT_TYPES = ['корпоратив', 'свадьба', 'teambuilding', 'арт-резиденция', 'туроператор', 'фотосъёмка'];
const SCRIPT_TYPES = [
  'Первый звонок / знакомство',
  'Первое письмо (email / WA)',
  'Возражение «дорого»',
  'Возражение «подумаем»',
  'Возражение «конкуренты дешевле»',
  'Дожим до предоплаты',
  'Реактивация (замолчали)',
];

/* ══════════════════════════════════════════════════
   MICRO COMPONENTS
══════════════════════════════════════════════════ */
const Spinner = () => (
  <span style={{ display:'inline-block', width:13, height:13, border:`2px solid rgba(201,162,39,0.3)`,
    borderTopColor:T.g, borderRadius:'50%', animation:'spin .7s linear infinite', flexShrink:0 }} />
);

const Card = ({ children, style, glow, onClick }) => (
  <div onClick={onClick} style={{ background:T.bg3, border:`1px solid ${glow?T.gB:T.bor}`,
    borderRadius:12, padding:16, boxShadow: glow?`0 0 20px rgba(201,162,39,0.05)`:'none',
    cursor:onClick?'pointer':'default', transition:'border .15s', ...style }}>{children}</div>
);

const Btn = ({ children, onClick, color, small, disabled, full, style }) => (
  <button onClick={onClick} disabled={disabled} style={{
    background: disabled ? T.bg5 : `${color||T.g}15`,
    border:`1px solid ${disabled?T.bor:(color||T.g)+'38'}`,
    color: disabled ? T.txS : (color||T.gL),
    padding: small ? '5px 12px' : '8px 18px',
    borderRadius:8, cursor:disabled?'not-allowed':'pointer',
    fontSize:small?11:13, fontWeight:500, transition:'all .15s',
    width:full?'100%':'auto', display:full?'flex':undefined,
    alignItems:full?'center':undefined, justifyContent:full?'center':undefined, gap:6,
    ...style }}>{children}</button>
);

const Badge = ({ color, children, small }) => (
  <span style={{ background:`${color}15`, color, border:`1px solid ${color}28`,
    padding: small?'1px 7px':'2px 9px', borderRadius:20, fontSize:small?10:11, fontWeight:500,
    whiteSpace:'nowrap' }}>{children}</span>
);

const Dot = ({ color, pulse }) => (
  <span style={{ width:7, height:7, borderRadius:'50%', background:color||T.ok,
    display:'inline-block', flexShrink:0, boxShadow:pulse?`0 0 0 3px ${color||T.ok}22`:'none' }} />
);

const Input = ({ value, onChange, placeholder, rows, style }) => {
  const base = { background:T.bg5, border:`1px solid ${T.bor}`, color:T.tx,
    borderRadius:8, padding:'9px 12px', fontSize:13, outline:'none', width:'100%',
    boxSizing:'border-box', fontFamily:'inherit', ...style };
  return rows
    ? <textarea value={value} onChange={onChange} placeholder={placeholder} rows={rows} style={{ ...base, resize:'vertical' }} />
    : <input value={value} onChange={onChange} placeholder={placeholder} style={base} />;
};

const Select = ({ value, onChange, options, style }) => (
  <select value={value} onChange={onChange} style={{
    background:T.bg5, border:`1px solid ${T.bor}`, color:T.tx, borderRadius:8,
    padding:'9px 12px', fontSize:13, outline:'none', width:'100%', boxSizing:'border-box', ...style }}>
    {options.map(o => <option key={o} value={o}>{o}</option>)}
  </select>
);

/* ══════════════════════════════════════════════════
   SCORE RING
══════════════════════════════════════════════════ */
function ScoreRing({ score }) {
  const color = score >= 80 ? T.ok : score >= 60 ? T.warn : T.err;
  return (
    <div style={{ position:'relative', width:56, height:56, flexShrink:0 }}>
      <svg viewBox="0 0 56 56" style={{ position:'absolute', inset:0, transform:'rotate(-90deg)' }}>
        <circle cx="28" cy="28" r="22" fill="none" stroke={T.bg5} strokeWidth="4" />
        <circle cx="28" cy="28" r="22" fill="none" stroke={color} strokeWidth="4"
          strokeDasharray={`${2*Math.PI*22}`}
          strokeDashoffset={`${2*Math.PI*22*(1-score/100)}`}
          strokeLinecap="round" style={{ transition:'stroke-dashoffset .5s' }} />
      </svg>
      <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column',
        alignItems:'center', justifyContent:'center' }}>
        <div style={{ color, fontWeight:700, fontSize:14, lineHeight:1 }}>{score}</div>
        <div style={{ color:T.txS, fontSize:8 }}>балл</div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════
   PIPELINE PANEL
══════════════════════════════════════════════════ */
function PipelinePanel({ leads, setLeads }) {
  const [sel, setSel] = useState(null);
  const [viewStage, setViewStage] = useState('all');
  const selLead = leads.find(l => l.id === sel);

  const stageLeads = viewStage === 'all' ? leads : leads.filter(l => l.stage === viewStage);
  const activePotential = leads.filter(l => !['won','lost'].includes(l.stage))
    .reduce((sum, l) => sum + parseInt(l.budget?.replace(/\D/g,'') || 0), 0);

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
      {/* KPI row */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10 }}>
        {[
          { label:'Лидов в работе', value:leads.filter(l=>!['won','lost'].includes(l.stage)).length, color:T.info },
          { label:'Горячих', value:leads.filter(l=>l.score>=80&&!['won','lost'].includes(l.stage)).length, color:T.err },
          { label:'Потенциал', value:`${Math.round(activePotential/1000)}к ₽`, color:T.gL },
          { label:'Закрыто', value:leads.filter(l=>l.stage==='won').length, color:T.ok },
        ].map(k => (
          <Card key={k.label} style={{ background:T.bg4, padding:'12px 14px' }}>
            <div style={{ color:T.txS, fontSize:11, marginBottom:4 }}>{k.label}</div>
            <div style={{ color:k.color, fontWeight:700, fontSize:20 }}>{k.value}</div>
          </Card>
        ))}
      </div>

      {/* Stage filter */}
      <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
        <button onClick={() => setViewStage('all')} style={{
          padding:'5px 12px', borderRadius:20, fontSize:11, cursor:'pointer',
          background:viewStage==='all'?`${T.g}18`:'transparent',
          border:`1px solid ${viewStage==='all'?T.gB:T.bor}`, color:viewStage==='all'?T.gL:T.txS }}>
          Все ({leads.length})
        </button>
        {STAGES.map(s => {
          const cnt = leads.filter(l=>l.stage===s.id).length;
          return cnt > 0 ? (
            <button key={s.id} onClick={() => setViewStage(s.id)} style={{
              padding:'5px 12px', borderRadius:20, fontSize:11, cursor:'pointer',
              background:viewStage===s.id?`${s.color}18`:'transparent',
              border:`1px solid ${viewStage===s.id?s.color+'40':T.bor}`,
              color:viewStage===s.id?s.color:T.txS }}>
              {s.label} ({cnt})
            </button>
          ) : null;
        })}
      </div>

      {/* Lead cards */}
      <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
        {stageLeads.map(lead => {
          const stage = STAGES.find(s => s.id === lead.stage);
          return (
            <Card key={lead.id} onClick={() => setSel(sel===lead.id?null:lead.id)}
              style={{ background:T.bg4, cursor:'pointer', border:`1px solid ${sel===lead.id?T.gB:T.bor}` }}>
              <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                <ScoreRing score={lead.score} />
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
                    <span style={{ color:T.tx, fontWeight:600, fontSize:14 }}>{lead.company}</span>
                    {lead.urgent && <Badge color={T.err} small>СРОЧНО</Badge>}
                    <Badge color={T.purp} small>{lead.type}</Badge>
                  </div>
                  <div style={{ color:T.txS, fontSize:12, marginTop:2 }}>
                    {lead.contact} · 👥 {lead.guests} чел · 💰 {lead.budget}
                  </div>
                  <div style={{ color:T.txD, fontSize:11, marginTop:2 }}>{lead.notes}</div>
                </div>
                <div style={{ textAlign:'right', flexShrink:0 }}>
                  <Badge color={stage?.color || T.txS}>{stage?.label}</Badge>
                  <div style={{ color:T.txS, fontSize:11, marginTop:4 }}>{lead.date}</div>
                </div>
              </div>

              {sel === lead.id && (
                <div style={{ marginTop:12, paddingTop:12, borderTop:`1px solid ${T.borS}`, display:'flex', gap:8, flexWrap:'wrap' }}>
                  <div style={{ color:T.txS, fontSize:12, marginBottom:6, width:'100%' }}>Перевести на этап:</div>
                  {STAGES.filter(s=>s.id!==lead.stage).map(s => (
                    <button key={s.id} onClick={e => { e.stopPropagation(); setLeads(prev => prev.map(l => l.id===lead.id ? {...l, stage:s.id} : l)); }}
                      style={{ padding:'4px 10px', borderRadius:6, fontSize:11, cursor:'pointer',
                        background:`${s.color}12`, border:`1px solid ${s.color}30`, color:s.color }}>
                      → {s.label}
                    </button>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* Add lead button */}
      <Btn full color={T.g} onClick={() => {
        const newLead = { id:Date.now(), company:'Новый лид', contact:'—', type:'корпоратив',
          guests:0, budget:'—', stage:'new', score:50, date:new Date().toLocaleDateString('ru'), notes:'', urgent:false };
        setLeads(prev => [newLead, ...prev]);
        setSel(newLead.id);
      }}>+ Добавить лид</Btn>
    </div>
  );
}

/* ══════════════════════════════════════════════════
   QUALIFIER PANEL
══════════════════════════════════════════════════ */
function QualifierPanel({ leads, setLeads }) {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const qualify = async () => {
    if (!text.trim() || loading) return;
    setLoading(true); setResult(null);
    const data = await aiCall(SYS.qualify,
      [{ role:'user', content:`Квалифицируй этот B2B лид:\n\n${text}` }], true);
    setResult(data);
    setLoading(false);
  };

  const addToPipeline = () => {
    if (!result) return;
    const newLead = {
      id: Date.now(),
      company: text.split('\n')[0].substring(0,40) || 'Новый лид',
      contact: '—',
      type: result.type || 'корпоратив',
      guests: result.guests || 0,
      budget: result.budget_est || '—',
      stage: 'qualify',
      score: result.score || 50,
      date: new Date().toLocaleDateString('ru'),
      notes: result.next_action || '',
      urgent: result.urgency?.includes('срочно') || false,
    };
    setLeads(prev => [newLead, ...prev]);
    alert('Лид добавлен в пайплайн!');
  };

  const EXAMPLES = [
    'Добрый день! Нас 30 человек, хотим провести корпоратив в июле, желательно с ночёвкой и баней. Что у вас есть?',
    'Планируем свадьбу на 60 человек в сентябре. Нужна локация с фотозоной и возможностью банкета.',
    'Мы event-агентство, ищем нестандартные локации для тимбилдингов клиентов. Есть ли у вас комиссионная программа?',
    'Интересует аренда всего объекта на 2 дня в августе для арт-резиденции художников, 15 человек.',
  ];

  const gradeColor = g => g==='горячий'?T.err:g==='тёплый'?T.warn:T.info;

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
      <Card style={{ background:T.bg4 }}>
        <div style={{ color:T.info, fontSize:11, fontWeight:600, letterSpacing:0.5, marginBottom:10 }}>ВХОДЯЩИЙ ЗАПРОС</div>
        <Input value={text} onChange={e=>setText(e.target.value)} rows={4}
          placeholder="Вставьте текст запроса от клиента (переписка, звонок, email, форма заявки)..." />
        <div style={{ display:'flex', gap:8, marginTop:10, flexWrap:'wrap' }}>
          <Btn onClick={qualify} disabled={loading || !text.trim()} color={T.info}>
            {loading ? <><Spinner /> Анализирую...</> : '🎯 Квалифицировать лид'}
          </Btn>
          <Btn onClick={() => setText('')} small>Очистить</Btn>
        </div>
      </Card>

      {/* Quick examples */}
      <div>
        <div style={{ color:T.txS, fontSize:11, marginBottom:8 }}>Примеры для теста:</div>
        <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
          {EXAMPLES.map((ex, i) => (
            <button key={i} onClick={() => setText(ex)} style={{
              textAlign:'left', padding:'7px 12px', borderRadius:8, fontSize:12, cursor:'pointer',
              background:T.bg5, border:`1px solid ${T.bor}`, color:T.txS, lineHeight:1.4 }}>
              {ex.substring(0,80)}...
            </button>
          ))}
        </div>
      </div>

      {result && (
        <Card style={{ background:T.bg4 }} glow>
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16 }}>
            <ScoreRing score={result.score || 0} />
            <div>
              <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:4 }}>
                <Badge color={gradeColor(result.grade)}>{result.grade?.toUpperCase()}</Badge>
                <Badge color={T.purp}>{result.type}</Badge>
                <Badge color={T.teal}>{result.urgency}</Badge>
              </div>
              <div style={{ color:T.gL, fontWeight:600, fontSize:15 }}>{result.budget_est}</div>
              <div style={{ color:T.txS, fontSize:12 }}>👥 {result.guests} · {result.decision_maker === 'да' ? '✅ ЛПР' : '❓ ЛПР не подтверждён'}</div>
            </div>
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:12 }}>
            <div>
              <div style={{ color:T.txS, fontSize:11, marginBottom:6 }}>Боли клиента</div>
              {(result.pain_points || []).map((p,i) => (
                <div key={i} style={{ display:'flex', gap:6, marginBottom:4 }}>
                  <span style={{ color:T.err, fontSize:12 }}>•</span>
                  <span style={{ color:T.tx, fontSize:12 }}>{p}</span>
                </div>
              ))}
            </div>
            <div>
              <div style={{ color:T.txS, fontSize:11, marginBottom:6 }}>Наши УТП закрывают</div>
              {(result.utp_match || []).map((u,i) => (
                <div key={i} style={{ display:'flex', gap:6, marginBottom:4 }}>
                  <span style={{ color:T.ok, fontSize:12 }}>✓</span>
                  <span style={{ color:T.tx, fontSize:12 }}>{u}</span>
                </div>
              ))}
            </div>
          </div>

          {result.red_flags?.length > 0 && (
            <div style={{ background:`${T.err}08`, border:`1px solid ${T.err}20`, borderRadius:8, padding:'10px 12px', marginBottom:12 }}>
              <div style={{ color:T.err, fontSize:11, fontWeight:600, marginBottom:4 }}>⚠️ РИСКИ</div>
              {result.red_flags.map((f,i) => <div key={i} style={{ color:T.tx, fontSize:12 }}>{f}</div>)}
            </div>
          )}

          <div style={{ background:`${T.g}08`, border:`1px solid ${T.gB}`, borderRadius:8, padding:'10px 12px', marginBottom:12 }}>
            <div style={{ color:T.g, fontSize:11, fontWeight:600, marginBottom:4 }}>⚡ СЛЕДУЮЩИЙ ШАГ</div>
            <div style={{ color:T.tx, fontSize:13 }}>{result.next_action}</div>
          </div>

          {result.notes && <div style={{ color:T.txS, fontSize:12, marginBottom:12 }}>{result.notes}</div>}

          <Btn color={T.ok} onClick={addToPipeline}>+ Добавить в пайплайн</Btn>
        </Card>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════
   PROPOSAL PANEL
══════════════════════════════════════════════════ */
function ProposalPanel() {
  const [form, setForm] = useState({ company:'', contact:'', type:'корпоратив', guests:'', dates:'', budget:'', notes:'' });
  const [proposal, setProposal] = useState('');
  const [loading, setLoading] = useState(false);

  const gen = async () => {
    setLoading(true); setProposal('');
    const prompt = `Создай коммерческое предложение для B2B клиента:
Компания: ${form.company || 'ООО Рога и Копыта'}
Контакт: ${form.contact || 'Иван Иванович'}
Тип мероприятия: ${form.type}
Кол-во гостей: ${form.guests || '20'} чел
Предполагаемые даты: ${form.dates || 'июль 2026'}
Бюджет клиента: ${form.budget || 'не уточнён'}
Доп. пожелания: ${form.notes || 'стандартный формат'}`;
    const text = await aiCall(SYS.proposal, [{ role:'user', content:prompt }]);
    setProposal(text);
    setLoading(false);
  };

  const set = (k,v) => setForm(p => ({...p,[k]:v}));

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
      <Card style={{ background:T.bg4 }}>
        <div style={{ color:T.warn, fontSize:11, fontWeight:600, letterSpacing:0.5, marginBottom:14 }}>ДАННЫЕ ДЛЯ КП</div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:10 }}>
          <div><div style={{ color:T.txS, fontSize:11, marginBottom:4 }}>Компания</div><Input value={form.company} onChange={e=>set('company',e.target.value)} placeholder="ООО «Башнефть»" /></div>
          <div><div style={{ color:T.txS, fontSize:11, marginBottom:4 }}>Контактное лицо</div><Input value={form.contact} onChange={e=>set('contact',e.target.value)} placeholder="Гузель Ахметова" /></div>
          <div><div style={{ color:T.txS, fontSize:11, marginBottom:4 }}>Тип мероприятия</div><Select value={form.type} onChange={e=>set('type',e.target.value)} options={CLIENT_TYPES} /></div>
          <div><div style={{ color:T.txS, fontSize:11, marginBottom:4 }}>Кол-во гостей</div><Input value={form.guests} onChange={e=>set('guests',e.target.value)} placeholder="25" /></div>
          <div><div style={{ color:T.txS, fontSize:11, marginBottom:4 }}>Даты / период</div><Input value={form.dates} onChange={e=>set('dates',e.target.value)} placeholder="15-16 июля" /></div>
          <div><div style={{ color:T.txS, fontSize:11, marginBottom:4 }}>Бюджет клиента</div><Input value={form.budget} onChange={e=>set('budget',e.target.value)} placeholder="80 000 ₽ или «не уточнён»" /></div>
        </div>
        <div style={{ marginBottom:10 }}><div style={{ color:T.txS, fontSize:11, marginBottom:4 }}>Особые пожелания</div><Input value={form.notes} onChange={e=>set('notes',e.target.value)} rows={2} placeholder="Нужна баня, трансфер, фотограф..." /></div>
        <Btn onClick={gen} disabled={loading} color={T.warn}>
          {loading ? <><Spinner /> Генерирую КП...</> : '📄 Сгенерировать коммерческое предложение'}
        </Btn>
      </Card>

      {proposal && (
        <Card style={{ background:T.bg4 }} glow>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
            <Badge color={T.warn}>КП готово</Badge>
            <div style={{ display:'flex', gap:8 }}>
              <Btn small onClick={() => navigator.clipboard?.writeText(proposal)}>📋 Копировать</Btn>
              <Btn small onClick={() => setProposal('')}>🔄 Новое</Btn>
            </div>
          </div>
          <pre style={{ color:T.tx, fontSize:13, lineHeight:1.8, whiteSpace:'pre-wrap', margin:0, fontFamily:'inherit' }}>{proposal}</pre>
        </Card>
      )}

      {/* Pricing reference */}
      <Card style={{ background:T.bg4 }}>
        <div style={{ color:T.warn, fontSize:11, fontWeight:600, marginBottom:10 }}>💰 ПРАЙС-ЛИСТ B2B (для справки)</div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:8 }}>
          {[
            { label:'Весь объект (будни)', value:'55 000 ₽/сутки' },
            { label:'Весь объект (вых)', value:'85 000 ₽/сутки' },
            { label:'Праздники', value:'120 000 ₽/сутки' },
            { label:'Дневное событие', value:'35 000 ₽' },
            { label:'Баня-чан безлимит', value:'5 000 ₽' },
            { label:'Кейтеринг', value:'от 1 500 ₽/чел' },
            { label:'Мастер-класс', value:'2 500 ₽/чел' },
            { label:'Трансфер (20+ чел)', value:'от 8 000 ₽' },
          ].map(p => (
            <div key={p.label} style={{ display:'flex', justifyContent:'space-between', padding:'6px 0', borderBottom:`1px solid ${T.borS}` }}>
              <span style={{ color:T.txS, fontSize:12 }}>{p.label}</span>
              <span style={{ color:T.gL, fontSize:12, fontWeight:500 }}>{p.value}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ══════════════════════════════════════════════════
   SCRIPTS PANEL
══════════════════════════════════════════════════ */
function ScriptsPanel() {
  const [scriptType, setScriptType] = useState(SCRIPT_TYPES[0]);
  const [context, setContext] = useState('');
  const [script, setScript] = useState('');
  const [loading, setLoading] = useState(false);

  const gen = async () => {
    setLoading(true); setScript('');
    const prompt = `Создай скрипт: "${scriptType}".
${context ? `Контекст ситуации: ${context}` : 'Используй типичный сценарий для глэмпинга «Улей».'}`;
    const text = await aiCall(SYS.script, [{ role:'user', content:prompt }]);
    setScript(text);
    setLoading(false);
  };

  const OBJECTION_EXAMPLES = {
    'Возражение «дорого»': 'Клиент говорит: «Мы нашли базу в 2 раза дешевле»',
    'Возражение «подумаем»': 'Отправили КП 3 дня назад, клиент не отвечает',
    'Дожим до предоплаты': 'Устно согласились, но счёт не оплачивают 5 дней',
    'Реактивация (замолчали)': 'Клиент не отвечает 2 недели после КП',
  };

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
      <Card style={{ background:T.bg4 }}>
        <div style={{ color:T.purp, fontSize:11, fontWeight:600, letterSpacing:0.5, marginBottom:12 }}>ВЫБЕРИТЕ СИТУАЦИЮ</div>
        <div style={{ display:'flex', flexDirection:'column', gap:4, marginBottom:12 }}>
          {SCRIPT_TYPES.map(t => (
            <button key={t} onClick={() => { setScriptType(t); setContext(OBJECTION_EXAMPLES[t]||''); setScript(''); }} style={{
              textAlign:'left', padding:'9px 14px', borderRadius:8, fontSize:13, cursor:'pointer',
              background: scriptType===t ? `${T.purp}15` : T.bg5,
              border:`1px solid ${scriptType===t ? T.purp+'40' : T.bor}`,
              color: scriptType===t ? T.purp : T.tx, transition:'all .15s' }}>
              {t}
            </button>
          ))}
        </div>
        <div style={{ marginBottom:10 }}>
          <div style={{ color:T.txS, fontSize:11, marginBottom:4 }}>Контекст (необязательно, но улучшает скрипт)</div>
          <Input value={context} onChange={e=>setContext(e.target.value)} rows={2}
            placeholder="Что именно сказал клиент? Какая история сделки?" />
        </div>
        <Btn onClick={gen} disabled={loading} color={T.purp}>
          {loading ? <><Spinner /> Генерирую скрипт...</> : '📞 Сгенерировать скрипт'}
        </Btn>
      </Card>

      {script && (
        <Card style={{ background:T.bg4 }} glow>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:12 }}>
            <Badge color={T.purp}>{scriptType}</Badge>
            <Btn small onClick={() => navigator.clipboard?.writeText(script)}>📋 Копировать</Btn>
          </div>
          <pre style={{ color:T.tx, fontSize:13, lineHeight:1.8, whiteSpace:'pre-wrap', margin:0, fontFamily:'inherit' }}>{script}</pre>
        </Card>
      )}

      <Card style={{ background:T.bg4 }}>
        <div style={{ color:T.purp, fontSize:11, fontWeight:600, marginBottom:8 }}>ЗОЛОТЫЕ ПРАВИЛА B2B ПЕРЕГОВОРОВ</div>
        {[
          '⏱ Отвечать на запрос ≤ 5 минут — скорость = доверие',
          '💰 Называть цену ПОСЛЕ ценности, не до',
          '❓ 3 вопроса перед КП: дата, бюджет, кто принимает решение',
          '📅 Всегда закрывать на конкретный следующий шаг с датой',
          '🔄 5+ касаний — норма, не навязчивость',
          '⚠️ Скидка >10% → немедленно Регине',
        ].map((r,i) => (
          <div key={i} style={{ color:T.tx, fontSize:12, marginBottom:6, lineHeight:1.5 }}>{r}</div>
        ))}
      </Card>
    </div>
  );
}

/* ══════════════════════════════════════════════════
   FOLLOWUP PANEL
══════════════════════════════════════════════════ */
function FollowupPanel() {
  const [form, setForm] = useState({ contact:'', type:'корпоратив', stage:'КП отправлено', day:'D+1' });
  const [chain, setChain] = useState('');
  const [single, setSingle] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('chain');

  const DAYS = ['D+0','D+1','D+3','D+7','D+14'];

  const gen = async () => {
    setLoading(true); setChain(''); setSingle('');
    const prompt = mode === 'chain'
      ? `Создай полную follow-up цепочку (5 касаний: D+0, D+1, D+3, D+7, D+14) для:
Контакт: ${form.contact || 'Гузель Ахметова'}
Тип клиента: ${form.type}
Текущая стадия: ${form.stage}
Готовые тексты для каждого дня, указывай канал (email/WA/TG).`
      : `Создай одно follow-up сообщение для:
Контакт: ${form.contact || 'Гузель Ахметова'}
Тип клиента: ${form.type}
Стадия: ${form.stage}
День касания: ${form.day}
Готовый текст, канал, тема.`;
    const text = await aiCall(SYS.followup, [{ role:'user', content:prompt }]);
    mode === 'chain' ? setChain(text) : setSingle(text);
    setLoading(false);
  };

  const result = chain || single;
  const set = (k,v) => setForm(p=>({...p,[k]:v}));

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
      <div style={{ display:'flex', gap:8 }}>
        {[['chain','🔄 Полная цепочка (5 касаний)'],['single','✉️ Одно сообщение']].map(([m,l]) => (
          <button key={m} onClick={() => setMode(m)} style={{
            padding:'7px 16px', borderRadius:8, fontSize:12, cursor:'pointer',
            background:mode===m?`${T.teal}18`:'transparent',
            border:`1px solid ${mode===m?T.teal:T.bor}`, color:mode===m?T.teal:T.txS }}>
            {l}
          </button>
        ))}
      </div>

      <Card style={{ background:T.bg4 }}>
        <div style={{ color:T.teal, fontSize:11, fontWeight:600, letterSpacing:0.5, marginBottom:12 }}>ПАРАМЕТРЫ</div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:10 }}>
          <div><div style={{ color:T.txS, fontSize:11, marginBottom:4 }}>Имя контакта</div><Input value={form.contact} onChange={e=>set('contact',e.target.value)} placeholder="Гузель Ахметова" /></div>
          <div><div style={{ color:T.txS, fontSize:11, marginBottom:4 }}>Тип клиента</div><Select value={form.type} onChange={e=>set('type',e.target.value)} options={CLIENT_TYPES} /></div>
          <div><div style={{ color:T.txS, fontSize:11, marginBottom:4 }}>Стадия сделки</div>
            <Select value={form.stage} onChange={e=>set('stage',e.target.value)} options={['КП отправлено','Переговоры','Пауза','После встречи','Реактивация']} /></div>
          {mode === 'single' && (
            <div><div style={{ color:T.txS, fontSize:11, marginBottom:4 }}>День касания</div><Select value={form.day} onChange={e=>set('day',e.target.value)} options={DAYS} /></div>
          )}
        </div>
        <Btn onClick={gen} disabled={loading} color={T.teal}>
          {loading ? <><Spinner /> Генерирую...</> : mode==='chain'?'🔄 Создать цепочку':'✉️ Создать сообщение'}
        </Btn>
      </Card>

      {result && (
        <Card style={{ background:T.bg4 }} glow>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:12 }}>
            <Badge color={T.teal}>{mode==='chain'?'Цепочка 5 касаний':'Сообщение'}</Badge>
            <Btn small onClick={() => navigator.clipboard?.writeText(result)}>📋 Копировать</Btn>
          </div>
          <pre style={{ color:T.tx, fontSize:13, lineHeight:1.8, whiteSpace:'pre-wrap', margin:0, fontFamily:'inherit' }}>{result}</pre>
        </Card>
      )}

      {/* Visual timeline */}
      <Card style={{ background:T.bg4 }}>
        <div style={{ color:T.teal, fontSize:11, fontWeight:600, marginBottom:12 }}>📅 СТАНДАРТНАЯ ЦЕПОЧКА</div>
        {[
          { day:'D+0', action:'Уведомление об отправке КП', channel:'Email / WA', color:T.info },
          { day:'D+1', action:'Проверка получения + питч УТП', channel:'WA / TG', color:T.ok },
          { day:'D+3', action:'Ценностное письмо: кейс / фото', channel:'Email', color:T.warn },
          { day:'D+7', action:'Дедлайн: цены растут / места кончаются', channel:'WA', color:T.err },
          { day:'D+14', action:'Последний контакт + лёгкий выход', channel:'Email', color:T.txS },
        ].map((s,i) => (
          <div key={i} style={{ display:'flex', alignItems:'center', gap:12, marginBottom:8 }}>
            <div style={{ width:36, textAlign:'center', background:`${s.color}15`, border:`1px solid ${s.color}30`,
              borderRadius:6, padding:'3px 6px', fontSize:11, color:s.color, fontWeight:600, flexShrink:0 }}>{s.day}</div>
            <div style={{ flex:1 }}>
              <div style={{ color:T.tx, fontSize:12 }}>{s.action}</div>
              <div style={{ color:T.txS, fontSize:11 }}>{s.channel}</div>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

/* ══════════════════════════════════════════════════
   PARTNER PANEL
══════════════════════════════════════════════════ */
function PartnerPanel() {
  const [task, setTask] = useState('');
  const [partnerType, setPartnerType] = useState('туроператор');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const PARTNER_TYPES = ['туроператор', 'event-агентство', 'свадебное агентство', 'HR-директор', 'корпоративный организатор'];
  const TASKS = [
    'Первое письмо партнёру',
    'Питч партнёрской программы',
    'Шаблон агентского соглашения',
    'Аргументы для встречи с агентством',
    'Скрипт презентации объекта',
    'Ответ на вопрос о комиссии',
  ];

  const gen = async (taskOverride) => {
    const t = taskOverride || task;
    if (!t) return;
    setLoading(true); setResult('');
    const prompt = `Создай для типа партнёра «${partnerType}»:\n${t}`;
    const text = await aiCall(SYS.partner, [{ role:'user', content:prompt }]);
    setResult(text);
    setLoading(false);
  };

  const PARTNERS = [
    { name:'Уфа-Тур', type:'туроператор', deals:3, revenue:'165 000 ₽', status:'active' },
    { name:'ЭвентПро Уфа', type:'event-агентство', deals:1, revenue:'85 000 ₽', status:'active' },
    { name:'Свадьбы Башкортостана', type:'свадебное агентство', deals:0, revenue:'—', status:'new' },
  ];

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
      {/* Partner list */}
      <Card style={{ background:T.bg4 }}>
        <div style={{ color:T.rose, fontSize:11, fontWeight:600, marginBottom:12 }}>🤝 ТЕКУЩИЕ ПАРТНЁРЫ</div>
        {PARTNERS.map((p,i) => (
          <div key={i} style={{ display:'flex', alignItems:'center', gap:12, padding:'8px 0', borderBottom:`1px solid ${T.borS}` }}>
            <div style={{ width:36, height:36, borderRadius:8, background:`${T.rose}15`, display:'flex', alignItems:'center', justifyContent:'center', color:T.rose, fontWeight:700, fontSize:14, flexShrink:0 }}>
              {p.name[0]}
            </div>
            <div style={{ flex:1 }}>
              <div style={{ color:T.tx, fontWeight:500, fontSize:13 }}>{p.name}</div>
              <div style={{ color:T.txS, fontSize:11 }}>{p.type} · {p.deals} сделок · {p.revenue}</div>
            </div>
            <Badge color={p.status==='active'?T.ok:T.info}>{p.status==='active'?'Активен':'Новый'}</Badge>
          </div>
        ))}
        <div style={{ marginTop:10, padding:'10px 12px', background:`${T.g}08`, border:`1px solid ${T.gB}`, borderRadius:8 }}>
          <span style={{ color:T.gL, fontWeight:600, fontSize:13 }}>Агентское вознаграждение: 10% </span>
          <span style={{ color:T.txS, fontSize:12 }}>от суммы сделки, выплата за 5 дней</span>
        </div>
      </Card>

      {/* Generator */}
      <Card style={{ background:T.bg4 }}>
        <div style={{ color:T.rose, fontSize:11, fontWeight:600, letterSpacing:0.5, marginBottom:12 }}>ГЕНЕРАТОР ПАРТНЁРСКИХ МАТЕРИАЛОВ</div>
        <div style={{ marginBottom:10 }}>
          <div style={{ color:T.txS, fontSize:11, marginBottom:4 }}>Тип партнёра</div>
          <Select value={partnerType} onChange={e=>setPartnerType(e.target.value)} options={PARTNER_TYPES} />
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:4, marginBottom:10 }}>
          {TASKS.map(t => (
            <button key={t} onClick={() => { setTask(t); gen(t); }} style={{
              textAlign:'left', padding:'8px 12px', borderRadius:8, fontSize:12, cursor:'pointer',
              background: task===t ? `${T.rose}15` : T.bg5,
              border:`1px solid ${task===t?T.rose+'40':T.bor}`, color:task===t?T.rose:T.txS }}>
              {t}
            </button>
          ))}
        </div>
        <div style={{ marginBottom:10 }}>
          <Input value={task} onChange={e=>setTask(e.target.value)} placeholder="Или свой запрос..." />
        </div>
        <Btn onClick={() => gen()} disabled={loading||!task} color={T.rose}>
          {loading ? <><Spinner /> Генерирую...</> : '🤝 Создать материал'}
        </Btn>
      </Card>

      {result && (
        <Card style={{ background:T.bg4 }} glow>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:12 }}>
            <Badge color={T.rose}>{task}</Badge>
            <Btn small onClick={() => navigator.clipboard?.writeText(result)}>📋 Копировать</Btn>
          </div>
          <pre style={{ color:T.tx, fontSize:13, lineHeight:1.8, whiteSpace:'pre-wrap', margin:0, fontFamily:'inherit' }}>{result}</pre>
        </Card>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════
   DIRECTOR PANEL
══════════════════════════════════════════════════ */
function DirectorPanel({ leads }) {
  const [report, setReport] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [lLoading, setLLoading] = useState(false);

  const genReport = async () => {
    setLoading(true); setReport('');
    const stats = {
      total: leads.length,
      active: leads.filter(l=>!['won','lost'].includes(l.stage)).length,
      hot: leads.filter(l=>l.score>=80).length,
      won: leads.filter(l=>l.stage==='won').length,
      byStage: STAGES.map(s => ({ stage:s.label, count:leads.filter(l=>l.stage===s.id).length })),
    };
    const text = await aiCall(SYS.director,
      [{ role:'user', content:`Сформируй B2B отчёт по данным пайплайна:\n${JSON.stringify(stats,null,2)}\n\nДата: ${new Date().toLocaleDateString('ru-RU')}. Добавь стратегические рекомендации.` }]);
    setReport(text);
    setLoading(false);
  };

  const ask = async () => {
    if (!question.trim() || lLoading) return;
    setLLoading(true); setAnswer('');
    const text = await aiCall(SYS.director, [{ role:'user', content:question }]);
    setAnswer(text);
    setLLoading(false);
  };

  const STRATEGIES = [
    { label:'Пик-сезон (май-авг)', value:'Поднять цены на 20%, ограниченная доступность создаёт срочность', color:T.ok },
    { label:'Корпоративы', value:'Цикл продаж 2-4 нед. Фокус: HR-директора и event-агентства', color:T.info },
    { label:'Свадьбы', value:'High-ticket, бронируют за 6-12 мес. Нужны фото-кейсы', color:T.rose },
    { label:'Туроператоры', value:'Объём >3 брони/мес → приоритетная бронь + повышенная комиссия', color:T.purp },
  ];

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
      <div style={{ display:'flex', gap:10 }}>
        <Btn onClick={genReport} disabled={loading} color={T.ok}>
          {loading ? <><Spinner /> Формирую...</> : '📊 Сформировать отчёт'}
        </Btn>
      </div>

      {report && (
        <Card style={{ background:T.bg4 }} glow>
          <pre style={{ color:T.tx, fontSize:13, lineHeight:1.8, whiteSpace:'pre-wrap', margin:0, fontFamily:'inherit' }}>{report}</pre>
        </Card>
      )}

      <Card style={{ background:T.bg4 }}>
        <div style={{ color:T.ok, fontSize:11, fontWeight:600, marginBottom:12 }}>🎯 СТРАТЕГИЧЕСКИЕ ПРИОРИТЕТЫ</div>
        {STRATEGIES.map(s => (
          <div key={s.label} style={{ marginBottom:10, padding:'10px 12px', borderRadius:8, background:`${s.color}08`, border:`1px solid ${s.color}20` }}>
            <div style={{ color:s.color, fontSize:12, fontWeight:600, marginBottom:3 }}>{s.label}</div>
            <div style={{ color:T.tx, fontSize:12 }}>{s.value}</div>
          </div>
        ))}
      </Card>

      <Card style={{ background:T.bg4 }}>
        <div style={{ color:T.ok, fontSize:11, fontWeight:600, marginBottom:8 }}>💡 СПРОСИТЬ B2B-ДИРЕКТОРА</div>
        <div style={{ display:'flex', gap:8, marginBottom:10 }}>
          <Input value={question} onChange={e=>setQuestion(e.target.value)}
            placeholder="Как увеличить конверсию КП→договор? Что делать с замолчавшим клиентом?..." />
          <Btn onClick={ask} disabled={lLoading||!question.trim()} color={T.ok}>
            {lLoading ? <Spinner /> : '→'}
          </Btn>
        </div>
        {[
          'Как увеличить средний чек B2B?',
          'Что делать если клиент говорит «дорого»?',
          'Как выстроить работу с туроператорами?',
          'Какие мероприятия продаются лучше всего?',
        ].map(q => (
          <button key={q} onClick={() => setQuestion(q)} style={{
            display:'block', width:'100%', textAlign:'left', padding:'6px 10px', marginBottom:4,
            borderRadius:6, fontSize:12, cursor:'pointer', background:T.bg5, border:`1px solid ${T.bor}`, color:T.txS }}>
            {q}
          </button>
        ))}
        {answer && (
          <div style={{ marginTop:12, paddingTop:12, borderTop:`1px solid ${T.borS}` }}>
            <pre style={{ color:T.tx, fontSize:13, lineHeight:1.7, whiteSpace:'pre-wrap', margin:0, fontFamily:'inherit' }}>{answer}</pre>
          </div>
        )}
      </Card>
    </div>
  );
}

/* ══════════════════════════════════════════════════
   MAIN APP
══════════════════════════════════════════════════ */
export default function UleyB2B() {
  const [active, setActive] = useState('pipeline');
  const [leads, setLeads] = useState(INIT_LEADS);

  const hotCount = leads.filter(l => l.score >= 80 && !['won','lost'].includes(l.stage)).length;
  const activeAgent = AGENTS_B2B.find(a => a.id === active);

  const PANELS = {
    pipeline: <PipelinePanel leads={leads} setLeads={setLeads} />,
    qualify:  <QualifierPanel leads={leads} setLeads={setLeads} />,
    proposal: <ProposalPanel />,
    script:   <ScriptsPanel />,
    followup: <FollowupPanel />,
    partner:  <PartnerPanel />,
    director: <DirectorPanel leads={leads} />,
  };

  return (
    <div style={{ display:'flex', height:'100vh', background:T.bg0, color:T.tx, fontFamily:'system-ui, sans-serif', overflow:'hidden' }}>
      <style>{`
        @keyframes spin { to { transform:rotate(360deg); } }
        ::-webkit-scrollbar { width:4px; } ::-webkit-scrollbar-track { background:transparent; }
        ::-webkit-scrollbar-thumb { background:${T.bor}; border-radius:4px; }
        * { box-sizing:border-box; }
      `}</style>

      {/* SIDEBAR */}
      <div style={{ width:224, background:T.bg1, borderRight:`1px solid ${T.bor}`, display:'flex', flexDirection:'column', flexShrink:0 }}>
        {/* Logo */}
        <div style={{ padding:'18px 16px 14px', borderBottom:`1px solid ${T.borS}` }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ width:34, height:34, background:`${T.g}20`, border:`1px solid ${T.gB}`, borderRadius:8,
              display:'flex', alignItems:'center', justifyContent:'center', fontSize:16 }}>🐝</div>
            <div>
              <div style={{ color:T.gL, fontWeight:700, fontSize:14, letterSpacing:0.5 }}>УЛЕЙ · B2B</div>
              <div style={{ color:T.txS, fontSize:10 }}>Отдел продаж · Корпораты</div>
            </div>
          </div>
          {hotCount > 0 && (
            <div style={{ marginTop:10, padding:'6px 10px', background:`${T.err}10`, border:`1px solid ${T.err}25`, borderRadius:6,
              display:'flex', alignItems:'center', gap:6 }}>
              <Dot color={T.err} pulse />
              <span style={{ color:T.err, fontSize:11, fontWeight:500 }}>{hotCount} горячих лида</span>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex:1, padding:'8px', overflowY:'auto' }}>
          <div style={{ color:T.txD, fontSize:10, letterSpacing:1.5, textTransform:'uppercase', padding:'8px 8px 4px' }}>Модули</div>
          {AGENTS_B2B.map(a => (
            <button key={a.id} onClick={() => setActive(a.id)} style={{
              display:'flex', alignItems:'center', gap:10, width:'100%', textAlign:'left',
              padding:'9px 10px', borderRadius:8, marginBottom:2, cursor:'pointer',
              background: active===a.id ? `${a.color}14` : 'transparent',
              border:`1px solid ${active===a.id ? a.color+'30' : 'transparent'}`, transition:'all .15s' }}>
              <span style={{ fontSize:14, flexShrink:0 }}>{a.icon}</span>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ color:active===a.id?a.color:T.tx, fontSize:12, fontWeight:active===a.id?500:400 }}>{a.label}</div>
                <div style={{ color:T.txS, fontSize:10, marginTop:1 }}>{a.desc}</div>
              </div>
            </button>
          ))}
        </nav>

        {/* Bottom */}
        <div style={{ padding:'12px 14px', borderTop:`1px solid ${T.borS}` }}>
          <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:3 }}>
            <Dot color={T.ok} pulse />
            <span style={{ color:T.txS, fontSize:11 }}>7 агентов активны · 24/7</span>
          </div>
          <div style={{ color:T.txD, fontSize:10 }}>Эскалация: Регина @Regsi81</div>
          <div style={{ color:T.txD, fontSize:10 }}>Порог эскалации: >200 000 ₽</div>
        </div>
      </div>

      {/* MAIN */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>
        {/* Header */}
        <div style={{ padding:'14px 24px', borderBottom:`1px solid ${T.borS}`, display:'flex', alignItems:'center', gap:12, flexShrink:0 }}>
          <span style={{ fontSize:18 }}>{activeAgent?.icon}</span>
          <div>
            <div style={{ color:T.tx, fontWeight:600, fontSize:15 }}>{activeAgent?.label}</div>
            <div style={{ color:T.txS, fontSize:12 }}>{activeAgent?.desc}</div>
          </div>
          <div style={{ marginLeft:'auto', display:'flex', gap:10 }}>
            {[
              { label:'Лидов', value:leads.filter(l=>!['won','lost'].includes(l.stage)).length, color:T.info },
              { label:'Горячих', value:leads.filter(l=>l.score>=80).length, color:T.err },
              { label:'Закрыто', value:`${leads.filter(l=>l.stage==='won').length}`, color:T.ok },
              { label:'Конверсия', value:`${Math.round(leads.filter(l=>l.stage==='won').length/Math.max(leads.length,1)*100)}%`, color:T.gL },
            ].map(s => (
              <div key={s.label} style={{ background:T.bg3, border:`1px solid ${T.bor}`, borderRadius:8, padding:'6px 14px', textAlign:'center' }}>
                <div style={{ color:T.txS, fontSize:10 }}>{s.label}</div>
                <div style={{ color:s.color, fontWeight:700, fontSize:14 }}>{s.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div style={{ flex:1, overflowY:'auto', padding:'20px 24px' }}>
          {PANELS[active]}
        </div>
      </div>
    </div>
  );
}
