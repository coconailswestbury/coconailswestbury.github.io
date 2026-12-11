import { watchHoliday } from './holidays.js';

const $ = selector => document.querySelector(selector);
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const groups = {
  'Natural nails': {
    manicure: ['Manicure', '£18', 'Shaping and cuticle care for your natural nails, without colour.'],
    polish: ['Manicure with polish', '£25', 'A classic manicure finished with regular polish. Allow time for your nails to dry before leaving the salon.'],
    gel: ['Gel manicure', '£33', 'Shape and cuticle care with a glossy, cured gel finish. For colour alone, choose Shellac on hands.'],
    builder: ['BIAB builder gel', '£35', 'A layer of builder gel strengthens your natural nails without adding length. For extensions, choose BIAB with Shellac.'],
    hands: ['Shellac on hands', '£25', 'Glossy Shellac colour on your natural nails. Choose a gel manicure if you’d like full manicure care too.'],
    kids: ['Kids’ nail polish', 'From £8', 'Regular polish on short natural nails.']
  },
  'Extensions': {
    acrylic: ['Acrylic with polish', '£37 full set · £30 infill', 'Sculpted acrylic extensions finished with regular nail polish.'],
    shellac: ['Acrylic with Shellac', '£37 full set · £30 infill', 'Acrylic length and structure finished with glossy Shellac.'],
    powder: ['Colour powder', '£37 full set · £30 infill', 'Pigmented acrylic powder for colour built into your extensions.'],
    ombre: ['Ombré powder', '£40 full set · £33 infill', 'A soft blend of two acrylic powders, fading from blush at the base to your chosen tip colour.'],
    biab: ['BIAB with Shellac', '£45 full set · £40 infill', 'Builder gel extensions with a glossy Shellac top colour.']
  },
  'Pedicures & toes': {
    pedicure: ['Pedicure with polish', '£37', 'Foot and cuticle care, shaping and regular polish on your toes. Bring open-toed shoes to protect your polish.'],
    pedigel: ['Pedicure with Shellac', '£37', 'A pedicure with the high-shine, cured finish of Shellac.'],
    toes: ['Shellac on toes', '£25', 'Cured gel colour applied to your natural toenails, without a full pedicure.'],
    toeAcrylic: ['Acrylic toes with Shellac', '£40 full set · £35 infill', 'An acrylic overlay to even the shape of your toenails, finished with Shellac.'],
    bigToes: ['Two big toe extensions', '£10 full set · £8 infill', 'Extensions on both big toes to restore a uniform edge.']
  },
  'Nail art & extras': {
    french: ['French tips', '£5 add-on', 'A sheer pink base with a crisp, curved smile line. Ask for white tips alongside your manicure or extensions.'],
    chrome: ['Chrome', '£7 add-on', 'A reflective powder buffed over gel colour for a metallic, mirror-like finish.'],
    gems: ['Diamonds × 10', '£5 add-on', 'Ten crystals to place across your set or group together on accent nails.'],
    art: ['Nail art', 'Priced by design', 'Hand-painted details tailored to your set. Send us a photo of your idea before booking so we can advise on price and timing.'],
    length: ['Extra length', 'From £5 extra', 'Add length to your chosen extensions. The final price depends on the length you choose.'],
    removal: ['Removal', '£10–£15', 'Removal of your existing set to reveal the natural nail. £5 extra when booked with a new set.']
  }
};
const services = Object.assign({}, ...Object.values(groups));
const featured = { french: 'gold-french', builder: 'builder', gel: 'pastel', art: 'berry' };
$('#featured').innerHTML = Object.entries(featured).map(([id, image]) => {
  const [name, price] = services[id];
  return `<button class="card" data-service="${id}">
    <span class="card-image"><img src="images/${image}.webp" alt="" loading="lazy"></span>
    <span class="card-title">${name}${icon('out')}</span><span class="card-price">${price}</span></button>`;
}).join('');
$('#treatments').innerHTML = Object.entries(groups).map(([group, items]) => `
  <div><h3>${group}</h3>${Object.entries(items).map(([id, [name, price]]) => `
    <button class="service" data-service="${id}"><span>${name}</span><span>${price}</span>${icon('out')}</button>`).join('')}
  </div>`).join('');

