/**
 * Original CÍVITA character illustrations. No remote images or character art.
 * Portraits and full-body figures share the same head, palette and wardrobe.
 * The artwork is deliberately drawn as layered SVG, so it remains crisp on
 * small mobile screens and can express the live emotional state of a person.
 */
export const appearanceProfiles = Object.freeze({
  dante:     {face:'square',hair:'sidepart',beard:'stubble',outfit:'blazer',trousers:'#39414b',accent:'#c0b294',shoulders:1.06,posture:-1,eyes:'#4a3429',brows:'straight',detail:'watch'},
  rafael:    {face:'oval',hair:'waves',beard:'light',outfit:'cardigan',trousers:'#55534b',accent:'#ece4cc',shoulders:.98,posture:2,eyes:'#735c3d',brows:'soft',detail:'bracelet'},
  leo:       {face:'long',hair:'undercut',beard:'none',outfit:'overshirt',trousers:'#3b4049',accent:'#e6d6c4',shoulders:.93,posture:-3,eyes:'#3f302a',brows:'lifted',detail:'hoop'},
  otavio:    {face:'square',hair:'crop',beard:'trimmed',outfit:'workshirt',trousers:'#404550',accent:'#aeb7bc',shoulders:1.04,posture:0,eyes:'#4c4035',brows:'straight',detail:'square-glasses'},
  caio:      {face:'square',hair:'quiff',beard:'none',outfit:'polo',trousers:'#4d4235',accent:'#e0ba79',shoulders:1.12,posture:-2,eyes:'#493b29',brows:'strong',detail:'watch'},
  samuel:    {face:'long',hair:'short-curls',beard:'full',outfit:'linen',trousers:'#4c464b',accent:'#d7c3a5',shoulders:.96,posture:3,eyes:'#352a25',brows:'soft',detail:'round-glasses'},
  bruno:     {face:'round',hair:'curls',beard:'light',outfit:'camp-shirt',trousers:'#b29c7a',accent:'#e5d7b7',shoulders:1.03,posture:-3,eyes:'#765336',brows:'lifted',detail:'beads'},
  henrique:  {face:'long',hair:'neat',beard:'none',outfit:'waistcoat',trousers:'#3b4654',accent:'#ced5cf',shoulders:.94,posture:1,eyes:'#69725e',brows:'straight',detail:'square-glasses'},
  gabriel:   {face:'round',hair:'fringe',beard:'none',outfit:'hoodie',trousers:'#495c69',accent:'#d9e1d6',shoulders:.90,posture:3,eyes:'#493b32',brows:'soft',detail:'backpack'},
  miguel:    {face:'oval',hair:'temples',beard:'moustache',outfit:'henley',trousers:'#4c4b42',accent:'#c2b58f',shoulders:1.03,posture:1,eyes:'#392d25',brows:'strong',detail:'watch'},
  helena:    {face:'diamond',hair:'shoulder-waves',beard:'none',outfit:'blazer',trousers:'#403b4d',accent:'#ead8b8',shoulders:.98,posture:-1,eyes:'#60402b',brows:'strong',detail:'gold-studs'},
  bianca:    {face:'heart',hair:'long-waves',beard:'none',outfit:'wrap',trousers:'#64434d',accent:'#d3ac79',shoulders:.93,posture:-3,eyes:'#4b302c',brows:'lifted',detail:'gold-hoops'},
  marina:    {face:'oval',hair:'low-bun',beard:'none',outfit:'collared',trousers:'#3d4b55',accent:'#e2dfd0',shoulders:.94,posture:0,eyes:'#5b5549',brows:'straight',detail:'slim-glasses'},
  sofia:     {face:'round',hair:'natural-curls',beard:'none',outfit:'long-cardigan',trousers:'#baa68b',accent:'#f0dfc1',shoulders:.96,posture:2,eyes:'#3c3028',brows:'soft',detail:'pendant'},
  iris:      {face:'diamond',hair:'pixie',beard:'none',outfit:'utility',trousers:'#474650',accent:'#c0b8ce',shoulders:.91,posture:-2,eyes:'#4b4648',brows:'lifted',detail:'ear-cuff'},
  valentina: {face:'diamond',hair:'ponytail',beard:'none',outfit:'blazer',trousers:'#554235',accent:'#302f35',shoulders:.97,posture:-1,eyes:'#66503b',brows:'strong',detail:'angular-earrings'},
  clara:     {face:'oval',hair:'bob',beard:'none',outfit:'collarless',trousers:'#3d4c4f',accent:'#e7d9bf',shoulders:.95,posture:1,eyes:'#5d4437',brows:'soft',detail:'pearls'},
  nina:      {face:'heart',hair:'curly-bob',beard:'none',outfit:'field-jacket',trousers:'#3d5050',accent:'#242f32',shoulders:.90,posture:2,eyes:'#42372b',brows:'straight',detail:'round-glasses'},
  yasmin:    {face:'square',hair:'braided-bun',beard:'none',outfit:'vest',trousers:'#4c4b36',accent:'#eee6cf',shoulders:1.01,posture:-1,eyes:'#312722',brows:'strong',detail:'silver-studs'},
  luiza:     {face:'long',hair:'copper-waves',beard:'none',outfit:'dress',trousers:'#5d4b5a',accent:'#d1a175',shoulders:.92,posture:3,eyes:'#78734f',brows:'soft',detail:'art-earrings',freckles:true}
});

