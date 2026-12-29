const schedule = [
  { month: "May",       name: "Member 1" },
  { month: "June",      name: "Member 2" },
  { month: "July",      name: "Member 3" },
  { month: "August",    name: "Member 4" },
  { month: "September", name: "Member 5" },
  { month: "October",   name: "Member 6" },
  { month: "November",  name: "Member 7" },
];
const CONTRIBUTION = 500;
const MEMBERS = schedule.length;
const PAYOUT = CONTRIBUTION * MEMBERS;

const monthDates = {
  May:"30 May 2026", June:"30 June 2026", July:"30 July 2026",
  August:"30 August 2026", September:"30 September 2026",
  October:"30 October 2026", November:"30 November 2026"
};

const chat = document.getElementById('chat');
const form = document.getElementById('askForm');
const input = document.getElementById('nameInput');
const btn = document.getElementById('sendBtn');
const nodesG = document.getElementById('nodes');
const wheelBig = document.getElementById('wheelBig');

// Build the 7-node circle
const R = 42, CX = 55, CY = 55;
schedule.forEach((s, i) => {
  const angle = (i / schedule.length) * 2 * Math.PI - Math.PI/2;
  const x = CX + R * Math.cos(angle);
  const y = CY + R * Math.sin(angle);
  const lx = CX + (R+13) * Math.cos(angle);
  const ly = CY + (R+13) * Math.sin(angle);

  const circle = document.createElementNS("http://www.w3.org/2000/svg","circle");
  circle.setAttribute("cx", x); circle.setAttribute("cy", y);
  circle.setAttribute("r", 5.2);
  circle.setAttribute("class","wheel-node");
  circle.setAttribute("id","node-"+i);
  nodesG.appendChild(circle);

  const label = document.createElementNS("http://www.w3.org/2000/svg","text");
  label.setAttribute("x", lx); label.setAttribute("y", ly);
  label.setAttribute("text-anchor","middle");
  label.setAttribute("dominant-baseline","middle");
  label.setAttribute("class","wheel-label");
  label.setAttribute("id","label-"+i);
  label.textContent = s.month.slice(0,3);
  nodesG.appendChild(label);
});

// Escape text that came from the user before it's placed into innerHTML.
function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
}

function addMsg(html, fromUser=false){
  const row = document.createElement('div');
  row.className = 'msg';
  if(fromUser){
    row.innerHTML = `<div style="flex:1"></div><div class="bubble" style="background:rgba(212,175,90,.14); border-color:rgba(212,175,90,.35);">${html}</div>`;
    row.style.flexDirection='row-reverse';
  } else {
    row.innerHTML = `<div class="avatar">S</div><div class="bubble">${html}</div>`;
  }
  chat.appendChild(row);
  chat.scrollTop = chat.scrollHeight;
  return row;
}

function showTyping(){
  const row = document.createElement('div');
  row.className = 'msg';
  row.id = 'typingRow';
  row.innerHTML = `<div class="avatar">S</div><div class="bubble"><div class="typing"><span></span><span></span><span></span></div></div>`;
  chat.appendChild(row);
  chat.scrollTop = chat.scrollHeight;
}
function removeTyping(){
  const r = document.getElementById('typingRow');
  if(r) r.remove();
}

function normalize(str){
  return str.trim().toLowerCase().replace(/[^a-z]/g,'');
}

function findMatch(query){
  const q = normalize(query);
  if(!q) return null;
  // exact or "contains" match against first name or full entry
  return schedule.find(s => normalize(s.name).includes(q) || q.includes(normalize(s.name.split(' ')[0])));
}

function highlightNode(index){
  schedule.forEach((_, i) => {
    document.getElementById('node-'+i).classList.toggle('active', i === index);
    document.getElementById('label-'+i).classList.toggle('active', i === index);
  });
}

// Opening message
addMsg(`Welcome. I keep track of the 2026 payout rotation for the group.<br>Type your first name below and I'll tell you <b>when</b> your turn is and <b>how much</b> you'll receive.`);

let asked = false;

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const val = input.value;
  if(!val.trim()) return;

  addMsg(escapeHtml(val), true);
  input.value = '';
  btn.disabled = true;

  showTyping();

  setTimeout(() => {
    removeTyping();
    const match = findMatch(val);

    if(match){
      const idx = schedule.indexOf(match);
      highlightNode(idx);
      wheelBig.textContent = match.month.slice(0,3);

      const today = new Date('2026-07-19');
      const payoutDate = new Date(`${match.month} 1, 2026`);
      const isPast = payoutDate < today && match.month !== 'July';
      const statusLine = isPast
        ? `Your slot for this rotation has already passed.`
        : `Mark your calendar — it's coming up.`;

      addMsg(
        `Found you, <b>${match.name}</b>.<br><br>
        Your payout month is <b>${match.month} 2026</b>, due by <b>${monthDates[match.month]}</b>.<br>
        You'll receive <span class="amt">R${PAYOUT.toLocaleString()}</span> (${MEMBERS} members × R${CONTRIBUTION}).<br><br>
        ${statusLine}`
      );

      const again = document.createElement('button');
      again.className = 'again';
      again.textContent = 'Check another name';
      again.onclick = () => {
        again.remove();
        highlightNode(-1);
        wheelBig.textContent = MEMBERS;
        input.focus();
      };
      chat.appendChild(again);

    } else {
      addMsg(
        `I couldn't find "<b>${val}</b>" on this year's list. Double-check the spelling, or reach out to the group admin if you believe this is an error.`
      );
    }

    btn.disabled = false;
    chat.scrollTop = chat.scrollHeight;
  }, 900);
});

input.focus();
