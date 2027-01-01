/* The interviewer: blinks, looks at the pointer, talks, nods and shakes the head. */
const pal = (() => {
  const svg = `<svg class="pal" viewBox="0 0 440 420" role="img" aria-label="Your interviewer, sitting at a desk">
  <g class="body"><path d="M84 400c0-92 50-132 136-132s136 40 136 132z" fill="#c21034"/><path d="M184 262h72v42l-36 40-36-40z" fill="#8d4a2f"/><path d="M178 276l42 66 42-66 24 12-66 112-66-112z" fill="#fff"/><path d="M150 288l70 112 70-112 22 16-34 96H162l-34-96z" fill="#9c0b28"/></g>
  <g class="head"><ellipse cx="220" cy="58" rx="46" ry="38" fill="#1a1240"/><path d="M118 176C106 92 156 54 220 54s114 38 102 122c-4 40-20 62-30 70H148c-10-8-26-30-30-70z" fill="#1a1240"/>
   <ellipse cx="134" cy="182" rx="15" ry="21" fill="#8d4a2f"/><ellipse cx="306" cy="182" rx="15" ry="21" fill="#8d4a2f"/><path d="M140 160c0-52 34-72 80-72s80 20 80 72v34c0 52-38 86-80 86s-80-34-80-86z" fill="#a95b3a"/>
   <path d="M138 138c6-42 40-60 82-60s76 18 82 60c-26-4-48-14-64-30-22 18-54 28-100 30z" fill="#1a1240"/>
   <g class="eyes" fill="#1a1240"><g class="pupil"><ellipse cx="184" cy="186" rx="9" ry="11"/><ellipse cx="256" cy="186" rx="9" ry="11"/><circle cx="187" cy="182" r="3" fill="#fff"/><circle cx="259" cy="182" r="3" fill="#fff"/></g></g>
   <g fill="none" stroke="#c21034" stroke-width="7"><circle cx="184" cy="186" r="29"/><circle cx="256" cy="186" r="29"/><path d="M213 184q7-6 14 0M155 182l-16-6M285 182l16-6"/></g>
   <g class="brows" stroke="#1a1240" stroke-width="8" stroke-linecap="round"><path d="M166 146l32-5M242 141l32 5"/></g>
   <path d="M218 196l-6 22h12" fill="none" stroke="#7c3c24" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
   <ellipse class="mouth" cx="220" cy="244" rx="20" ry="4" fill="#5a1020"/></g>
  <g class="pen"><path d="M316 352l44-60 12 9-44 60-16 7z" fill="#fff" stroke="#1a1240" stroke-width="4"/></g><rect y="378" width="440" height="42" rx="8" fill="#1a1240"/><path d="M232 372l92-18 24 18-94 14z" fill="#fff"/><path d="M262 372l54-10M270 377l54-10" stroke="#a9b6ff" stroke-width="3"/></svg>`;
  const still = matchMedia('(prefers-reduced-motion: reduce)'); let root, px = 0, py = 0, tx = 0, ty = 0, talkUntil = 0, mood = 0;
  addEventListener('pointermove', e => { if (!root?.isConnected) return; const r = root.getBoundingClientRect(); tx = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / 500)); ty = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / 400)); }, { passive: true });
  const tick = now => {
    requestAnimationFrame(tick); if (!root?.isConnected || still.matches) return;
    px += (tx - px) * .09; py += (ty - py) * .09; const q = s => root.querySelector(s);
    q('.pupil').setAttribute('transform', `translate(${px * 11} ${py * 8})`);
    q('.head').setAttribute('transform', `translate(${px * 7} ${py * 5 + Math.sin(now / 1500) * 2}) rotate(${px * 2.5} 220 280)`);
    const talking = now < talkUntil; q('.mouth').setAttribute('ry', talking ? 4 + Math.abs(Math.sin(now / 75) * Math.sin(now / 190)) * 12 : 4); q('.mouth').setAttribute('rx', talking ? 17 : 20);
    q('.brows').setAttribute('transform', `translate(0 ${talking ? Math.sin(now / 400) * 4 : mood})`);
    q('.pen').setAttribute('transform', `translate(${Math.sin(now / 170) * (talking ? 0 : 3)} ${Math.cos(now / 210) * (talking ? 0 : 2)})`);
  };
  requestAnimationFrame(tick);
  return {
    mount(el) { el.insertAdjacentHTML('afterbegin', svg); root = el.querySelector('.pal'); },
    talk(ms) { talkUntil = performance.now() + ms; },
    react(good) { if (!root || still.matches) return; root.classList.remove('nod', 'shake'); void root.getBoundingClientRect(); root.classList.add(good ? 'nod' : 'shake'); mood = good ? -5 : 3; setTimeout(() => { mood = 0; }, 1600); },
  };
})();