const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const color = (value, fallback) => /^#[a-f\d]{6}$/i.test(value || '') ? value : fallback;
const mix = (a, b, amount) => {
  const first = a.slice(1).match(/../g).map(x => parseInt(x, 16));
  const second = b.slice(1).match(/../g).map(x => parseInt(x, 16));
  return '#' + first.map((v, i) => Math.round(v + (second[i] - v) * amount).toString(16).padStart(2, '0')).join('');
};
const paths = {
  oval:'M42 43 C41 29 49 23 60 23 C72 23 80 31 78 45 L76 60 C74 70 68 77 60 78 C51 77 45 69 43 60Z',
  square:'M41 43 C40 29 49 23 60 23 C72 23 81 30 79 45 L77 63 L70 74 Q60 81 50 74 L43 63Z',
  round:'M40 43 C39 29 49 23 60 23 C73 23 82 32 80 47 L78 61 Q74 77 60 78 Q45 76 41 61Z',
  heart:'M41 42 C39 28 49 22 60 23 C73 22 82 31 79 45 L75 61 Q69 72 60 79 Q51 73 45 62Z',
  long:'M43 43 C42 29 49 23 60 23 C71 23 78 30 77 44 L75 63 Q72 78 60 80 Q48 78 45 63Z',
  diamond:'M43 41 C42 29 49 23 60 23 C71 23 78 29 77 41 L80 53 L74 65 Q68 76 60 78 Q51 76 46 66 L40 53Z'
};
let instance = 0;

function palette(persona) {
  const skin = color(persona.look?.skin, '#b78366');
  const hair = color(persona.look?.hair, '#302b28');
  const shirt = color(persona.look?.shirt, '#708b83');
  return {skin, hair, shirt, skinLight:mix(skin,'#ffe9c5',.27), skinShade:mix(skin,'#452c30',.27), hairLight:mix(hair,'#c1aa88',.28), clothShade:mix(shirt,'#17232c',.38), clothLight:mix(shirt,'#eee1ce',.16)};
}

function hairBack(p, c) {
  const {hair, hairLight} = c;
  const style = p.hair;
  let shape = '';
  if (['long-waves','copper-waves'].includes(style)) shape = `<path d="M39 35 Q38 18 60 17 Q85 17 83 47 L86 69 Q79 79 88 91 L83 114 L69 117 L61 98 L45 117 L32 112 Q37 99 32 88 Q40 75 35 64Z"/><path d="M39 54 Q48 69 40 94 M79 45 Q73 70 81 98" class="hair-strand"/>`;
  if (style === 'shoulder-waves') shape = `<path d="M36 43 Q31 20 57 17 Q84 15 85 42 L82 63 Q89 83 80 99 L66 95 L57 83 L46 98 L33 93 Q38 80 34 66Z"/><path d="M36 52 Q42 72 37 88 M81 48 Q74 71 80 88" class="hair-strand"/>`;
  if (['bob','curly-bob'].includes(style)) shape = `<path d="M37 43 Q33 20 57 18 Q83 15 84 44 L82 80 Q70 89 60 82 Q49 91 35 80Z"/>`;
  if (style === 'natural-curls') shape = `<path d="M34 44 C22 39 30 24 39 25 C36 12 53 12 59 18 C68 10 83 16 81 25 C95 23 95 43 87 49 C99 58 90 69 86 69 C96 81 86 96 77 91 Q60 106 43 92 C29 101 21 84 30 75 C19 66 25 51 34 50Z"/>`;
  if (style === 'ponytail') shape = `<path d="M77 29 Q94 20 94 43 Q91 58 98 75 Q102 92 89 107 Q93 85 84 72 Q77 57 80 45Z"/><path d="M87 40 Q84 63 92 83" class="hair-strand"/>`;
  if (style === 'low-bun') shape = `<ellipse cx="79" cy="63" rx="13" ry="12"/><path d="M73 56 Q88 59 78 72 M75 57 Q87 66 75 71" class="hair-strand"/>`;
  if (style === 'braided-bun') shape = `<ellipse cx="64" cy="18" rx="18" ry="13"/><path d="M48 17 Q63 7 76 18 M49 23 Q64 12 79 23 M56 8 Q68 19 62 30 M66 6 Q79 19 71 28" class="hair-strand"/>`;
  return `<g fill="${hair}" stroke="${hairLight}" stroke-width=".8">${shape}</g>`;
}

