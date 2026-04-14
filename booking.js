/*
  booking.js — Minimal booking flow that reads ?service=svcX
  Keeps JS focused: read selected service, render available slots, save booking to LocalStorage.
*/

const STORAGE_KEY = 'best_salon_bookings_v1';
const el = id=>document.getElementById(id);

// Static list of 13 common salon services (sourced from local listings)
const SERVICES = [
  {id:'svc1', name:'Haircut', price:200},
  {id:'svc2', name:'Beard Trim', price:120},
  {id:'svc3', name:'Hair Colouring', price:800},
  {id:'svc4', name:'Keratin Treatment', price:2500},
  {id:'svc5', name:'Hair Spa', price:700},
  {id:'svc6', name:'Facial', price:600},
  {id:'svc7', name:'Threading', price:150},
  {id:'svc8', name:'Waxing', price:250},
  {id:'svc9', name:'Manicure', price:350},
  {id:'svc10', name:'Pedicure', price:400},
  {id:'svc11', name:'Bridal Makeup', price:4500},
  {id:'svc12', name:'Full Body Massage', price:900},
  {id:'svc13', name:'Hair Treatment / Oiling', price:450}
];

function getQueryParam(name){ return new URLSearchParams(location.search).get(name); }
function loadBookings(){ try{ return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [] }catch(e){return[]} }
function saveBookings(list){ localStorage.setItem(STORAGE_KEY, JSON.stringify(list)) }

function findService(id){ return SERVICES.find(s=>s.id===id); }

function populateServices(selectedId){ const sel = el('serviceSelect'); sel.innerHTML = '<option value="">Select service</option>'; SERVICES.forEach(s=>{ const o = document.createElement('option'); o.value = s.id; o.textContent = `${s.name} — ₹${s.price}`; if(s.id===selectedId) o.selected = true; sel.appendChild(o); }); }

function timeSlots(){ const slots=[]; for(let h=9; h<17; h++){ slots.push((h<10?'0':'')+h+':00'); slots.push((h<10?'0':'')+h+':30'); } return slots; }

function renderSlots(serviceId, date){ const container = el('slots'); container.innerHTML=''; if(!serviceId || !date) return; const bookings = loadBookings(); const taken = bookings.filter(b=>b.serviceId===serviceId && b.date===date).map(b=>b.time);
  timeSlots().forEach(t=>{
    const btn = document.createElement('button'); btn.type='button'; btn.className='slot'; btn.textContent=t; btn.dataset.time=t;
    if(taken.includes(t)){ btn.classList.add('taken'); btn.disabled=true; }
    btn.addEventListener('click', ()=>{ if(btn.disabled) return; document.querySelectorAll('.slot').forEach(x=>x.classList.remove('selected')); btn.classList.add('selected'); });
    container.appendChild(btn);
  });
}

function validatePhone(v){ return /^[6-9]\d{9}$/.test(v.trim()); }

function showMessage(text, ok=true){ const m = el('message'); if(!m) return; m.textContent = text; m.style.color = ok? 'green':'#b91c1c'; setTimeout(()=>{ m.textContent=''; }, 3000); }

function handleSubmit(e){ e.preventDefault(); const serviceId = el('serviceSelect').value; const date = el('dateInput').value; const selected = document.querySelector('.slot.selected'); const name = el('nameInput').value.trim(); const phone = el('phoneInput').value.trim(); if(!serviceId || !date || !selected || !name || !phone){ showMessage('Complete all fields and pick a slot', false); return; } if(!validatePhone(phone)){ showMessage('Enter valid 10-digit mobile (India)', false); return; }
  const service = findService(serviceId);
  const booking = { id: Date.now().toString(36), serviceId, serviceName: service?service.name:'Service', date, time: selected.dataset.time, name, phone };
  const bookings = loadBookings(); bookings.push(booking); saveBookings(bookings); showMessage('Booking confirmed!');
  el('bookingForm').reset(); document.querySelectorAll('.slot').forEach(x=>x.classList.remove('selected'));
}

function init(){ const serviceParam = getQueryParam('service'); const service = findService(serviceParam);
  if(service){ el('serviceName').textContent = `${service.name} — ₹${service.price}`; el('serviceMeta').textContent = 'Service selected from options'; }
  populateServices(serviceParam);
  el('dateInput').setAttribute('min', new Date().toISOString().slice(0,10));
  el('serviceSelect').addEventListener('change', ()=>{ renderSlots(el('serviceSelect').value, el('dateInput').value); el('serviceName').textContent = (findService(el('serviceSelect').value)||{name:'Selected Service'}).name; });
  el('dateInput').addEventListener('change', ()=>{ renderSlots(el('serviceSelect').value, el('dateInput').value); });
  el('bookingForm').addEventListener('submit', handleSubmit);
}

document.addEventListener('DOMContentLoaded', init);
