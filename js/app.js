const cards = [...document.querySelectorAll('.character-card')];
const tabs = [...document.querySelectorAll('.tab')];
const searchInput = document.getElementById('searchInput');
const emptyState = document.getElementById('emptyState');
const resultsCount = document.getElementById('resultsCount');
const toast = document.getElementById('toast');
let activeFilter = 'all';
let toastTimer;
let currentCharacter = 'Mika';
let chatHistory = [];
let sending = false;

function updateCards() {
  const query = searchInput.value.trim().toLowerCase();
  let visible = 0;
  cards.forEach(card => {
    const matchesType = activeFilter === 'all' || card.dataset.type === activeFilter;
    const matchesQuery = (card.dataset.name + ' ' + card.dataset.mood + ' ' + card.dataset.type).includes(query);
    const show = matchesType && matchesQuery;
    card.hidden = !show;
    if (show) visible++;
  });
  resultsCount.textContent = String(visible).padStart(2, '0') + ' characters';
  emptyState.hidden = visible !== 0;
}
tabs.forEach(tab => tab.addEventListener('click', () => {
  tabs.forEach(item => item.classList.toggle('active', item === tab));
  activeFilter = tab.dataset.filter;
  updateCards();
}));
searchInput.addEventListener('input', updateCards);

document.querySelectorAll('.favorite-btn').forEach(button => button.addEventListener('click', () => {
  button.classList.toggle('selected');
  button.textContent = button.classList.contains('selected') ? '♥' : '♡';
  showToast(button.classList.contains('selected') ? 'Added to favorites' : 'Removed from favorites');
}));

const modal = document.getElementById('chatModal');
const modalTitle = document.getElementById('modalTitle');
const modalAvatar = document.getElementById('modalAvatar');
const modalDescription = document.getElementById('modalDescription');
const chatMessages = document.getElementById('chatMessages');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const chatStatus = document.getElementById('chatStatus');
const sendButton = document.getElementById('sendMessage');

const characterProfiles = {
  Mika: 'Quvnoq, sho‘x va mehribon. Yengil hazil qiladi, do‘stona suhbatni yaxshi ko‘radi.',
  Olivia: 'Bosiq, mulohazali va iliq. Diqqat bilan tinglaydi va foydali fikrlar beradi.',
  Yuki: 'Biroz tortinchoq, g‘amxo‘r va muloyim. Samimiy, sokin suhbatdosh.',
  Alex: 'O‘ziga ishongan, hazilkash va faol. Suhbatni qiziqarli qiladi.',
  Hina: 'Ijodkor, qiziquvchan va quvnoq. Yangi g‘oyalarni muhokama qilishni yoqtiradi.',
  Noah: 'Mehribon, topqir va kirishimli. Yaxshi do‘stdek suhbatlashadi.'
};
function addBubble(role, text) {
  const bubble = document.createElement('div');
  bubble.className = 'chat-bubble ' + role;
  bubble.textContent = text;
  chatMessages.appendChild(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}
function openCharacter(name) {
  currentCharacter = name;
  chatHistory = [];
  modalTitle.textContent = name;
  modalAvatar.textContent = name.charAt(0);
  modalDescription.textContent = characterProfiles[name] || 'Do‘stona suhbatdosh.';
  chatMessages.innerHTML = '';
  addBubble('assistant', 'Salom! Men ' + name + '. Bugun nimalar haqida gaplashamiz?');
  chatStatus.textContent = 'Gemini AI · Suhbat shu oynada davom etadi';
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  setTimeout(() => chatInput.focus(), 80);
}
document.querySelectorAll('.chat-button').forEach(button => button.addEventListener('click', () => openCharacter(button.dataset.character)));
function closeModal() { modal.hidden = true; document.body.style.overflow = ''; }
document.getElementById('closeModal').addEventListener('click', closeModal);
modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeModal();
  if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) { event.preventDefault(); searchInput.focus(); }
});

chatForm.addEventListener('submit', async event => {
  event.preventDefault();
  const message = chatInput.value.trim();
  if (!message || sending || message.length > 1000) return;
  addBubble('user', message);
  chatHistory.push({ role: 'user', parts: [{ text: message }] });
  chatInput.value = '';
  sending = true;
  sendButton.disabled = true;
  chatStatus.textContent = 'Javob tayyorlanmoqda...';
  const pending = document.createElement('div');
  pending.className = 'chat-bubble assistant typing';
  pending.textContent = 'Yozmoqda...';
  chatMessages.appendChild(pending);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ character: currentCharacter, history: chatHistory.slice(-16) })
    });
    const data = await response.json();
    pending.remove();
    if (!response.ok) throw new Error(data.error || 'AI javob bera olmadi.');
    const reply = String(data.reply || '').trim();
    if (!reply) throw new Error('AI bo‘sh javob qaytardi.');
    addBubble('assistant', reply);
    chatHistory.push({ role: 'model', parts: [{ text: reply }] });
    chatStatus.textContent = 'Gemini AI ulandi';
  } catch (error) {
    pending.remove();
    chatHistory.pop();
    addBubble('assistant', error.message || 'Xatolik yuz berdi. Keyinroq urinib ko‘r.');
    chatStatus.textContent = 'Ulanishda muammo';
  } finally {
    sending = false;
    sendButton.disabled = false;
    chatInput.focus();
  }
});

document.querySelectorAll('[data-local-nav]').forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  showToast(link.dataset.localNav === 'favorites' ? 'Favorites view is coming soon.' : 'Chat history will be added soon.');
  document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
  link.classList.add('active');
}));
const sidebar = document.getElementById('sidebar');
document.getElementById('menuButton').addEventListener('click', () => sidebar.classList.toggle('open'));
document.addEventListener('click', event => {
  if (window.innerWidth <= 700 && sidebar.classList.contains('open') && !sidebar.contains(event.target) && event.target.id !== 'menuButton') sidebar.classList.remove('open');
});
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2300);
}
