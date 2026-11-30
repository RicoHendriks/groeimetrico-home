const clock = document.querySelector('#example-clock');
const deadline = Date.now() + 24 * 60 * 1000;
let countdown;

function updateCountdown() {
  const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  clock.textContent = remaining ? `${minutes}:${String(seconds).padStart(2, '0')}` : 'Afspraak begint';
  clock.dateTime = `PT${minutes}M${seconds}S`;
  if (!remaining) clearInterval(countdown);
}

countdown = setInterval(updateCountdown, 250);
updateCountdown();