function hairFront(p, c) {
  const {hair, hairLight} = c;
  const hairline = {
    sidepart:'M41 48 Q36 38 41 27 Q50 17 64 20 Q80 17 81 34 L78 49 L75 35 Q67 36 62 29 Q54 39 44 36Z',
    waves:'M41 47 Q34 40 40 29 Q35 24 44 22 Q48 12 57 20 Q63 12 70 20 Q82 17 82 29 Q87 35 78 49 L75 36 Q69 40 62 31 Q51 40 44 36Z',
    undercut:'M41 46 L39 30 Q43 23 49 22 Q48 15 58 18 Q68 8 76 17 Q86 15 83 28 L77 40 L74 31 Q62 37 48 30 L44 47Z',
    crop:'M41 45 L40 32 Q42 21 59 21 Q78 20 80 33 L78 47 L75 35 Q59 31 45 35 L44 47Z',
    quiff:'M41 47 L39 32 Q40 25 47 23 Q44 16 51 14 Q62 9 76 18 Q87 23 79 36 L76 48 L74 34 Q61 33 50 29 L45 34 L44 48Z',
    'short-curls':'M42 47 Q36 41 40 32 C32 28 41 19 46 23 C44 12 57 16 59 20 C63 11 73 17 72 22 C85 16 85 31 79 33 L78 47 L74 35 Q62 35 48 34 L45 48Z',
    curls:'M40 49 L38 36 C29 31 39 20 45 23 C41 12 52 11 57 19 C60 8 76 13 73 21 C86 13 90 27 81 31 Q85 39 78 49 L75 36 Q67 42 61 33 Q52 40 45 35Z',
    neat:'M42 46 L40 32 Q43 23 59 20 Q77 18 80 31 L78 48 L75 34 Q60 38 48 30 L45 37 L44 48Z',
    fringe:'M41 48 Q34 40 39 27 L47 23 L45 17 L56 20 L66 14 L70 21 L80 21 L79 29 L84 35 L78 48 L74 35 L67 41 L62 32 L54 40 L48 33 L44 49Z',
    temples:'M41 47 L39 34 Q40 24 52 22 Q64 18 76 25 L81 33 L78 47 L75 36 Q59 31 45 36 L44 48Z',
    'shoulder-waves':'M37 46 Q33 29 45 22 Q59 13 74 23 Q86 28 82 49 L76 48 Q77 32 63 29 Q57 44 43 45 L41 58Z',
    'long-waves':'M37 50 Q34 27 47 22 Q62 13 77 25 Q86 32 81 56 L77 58 L75 40 Q63 37 60 28 Q54 41 44 43 L42 64 L36 65Z',
    'low-bun':'M41 50 Q34 28 46 22 Q59 15 74 23 Q84 29 79 51 L75 46 L75 35 Q60 38 49 29 L43 45Z',
    'natural-curls':'M36 52 C28 49 33 37 39 36 C32 27 42 20 47 24 C45 14 57 16 61 23 C66 14 79 18 76 28 C88 23 90 38 82 42 C89 49 81 56 77 51 L74 39 Q66 44 60 34 Q52 42 46 37 L43 53Z',
    pixie:'M41 48 Q34 34 44 25 L43 18 L55 22 Q68 9 80 23 Q88 28 79 43 L72 49 L74 33 L65 42 L60 35 L48 39 L44 49Z',
    ponytail:'M41 49 Q33 27 47 21 Q64 14 77 26 Q84 35 79 50 L75 47 L74 35 Q61 36 47 29 L44 47Z',
    bob:'M38 53 Q33 30 46 22 Q61 15 75 25 Q84 32 81 58 L77 75 L74 72 L75 40 Q63 39 59 27 Q52 41 43 42 L42 73 L37 77Z',
    'curly-bob':'M37 55 C26 46 35 35 40 36 C32 25 45 18 51 23 C54 12 67 17 68 23 C81 16 87 29 81 36 C92 43 82 54 80 56 L81 75 L75 79 L74 48 Q65 45 61 32 Q54 45 45 42 L44 77 L35 78Z',
    'braided-bun':'M41 49 Q36 31 46 24 Q62 17 75 27 Q82 35 79 49 L75 45 L75 35 Q61 34 46 31 L44 48Z',
    'copper-waves':'M37 52 Q33 29 46 22 Q58 14 75 24 Q86 32 81 56 L77 64 L75 43 L70 41 L67 32 L60 39 L54 33 L45 43 L43 65 L37 69Z'
  };
  const strands = ['crop','temples','neat','sidepart','ponytail','low-bun','braided-bun'].includes(p.hair)
    ? `<path d="M45 30 Q57 21 72 27 M46 33 Q60 26 75 30 M50 24 Q60 20 68 24"/>`
    : `<path d="M44 28 Q51 21 57 27 M62 23 Q72 20 77 29 M43 38 Q47 31 51 34"/>`;
  let extra = '';
  if (['crop','temples'].includes(p.hair)) extra += `<path d="M41 35 L45 34 L44 49 L42 48Z M76 34 L79 36 L78 48 L76 48Z" fill="#b1aaa1" opacity=".55"/>`;
  if (p.hair === 'braided-bun') extra += `<g stroke="${hairLight}" opacity=".7" stroke-width="1.1"><path d="M47 27 Q51 36 46 44 M53 24 Q57 32 51 36 M60 23 Q65 31 61 34 M67 25 Q73 30 69 34 M74 29 Q79 35 77 44"/></g>`;
  return `<g fill="${hair}"><path d="${hairline[p.hair] || hairline.sidepart}"/><g fill="none" stroke="${hairLight}" stroke-width=".8" opacity=".48" stroke-linecap="round">${strands}</g>${extra}</g>`;
}

