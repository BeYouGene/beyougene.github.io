const lead = document.getElementById('lead');
const d = lead?.dataset.date;
if (d) {
  const days = Math.ceil((new Date(d) - Date.now()) / 864e5);
  document.getElementById('cd').textContent =
    days > 0 ? days + ' days to go' : 'happening now';
}
