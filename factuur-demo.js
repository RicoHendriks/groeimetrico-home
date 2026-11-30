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

const workspace = document.querySelector('.communication-example');
const actionDialog = workspace.querySelector('#invoice-action-dialog');
const actionForm = actionDialog.querySelector('form');
const actionInput = actionForm.elements.entry;
const actionField = actionForm.querySelector('label');
const demoStatus = workspace.querySelector('[data-invoice-status]');
const invoiceActions = {
  mail: { title: 'Mail aan Voorbeeldklant BV', label: 'Bericht', value: 'We lichten factuurregel 2 graag toe.', button: 'Verstuur voorbeeldmail', target: '.customer-detail', result: 'Voorbeeldmail toegevoegd aan het klantgesprek.' },
  call: { title: 'Bel Voorbeeldklant BV', button: 'Simuleer gesprek', target: '.customer-detail', result: 'Voorbeeldgesprek vastgelegd bij de factuur.', value: 'Telefonisch contact over factuurregel 2.' },
  internal: { title: 'Intern bericht aan Sanne', label: 'Intern bericht', value: 'Kun je factuurregel 2 nakijken?', button: 'Voeg intern bericht toe', target: '.internal-detail', result: 'Intern bericht toegevoegd.' },
  tag: { title: 'Tag @Sanne bij deze factuur', label: 'Notitie bij de tag', value: 'Kun je vóór het klantgesprek meekijken?', button: 'Tag @Sanne', target: '.internal-detail', result: '@Sanne is getagd in de demo.' },
  task: { title: 'Plan een activiteit voor @Sanne', label: 'Activiteit voor vandaag', value: 'Bel de klant terug over factuurregel 2.', button: 'Plan voorbeeldactiviteit', target: '.activity-detail', result: 'Voorbeeldactiviteit toegevoegd aan de factuur.' }
};

let selectedAction;
workspace.querySelector('.invoice-actions').addEventListener('click', (event) => {
  const button = event.target.closest('[data-invoice-action]');
  if (!button) return;
  selectedAction = invoiceActions[button.dataset.invoiceAction];
  actionDialog.querySelector('h3').textContent = selectedAction.title;
  actionForm.querySelector('[data-confirm-action]').textContent = selectedAction.button;
  actionField.hidden = !selectedAction.label;
  actionField.querySelector('span').textContent = selectedAction.label || '';
  actionInput.disabled = !selectedAction.label;
  actionInput.value = selectedAction.value;
  actionDialog.showModal();
  (actionInput.disabled ? actionForm.querySelector('[data-confirm-action]') : actionInput).focus();
});

actionForm.addEventListener('submit', (event) => {
  if (event.submitter?.hasAttribute('data-cancel-action')) return;
  event.preventDefault();
  const entry = actionInput.value.trim();
  if (!entry) {
    actionInput.focus();
    return;
  }
  const detail = workspace.querySelector(selectedAction.target);
  const history = detail.querySelector('.workspace-content');
  const record = document.createElement(history.tagName === 'OL' ? 'li' : 'p');
  const label = document.createElement('strong');
  label.textContent = selectedAction.title;
  record.append(label, document.createElement('br'), document.createTextNode(entry));
  history.append(record);
  detail.open = true;
  actionDialog.close();
  demoStatus.textContent = selectedAction.result;
});