function head(persona, p, c, id, expression) {
  const happy = expression === 'warm', tense = expression === 'tense', tired = expression === 'tired';
  const {skin, skinShade, hair} = c;
  const browY = p.brows === 'lifted' ? 43 : p.brows === 'strong' ? 44 : 45;
  const browTilt = tense ? 2 : p.brows === 'lifted' ? -1.8 : p.brows === 'soft' ? -.5 : 0;
  const eyes = p.eyes;
  const lids = tired ? 1.7 : 0;
  const mouth = happy ? 'M52 66 Q60 72 68 65' : tense ? 'M53 69 Q60 66 67 69' : 'M54 67 Q60 69 66 67';
  let beard = '';
  if (['stubble','trimmed','full'].includes(p.beard)) beard = `<path d="M44 56 Q48 65 52 63 Q60 68 68 62 L76 56 L74 68 Q69 79 60 79 Q50 77 46 68Z" fill="${hair}" opacity="${p.beard === 'full' ? '.9' : p.beard === 'trimmed' ? '.65' : '.25'}"/><path d="M52 64 Q60 61 68 64" fill="none" stroke="${hair}" stroke-width="${p.beard === 'full' ? '3' : '1.8'}" opacity=".75"/>`;
  if (p.beard === 'light') beard = `<path d="M46 64 Q60 82 74 63" fill="none" stroke="${hair}" stroke-width="1.4" opacity=".25" stroke-dasharray=".5 1.5"/>`;
  if (p.beard === 'moustache') beard = `<path d="M52 64 Q57 61 60 64 Q64 61 68 64 L66 66 Q60 64 54 66Z" fill="${hair}" opacity=".85"/>`;
  let glasses = '';
  if (['round-glasses','square-glasses','slim-glasses'].includes(p.detail)) {
    const round = p.detail === 'round-glasses';
    const style = `fill="#c6d9d2" fill-opacity=".10" stroke="${p.detail === 'slim-glasses' ? '#81786a' : '#343a3b'}" stroke-width="${p.detail === 'slim-glasses' ? '.9' : '1.3'}"`;
    glasses = `<g ${style}>${round ? '<circle cx="50.5" cy="51" r="7"/><circle cx="69.5" cy="51" r="7"/>' : '<rect x="43" y="46" width="15" height="10" rx="2.6"/><rect x="62" y="46" width="15" height="10" rx="2.6"/>'}<path d="M58 50 Q60 48 62 50 M43 49 L40 47 M77 49 L80 47" fill="none"/></g>`;
  }
  let earrings = '';
  if (['gold-hoops','hoop'].includes(p.detail)) earrings = `<ellipse cx="${p.detail === 'hoop' ? '41' : '80'}" cy="60" rx="${p.detail === 'hoop' ? '2.1' : '3'}" ry="${p.detail === 'hoop' ? '3.2' : '5'}" fill="none" stroke="#d9b575" stroke-width="1.2"/>${p.detail === 'gold-hoops' ? '<ellipse cx="40" cy="60" rx="3" ry="5" fill="none" stroke="#d9b575" stroke-width="1.2"/>' : ''}`;
  if (['gold-studs','silver-studs','pearls'].includes(p.detail)) earrings = `<g fill="${p.detail === 'gold-studs' ? '#ddbc78' : p.detail === 'silver-studs' ? '#c0d1d0' : '#f1e6d0'}" stroke="#7e7867" stroke-width=".4"><circle cx="40.5" cy="58.5" r="1.8"/><circle cx="79.5" cy="58.5" r="1.8"/></g>`;
  if (p.detail === 'angular-earrings') earrings = '<g fill="none" stroke="#d8b47b" stroke-width="1.2"><path d="M39 58 L36 65 L42 65Z M80 58 L77 65 L83 65Z"/></g>';
  if (p.detail === 'art-earrings') earrings = '<g fill="#c69a71"><path d="M40 59 Q36 63 40 69 Q45 63 40 59Z"/><circle cx="80" cy="63" r="3"/></g>';
  if (p.detail === 'ear-cuff') earrings = '<path d="M80 49 Q83 51 80 54" fill="none" stroke="#c4cbd0" stroke-width="1.4"/>';
  return `<g class="human-head">
    <ellipse cx="41.5" cy="53" rx="4.3" ry="7.2" fill="${skin}"/><ellipse cx="78.5" cy="53" rx="4.3" ry="7.2" fill="${skinShade}"/>
    <path d="M40 50 Q43 47 43 56 M79 50 Q77 49 78 56" fill="none" stroke="${skinShade}" stroke-width="1"/>
    <path d="${paths[p.face]}" fill="url(#${id}-skin)" stroke="${skinShade}" stroke-width=".6"/>
    <path d="M43 54 Q44 69 60 78 Q52 76 47 65Z" fill="${skinShade}" opacity=".18"/>
    <ellipse cx="48" cy="59" rx="5.5" ry="3.5" fill="#b86e5b" opacity=".10"/><ellipse cx="72" cy="59" rx="5.5" ry="3.5" fill="#a55f51" opacity=".12"/>
    <g class="human-brows" fill="none" stroke="${hair}" stroke-width="${p.brows === 'strong' ? '2' : '1.5'}" stroke-linecap="round"><path d="M45 ${browY} Q50 ${browY-2} 55 ${browY+browTilt}"/><path d="M65 ${browY+browTilt} Q70 ${browY-2} 75 ${browY}"/></g>
    <g class="human-eyes"><path d="M45 ${51+lids} Q50 47 55 ${51+lids} Q50 54 45 ${51+lids} M65 ${51+lids} Q70 47 75 ${51+lids} Q70 54 65 ${51+lids}" fill="#e2d4bc"/>
    <g fill="${eyes}"><ellipse cx="50.4" cy="50.8" rx="1.9" ry="2"/><ellipse cx="69.6" cy="50.8" rx="1.9" ry="2"/></g><g fill="#22282a"><circle cx="50.5" cy="50.8" r="1"/><circle cx="69.5" cy="50.8" r="1"/></g><g fill="#f5efdb" opacity=".8"><circle cx="50" cy="50.2" r=".5"/><circle cx="69" cy="50.2" r=".5"/></g><path d="M45 51 Q50 47 55 51 M65 51 Q70 47 75 51" fill="none" stroke="${mix(hair,skin,.35)}" stroke-width=".85"/></g>
    <path d="M59 51 L56.8 59 Q60 62 63.3 59" fill="none" stroke="${skinShade}" stroke-width=".85" stroke-linecap="round"/><path d="M59.5 53 L60.7 59" stroke="${c.skinLight}" stroke-width=".8"/><path d="M56 60 L57.5 60 M63 60 L64 60" stroke="${mix(skinShade,'#462a28',.2)}" stroke-width=".8"/>
    ${beard}<path class="human-mouth" d="${mouth}" fill="none" stroke="${mix(skin,'#7b3f42',.58)}" stroke-width="${persona.gender === 'F' ? '1.6' : '1.25'}" stroke-linecap="round"/><path d="M57 72 Q60 73 63 72" stroke="${c.skinLight}" stroke-width=".9" fill="none" opacity=".6"/>
    ${persona.age >= 38 ? `<g stroke="${skinShade}" stroke-width=".65" fill="none" opacity=".55"><path d="M43 54 L40.5 55 M77 54 L79.5 55 M49 61 Q48 64 49 65 M71 61 Q73 64 72 65 M51 39 Q60 37 69 39"/></g>` : ''}
    ${p.freckles ? '<g fill="#9a634d" opacity=".65"><circle cx="48" cy="57" r=".6"/><circle cx="51" cy="58" r=".65"/><circle cx="45" cy="58" r=".5"/><circle cx="69" cy="57" r=".6"/><circle cx="73" cy="58" r=".5"/><circle cx="76" cy="57" r=".65"/><circle cx="57" cy="57" r=".5"/><circle cx="64" cy="57" r=".5"/></g>' : ''}
    ${hairFront(p,c)}${earrings}${glasses}
  </g>`;
}

