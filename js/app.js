const cards = [...document.querySelectorAll('.character-card')];
const tabs = [...document.querySelectorAll('.tab')];
const searchInput = document.getElementById('searchInput');
const emptyState = document.getElementById('emptyState');
const resultsCount = document.getElementById('resultsCount');
const toast = document.getElementById('toast');
let activeFilter = 'all';
let toastTimer;

function updateCards() {
  const query = searchInput.value.trim().toLowerCase();
  let visible = 0;
  cards.forEach(card => {
    const matchesType = activeFilter === 'all' || card.dataset.type === activeFilter;
    const matchesQuery = `${card.dataset.name} ${card.dataset.mood} ${card.dataset.type}`.includes(query);
    const show = matchesType && matchesQuery;
    card.hidden = !show;
    if (show) visible++;
  });
  resultsCount.textContent = `${String(visible).padStart(2, '0')} characters`;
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
const moods = Object.fromEntries(cards.map(card => [card.dataset.name, card.dataset.mood]));
function openCharacter(name) {
  modalTitle.textContent = name;
  modalAvatar.textContent = name.charAt(0);
  modalDescription.textContent = `${moods[name.toLowerCase()] || 'Friendly'} personality · Ready to meet you.`;
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
}
document.querySelectorAll('.chat-button').forEach(button => button.addEventListener('click', () => openCharacter(button.dataset.character)));
function closeModal() { modal.hidden = true; document.body.style.overflow = ''; }
document.getElementById('closeModal').addEventListener('click', closeModal);
modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeModal();
  if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) { event.preventDefault(); searchInput.focus(); }
});
document.getElementById('startChat').addEventListener('click', () => showToast('AI chat will be connected in the next stage.'));

document.querySelectorAll('[data-local-nav]').forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  showToast(link.dataset.localNav === 'favorites' ? 'Favorites view is coming in the next stage.' : 'Your chat history is coming in the next stage.');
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