// Only the consent decision is essential. No identifiers or third-party scripts.
function cookie(name) {
  return document.cookie.split('; ').find(entry => entry.startsWith(`${name}=`))?.split('=')[1];
}
function store(name, value) {
  const age = value ? 15552000 : 0;
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${name}=${value}; Max-Age=${age}; Path=/; SameSite=Lax${secure}`;
}
const privacy = $('#privacy');
const notice = $('#notice');
notice.hidden = ['essential', 'all'].includes(cookie('coco_consent'));
for (const button of document.querySelectorAll('.settings')) {
  button.onclick = () => {
    const choice = cookie('coco_consent');
    $('#decision').textContent = choice === 'all' ? 'Current choice: all cookies.' : choice === 'essential' ? 'Current choice: essential only.' : 'Optional cookies are currently off.';
    privacy.showModal();
  };
}
for (const button of document.querySelectorAll('[data-consent]')) {
  button.onclick = () => {
    const choice = button.dataset.consent;
    store('coco_consent', choice);
    store('coco_saved', choice === 'all' ? [...saved].join('.') : '');
    privacy.close();
    notice.hidden = true;
  };
}

const saved = new Set();
if (cookie('coco_consent') === 'all') {
  for (const id of cookie('coco_saved')?.split('.') || []) {
    if (Object.hasOwn(services, id)) saved.add(id);
  }
}
const category = $('#category');
for (const name of Object.keys(groups)) category.add(new Option(name, name));
category.add(new Option('Saved services', 'saved'));

function filterServices(value) {
  category.value = value;
  $('#empty').hidden = value !== 'saved' || saved.size > 0;
  for (const section of $('#treatments').children) {
    const match = value === 'all' || section.querySelector('h3').textContent === value;
    let visible = false;
    for (const button of section.querySelectorAll('button')) {
      button.hidden = !match && !(value === 'saved' && saved.has(button.dataset.service));
      if (!button.hidden) visible = true;
    }
    section.hidden = !visible;
  }
}
category.onchange = () => filterServices(category.value);
$('#saved').onclick = () => {
  filterServices('saved');
  $('#prices').scrollIntoView();
  category.focus({ preventScroll: true });
};
$('#empty button').onclick = $('.section-heading a[href="#prices"]').onclick = () => filterServices('all');

const treatment = $('#treatment');
function updateSaved() {
  $('#saved span').hidden = !saved.size;
  $('#saved span').textContent = saved.size;
  $('#saved').setAttribute('aria-label', `Saved services (${saved.size})`);
  const selected = saved.has(treatment.dataset.service);
  $('#save').setAttribute('aria-pressed', selected);
  $('#save span').textContent = selected ? 'Saved to favourites' : 'Save service';
}
updateSaved();
$('#save').onclick = () => {
  const id = treatment.dataset.service;
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  if (cookie('coco_consent') === 'all') store('coco_saved', [...saved].join('.'));
  updateSaved();
};
treatment.onclose = () => filterServices(category.value);

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-service]');
  if (!button) return;
  const id = button.dataset.service;
  const [name, price, description] = services[id];
  treatment.dataset.service = id;
  $('#service-group').textContent = Object.keys(groups).find(group => Object.hasOwn(groups[group], id));
  $('#service-title').textContent = name;
  $('#price').textContent = price;
  $('#description').textContent = description;
  updateSaved();
  treatment.showModal();
});
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
}

const menu = $('#menu');
function setMenu(open) {
  $('#navigation').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
const links = [...document.querySelectorAll('nav a')];
const sections = links.map(a => $(a.hash));
 let activeLink = 0;
function highlight() {
  const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const current = bottom ? links.length - 1 : sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .32);
   if (current === activeLink) return;
   links[activeLink].removeAttribute('aria-current');
   links[current].setAttribute('aria-current', 'location');
   activeLink = current;
}
addEventListener('scroll', highlight, { passive: true });
highlight();

const looks = {
  'pink-french': ['Pink French tips', 'french'],
  blush: ['Blush builder gel', 'builder'],
  milky: ['Milky white gel', 'gel'],
  'ruby-gold': ['Ruby & gold', 'art'],
  champagne: ['Champagne shimmer', 'art'],
  berry: ['Berry blossoms', 'art'],
  daisies: ['Hand-painted daisies', 'art'],
  pastel: ['Pastel gels', 'gel'],
  coral: ['Coral tips', 'art'],
  midnight: ['Midnight motifs', 'art']
};
const collections = {
  everyday: ['The COCO collection', 'beautiful nails.', 'pink-french'],
  christmas: ['The Christmas edit', 'festive nails.', 'ruby-gold'],
  'new-year': ['The New Year edit', 'party nails.', 'champagne'],
  valentine: ['Valentine’s Day', 'romance.', 'berry'],
  'mothering-sunday': ['Mother’s Day', 'little luxuries.', 'blush'],
  easter: ['The Easter edit', 'soft pastels.', 'pastel'],
  'may-day': ['Early May bank holiday', 'spring nails.', 'daisies'],
  spring: ['Spring bank holiday', 'floral nails.', 'daisies'],
  summer: ['Summer bank holiday', 'summer nails.', 'coral'],
  halloween: ['The Halloween edit', 'dark details.', 'midnight'],
  bonfire: ['Bonfire Night', 'golden glints.', 'champagne']
};
let slides, slide;
function changeLook(step) {
  slide = (slide + step + slides.length) % slides.length;
  const image = slides[slide];
  const [name, service] = looks[image];
  const current = $('.editorial img.active');
  const next = $('.editorial img:not(.active)');
  next.src = `images/${image}.webp`;
  next.alt = name;
  current.classList.remove('active');
  current.setAttribute('aria-hidden', 'true');
  next.classList.add('active');
  next.removeAttribute('aria-hidden');
  $('#look').dataset.service = service;
  $('#look span').textContent = name;
}
watchHoliday(theme => {
  document.documentElement.dataset.theme = theme;
  const [label, title, cover] = collections[theme];
  $('#collection').textContent = label;
  $('h1 em').textContent = title;
  slides = [...new Set([cover, 'pink-french', 'blush', 'milky'])].slice(0, 3);
  slide = 0;
  changeLook(0);
});
$('.hero .prev').onclick = () => changeLook(-1);
$('.hero .next').onclick = () => changeLook(1);
let start;
$('.editorial').onpointerdown = event => {
  if (event.isPrimary) start = event.clientX;
};
$('.editorial').onpointerup = event => {
  if (!event.isPrimary || start == null) return;
  const distance = start - event.clientX;
  if (Math.abs(distance) > 45) changeLook(Math.sign(distance));
  start = null;
};
$('.editorial').onpointercancel = () => { start = null; };

const gallery = [
  ['516909896_122118581504904185_238291418243953329', 'Daisies and bees on blush nails'],
  ['572950817_122142118754904185_2293135404968656564', 'Burgundy bows and polka dots'],
  ['517577320_122119447304904185_8839505591727231652', 'Blue floral French tips'],
  ['571199822_122141718536904185_2483038961226329819', 'Fine white webs on French tips'],
  ['571464641_122142054428904185_8309493053144050500', 'Berry nail art with gold accents'],
  ['518294436_122119447292904185_4995142707491767431', 'Leopard print tips'],
  ['523940263_122123117834904185_4672126852385572817', 'Cobalt starfish on square nails'],
  ['524692089_122123285636904185_2790712746015936890', 'Coral tips and floral accents'],
  ['514343925_122126158496904185_2268886236753183282', 'Sky blue nails with flowers'],
  ['519394004_122124529820904185_4738536895164390152', 'Pink starfish design'],
  ['522031900_122123117876904185_3720944128903947961', 'Blue and white beach nails'],
  ['518393064_122119447364904185_7940494664703184179', 'Blue bows and flowers'],
  ['523775000_122123284274904185_6357312730805719729', 'Orange square extensions'],
  ['524599777_122123284286904185_5303746222207050719', 'Coral French nail art'],
  ['524913584_122123880032904185_6509877203928948791', 'Purple and white extensions'],
  ['525690326_122123880026904185_8222122023280963100', 'Red blossoms on pink nails'],
  ['526536820_122124855146904185_3374837438132483255', 'Pink almond manicure'],
  ['531431892_122127367292904185_2886065386110213876', 'Baby blue and pink set'],
  ['534321986_122128443368904185_639285592483338915', 'Purple floral tips'],
  ['560437476_122138568902904185_2526546299295100006', 'Halloween nail art'],
  ['561908412_122139511988904185_5566054901234011220', 'Red, black and white nails'],
  ['574611098_122142118760904185_2422877069256566829', 'Red and white dotted nails'],
  ['583280440_122144611322904185_6712391120996042235', 'Colourful character nail art'],
  ['583293903_122144611334904185_561510822878230222', 'Multicolour autumn set']
];
const photos = $('#photos');
const lightbox = $('#lightbox');
let photo = 0;
function showPhoto(index) {
  photo = (index + gallery.length) % gallery.length;
  const [file, alt] = gallery[photo];
  $('#lightbox img').src = `images/${file}_n.jpg`;
  $('#lightbox img').alt = alt;
  if (!lightbox.open) lightbox.showModal();
}
gallery.forEach(([file, alt], index) => {
  const button = document.createElement('button');
  button.innerHTML = `<img src="images/${file}_n.jpg" alt="${alt}" loading="lazy">`;
  button.onclick = () => showPhoto(index);
  photos.append(button);
});
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function scrollPhotos(step) {
  const max = photos.scrollWidth - photos.clientWidth;
  let left = photos.scrollLeft + step * photos.clientWidth;
  if (step > 0 && photos.scrollLeft >= max - 1) left = 0;
  if (step < 0 && photos.scrollLeft <= 1) left = max;
  photos.scrollTo({ left, behavior: reduced.matches ? 'instant' : 'smooth' });
}
$('#gallery .prev').onclick = () => scrollPhotos(-1);
$('#gallery .next').onclick = () => scrollPhotos(1);
$('#lightbox .prev').onclick = () => showPhoto(photo - 1);
$('#lightbox .next').onclick = () => showPhoto(photo + 1);
lightbox.onkeydown = event => {
  if (event.key === 'ArrowLeft') showPhoto(photo - 1);
  if (event.key === 'ArrowRight') showPhoto(photo + 1);
};

$('#message').onclick = () => $('#enquiry').showModal();
$('#enquiry form').onsubmit = async event => {
  event.preventDefault();
  const form = event.target;
  const submit = form.querySelector('button');
  const status = form.querySelector('[role=status]');
  const params = Object.fromEntries(new FormData(form));
  const send = template => fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ service_id: 'service_zuzylkk', template_id: template, user_id: 'CIeSM1bZigYzYkUL0', template_params: params })
  });
  submit.disabled = true;
  status.textContent = 'Sending…';
  try {
    const result = await send('template_3bltklw');
    if (!result.ok) throw new Error(result.statusText);
    form.reset();
    status.textContent = 'Message sent to COCO.';
    // EmailJS allows one request per second. A failed receipt is not a failed enquiry.
    await new Promise(resolve => setTimeout(resolve, 1100));
    const receipt = await send('template_pwnehbc').catch(() => null);
    if (!receipt?.ok) status.textContent += ' We couldn’t send a confirmation email.';
  } catch {
    status.textContent = 'Couldn’t send your message. Please call 07462 739830.';
  } finally {
    submit.disabled = false;
  }
};