function body(persona, p, c, id) {
  const {skin,skinShade,shirt,clothShade,clothLight} = c;
  const female = persona.gender === 'F';
  const blazer = ['blazer','collarless','cardigan','long-cardigan','overshirt','utility','field-jacket','waistcoat','vest'].includes(p.outfit);
  const shortSleeve = ['polo','camp-shirt','wrap'].includes(p.outfit);
  const dress = p.outfit === 'dress';
  const open = ['blazer','cardigan','long-cardigan','overshirt','utility','field-jacket','waistcoat','vest','collarless'].includes(p.outfit);
  const wide = 22*p.shoulders;
  const left = 60-wide, right = 60+wide;
  const belt = dress ? 129 : 147;
  let detail = '';
  if (['blazer','collarless'].includes(p.outfit)) detail += `<path d="M50 87 L43 99 L54 105 L51 120 L58 132 M70 87 L77 99 L66 105 L69 120 L62 132" fill="none" stroke="${clothLight}" stroke-width="1.4"/><path d="M42 129 L51 130 M69 130 L79 129" stroke="${clothShade}" stroke-width="1.5"/>`;
  if (['linen','workshirt','collared','henley','camp-shirt'].includes(p.outfit)) detail += `<path d="M52 86 L48 93 L57 100 L60 91 L63 100 L73 93 L68 86 M60 92 L60 144" fill="none" stroke="${clothShade}" stroke-width="1.1"/><g fill="${p.accent}">${[104,117,130,142].map(y=>`<circle cx="62" cy="${y}" r=".9"/>`).join('')}</g>`;
  if (['workshirt','utility','field-jacket','vest'].includes(p.outfit)) detail += `<path d="M41 108 L53 108 L53 119 L41 118Z M67 108 L79 108 L79 118 L67 119Z" fill="${clothShade}" opacity=".5"/><path d="M41 108 L47 112 L53 108 M67 108 L73 112 L79 108" fill="none" stroke="${clothLight}" stroke-width=".8"/>`;
  if (p.outfit === 'overshirt') detail += `<g stroke="${p.accent}" opacity=".75" stroke-width="2"><path d="M53 104 L67 104 M53 112 L67 112 M53 120 L67 120 M53 128 L67 128"/></g><path d="M41 111 L50 111 L50 119 L41 119" stroke="${clothLight}" fill="none"/>`;
  if (p.outfit === 'polo') detail += `<path d="M50 85 L46 91 L55 98 L60 89 L65 98 L74 91 L70 85 M60 94 L60 109" fill="${clothShade}" stroke="${clothLight}" stroke-width=".8"/><circle cx="62" cy="102" r="1" fill="${p.accent}"/><path d="M71 105 L76 105" stroke="${p.accent}" stroke-width="1.4"/>`;
  if (p.outfit === 'hoodie') detail += `<path d="M47 85 Q42 98 55 104 L60 96 L65 104 Q78 98 73 85" fill="${clothShade}" stroke="${clothLight}" stroke-width="1"/><path d="M54 99 L53 121 M66 99 L67 119 M47 130 L73 130 L77 143 L43 143Z" fill="none" stroke="${clothLight}" stroke-width="1"/><circle cx="53" cy="121" r="1.3" fill="${p.accent}"/><circle cx="67" cy="119" r="1.3" fill="${p.accent}"/>`;
  if (p.outfit === 'wrap') detail += `<path d="M49 87 L70 118 L50 142 M70 88 L50 114 L76 136" fill="none" stroke="${clothLight}" stroke-width="1.3"/><path d="M43 131 Q60 136 77 130" fill="none" stroke="${p.accent}" stroke-width="3"/><path d="M75 132 Q83 135 79 140 L73 134 L79 148" fill="none" stroke="${p.accent}" stroke-width="1.6"/>`;
  if (p.outfit === 'dress') detail += `<path d="M49 86 Q60 99 72 86 M41 128 Q60 133 79 128 M49 133 L45 175 M61 134 L61 177 M73 133 L79 174" fill="none" stroke="${clothLight}" stroke-width="1"/><path d="M43 128 L78 130" stroke="${p.accent}" stroke-width="3"/>`;
  if (p.outfit === 'camp-shirt') detail += `<g fill="none" stroke="${p.accent}" stroke-width=".9" opacity=".6"><path d="M44 108 Q51 103 48 119 Q43 114 44 108 M71 115 Q79 112 75 126 Q69 122 71 115 M47 130 Q54 124 52 138"/></g>`;
  if (p.detail === 'backpack') detail += `<path d="M40 88 Q44 106 44 127 M79 88 Q76 106 76 126" fill="none" stroke="#394a51" stroke-width="3.5"/><path d="M42 103 L46 103 M74 103 L78 103" stroke="${p.accent}" stroke-width="1.5"/>`;
  if (p.detail === 'pendant') detail += `<path d="M49 87 Q60 111 71 87" stroke="${p.accent}" fill="none" stroke-width=".9"/><ellipse cx="60" cy="103" rx="2.2" ry="3.2" fill="${p.accent}"/>`;
  if (p.detail === 'beads') detail += `<path d="M49 88 Q60 103 71 88" fill="none" stroke="${p.accent}" stroke-width="2" stroke-dasharray="1.5 2.5"/>`;
  const skirt = female && p.outfit === 'wrap';
  return `<g class="human-body" style="--posture:${p.posture}deg">
    <g class="human-legs" fill="${p.trousers}"><path class="human-leg human-leg-left" d="M44 142 L60 147 L58 194 L54 243 L42 243 L43 197 L40 169Z"/><path class="human-leg human-leg-right" d="M60 147 L76 142 L80 169 L77 199 L79 243 L66 243 L62 195Z"/><g fill="none" stroke="${mix(p.trousers,'#17212a',.35)}" stroke-width="1.4"><path d="M47 162 L48 194 L47 232 M71 162 L71 195 L73 233"/></g><path d="M44 145 Q59 153 76 145" fill="none" stroke="${mix(p.trousers,'#e1d9c4',.2)}" stroke-width="1"/></g>
    <g class="human-shoes" fill="${['gabriel','iris','bruno','leo'].includes(persona.id) ? '#d0c9b6' : '#393631'}"><path d="M42 237 L54 237 L55 249 Q48 255 34 252 L35 248Z"/><path d="M66 237 L78 237 L86 248 L85 252 Q72 255 65 249Z"/><path d="M35 252 L54 252 M66 252 L85 252" stroke="#252a2b" stroke-width="2"/><path d="M43 244 L51 244 M70 244 L78 244" stroke="#e7dfc9" stroke-width=".8" opacity=".6"/></g>
    ${skirt ? `<path d="M43 137 Q60 145 77 137 L83 185 Q60 192 38 184Z" fill="${p.trousers}"/><path d="M57 149 L54 185 M75 152 L78 182" stroke="${mix(p.trousers,'#242b34',.3)}" fill="none"/>` : ''}
    <g class="human-arm human-arm-left"><path d="M${left+2} 88 Q${left-8} 91 ${left-9} 108 L${left-8} 134 L${left-5} 159 Q${left-7} 168 ${left-2} 171 Q${left+4} 171 ${left+3} 163 L${left+4} 156 L${left+2} 130 L${left+6} 108Z" fill="url(#${id}-skin)" stroke="${skinShade}" stroke-width=".6"/><path d="M${left} 159 L${left+1} 167 M${left-3} 160 L${left-2} 168" stroke="${skinShade}" stroke-width=".55" fill="none"/><path d="M${left+1} 87 Q${left-8} 90 ${left-9} 105 L${left-7} ${shortSleeve?116:143} Q${left-1} ${shortSleeve?120:146} ${left+4} ${shortSleeve?116:142} L${left+7} 105Z" fill="${clothShade}" stroke="${clothLight}" stroke-width=".5"/><path d="M${left-7} ${shortSleeve?113:140} L${left+3} ${shortSleeve?114:141}" stroke="${clothLight}" stroke-width="1" opacity=".65"/></g>
    <g class="human-arm human-arm-right"><path d="M${right-2} 88 Q${right+8} 91 ${right+9} 108 L${right+7} 135 L${right+4} 159 Q${right+7} 168 ${right+1} 171 Q${right-4} 171 ${right-3} 163 L${right-4} 156 L${right-2} 130 L${right-6} 108Z" fill="url(#${id}-skin)" stroke="${skinShade}" stroke-width=".6"/><path d="M${right} 159 L${right-1} 167 M${right+3} 160 L${right+2} 168" stroke="${skinShade}" stroke-width=".55" fill="none"/><path d="M${right-1} 87 Q${right+8} 90 ${right+9} 105 L${right+7} ${shortSleeve?116:143} Q${right+1} ${shortSleeve?120:146} ${right-4} ${shortSleeve?116:142} L${right-7} 105Z" fill="url(#${id}-cloth)" stroke="${clothShade}" stroke-width=".5"/><path d="M${right-3} ${shortSleeve?114:141} L${right+7} ${shortSleeve?113:140}" stroke="${clothLight}" stroke-width="1" opacity=".65"/></g>
    ${p.detail === 'watch' ? `<rect x="${left-7}" y="150" width="11" height="4" rx="1" fill="#4c4e4a"/><circle cx="${left-2}" cy="152" r="3.3" fill="#d4c29f" stroke="#555b56" stroke-width=".8"/>` : ''}
    ${p.detail === 'bracelet' ? `<path d="M${right-3} 152 L${right+7} 153" stroke="#ad8667" stroke-width="2.5"/>` : ''}
    <path d="M51 68 L69 68 L70 87 Q60 97 50 87Z" fill="url(#${id}-skin)"/><path d="M51 70 Q60 82 69 70 L69 77 Q60 84 51 78Z" fill="${skinShade}" opacity=".55"/>
    <path d="M${left+4} 86 Q49 83 50 83 Q60 93 70 83 Q${right-8} 83 ${right-4} 86 L${right} 101 L${female?right-4:right-2} 126 L${right-2} ${dress?174:149} Q60 ${dress?185:154} ${left+2} ${dress?174:149} L${female?left+4:left+2} 126 L${left} 101Z" fill="url(#${id}-cloth)" stroke="${clothShade}" stroke-width=".8"/>
    ${open ? `<path d="M51 85 Q60 92 69 85 L66 ${p.outfit==='long-cardigan'?160:147} L54 ${p.outfit==='long-cardigan'?160:147}Z" fill="${p.accent}"/><path d="M51 86 L54 144 M69 86 L66 144" stroke="${clothShade}" stroke-width="1"/>` : ''}
    ${p.outfit === 'long-cardigan' ? `<path d="M${left+2} 133 L54 139 L53 179 L${left-1} 174Z M66 139 L${right-2} 133 L${right+1} 174 L67 179Z" fill="${shirt}" stroke="${clothShade}" stroke-width=".7"/>` : ''}
    <path d="M${left+5} 111 Q${left+9} 120 ${left+6} 129 M${right-5} 112 Q${right-9} 124 ${right-6} 131" stroke="${clothShade}" stroke-width="1" fill="none" opacity=".6"/>
    ${detail}
    ${!dress && !skirt ? `<path d="M${left+3} ${belt} Q60 ${belt+5} ${right-3} ${belt}" fill="none" stroke="${mix(p.trousers,'#19282e',.4)}" stroke-width="2.4"/><rect x="57" y="${belt-1}" width="6" height="4" rx=".6" fill="none" stroke="${p.accent}" stroke-width=".8"/>` : ''}
  </g>`;
}

function expressionFor(state) {
  if (Number(state.energy ?? 80) < 28) return 'tired';
  if (Number(state.stress ?? 0) > 65 || Number(state.mood ?? 60) < 34) return 'tense';
  if (Number(state.mood ?? 60) > 69) return 'warm';
  return 'calm';
}

/** Stable visual identity for regression checks and accessibility tooling. */
export function appearanceSignature(id) {
  const p = appearanceProfiles[id];
  return p ? [p.face,p.hair,p.beard,p.outfit,p.detail,p.shoulders,p.posture].join(':') : 'unknown';
}

/**
 * @param {object} persona Existing CÍVITA persona, including original look palette.
 * @param {'avatar'|'portrait'|'sprite'} variant
 * @param {object} state Live actor state. No secret/personality text enters markup.
 */
export function avatarMarkup(persona, variant='avatar', state={}) {
  const safeVariant = ['avatar','portrait','sprite'].includes(variant) ? variant : 'avatar';
  const p = appearanceProfiles[persona.id] || appearanceProfiles.rafael;
  const c = palette(persona);
  const id = `civita-person-${++instance}`;
  const expression = expressionFor(state);
  const viewBox = safeVariant === 'sprite' ? '16 3 88 257' : safeVariant === 'portrait' ? '10 7 100 126' : '20 12 80 87';
  const speaking = Boolean(state.speaking), listening = Boolean(state.listening), walking = Boolean(state.walking);
  const mode = [speaking?'is-speaking':'',listening?'is-listening':'',walking?'is-walking':''].filter(Boolean).join(' ');
  const facing = state.facing === 'left' ? 'left' : 'right';
  const wrapper = safeVariant === 'sprite' ? 'human-sprite' : safeVariant === 'portrait' ? 'portrait human-portrait' : 'avatar human-avatar';
  const defs = `<defs><linearGradient id="${id}-skin" x1="0" y1="0" x2="1" y2=".6"><stop stop-color="${c.skinLight}"/><stop offset=".5" stop-color="${c.skin}"/><stop offset="1" stop-color="${c.skinShade}"/></linearGradient><linearGradient id="${id}-cloth" x1="0" y1="0" x2="1" y2=".4"><stop stop-color="${c.clothLight}"/><stop offset=".52" stop-color="${c.shirt}"/><stop offset="1" stop-color="${c.clothShade}"/></linearGradient><radialGradient id="${id}-back"><stop stop-color="${mix(c.shirt,'#d8c6a8',.3)}"/><stop offset="1" stop-color="${mix(c.shirt,'#18252c',.68)}"/></radialGradient></defs>`;
  const backdrop = safeVariant === 'sprite' ? '<ellipse class="human-ground" cx="60" cy="254" rx="23" ry="5" fill="#0b1c20" opacity=".30"/>' : `<path d="M0 0H120V264H0Z" fill="url(#${id}-back)"/><circle cx="62" cy="52" r="47" fill="#eee7ca" opacity=".055"/><path d="M8 118 Q58 82 114 110" stroke="#f5e6c9" stroke-opacity=".12" fill="none"/>`;
  return `<span class="${wrapper} ${mode}" data-appearance="${escapeHTML(persona.id)}" data-expression="${expression}" data-facing="${facing}" role="img" aria-label="${escapeHTML(persona.name)} — ${expression==='warm'?'expressão acolhedora':expression==='tense'?'sob tensão':expression==='tired'?'cansaço':'expressão tranquila'}" style="--person-accent:${c.shirt}"><svg class="human-figure" viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${defs}${backdrop}<g class="human-person">${hairBack(p,c)}${body(persona,p,c,id)}${head(persona,p,c,id,expression)}</g></svg>${safeVariant === 'sprite' ? `<span class="sprite-name">${escapeHTML(persona.name.split(' ')[0])}</span>` : ''}</span>`;
}
