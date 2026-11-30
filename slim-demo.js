const consolePanel = document.querySelector('.slim-console');
const answers = {
  taken: ['Wat vraagt vandaag aandacht?', 'Volg drie verlopen verkoopfacturen op, controleer de inkoopfacturen voor de betaalronde en loop de urenregistratie na.'],
  inzicht: ['Hoe ontwikkelt mijn resultaat zich?', 'De cumulatieve winst steeg in november met € 17.000 naar € 131.000. De netto kasstroom staat op € 103.000.'],
  advies: ['Wat kan ik als eerste verbeteren?', 'Begin met de oudste verlopen verkoopfactuur. Van de € 78.400 aan openstaande facturen is € 9.600 over tijd. Controleer vóór opvolging of er intussen een betaling is binnengekomen.']
};
const topicButtons = [...consolePanel.querySelectorAll('[data-slim-topic]')];

function updateAnswer(title, body, topic) {
  consolePanel.querySelector('[data-slim-title]').textContent = title;
  consolePanel.querySelector('[data-slim-answer]').textContent = body;
  for (const button of topicButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.slimTopic === topic));
  }
}

for (const button of topicButtons) {
  button.addEventListener('click', () => {
    const topic = button.dataset.slimTopic;
    updateAnswer(...answers[topic], topic);
  });
}

consolePanel.querySelector('form').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = event.currentTarget.elements.question;
  const question = input.value.trim();
  if (!question) {
    input.focus();
    return;
  }
  const topic = /advies|verbeter|te laat|verlopen|debiteur|openstaand/.test(question.toLowerCase()) ? 'advies'
    : /resultaat|winst|kasstroom|cashflow|omzet/.test(question.toLowerCase()) ? 'inzicht'
    : /taak|taken|doen|inkoop|uren|vandaag|werk/.test(question.toLowerCase()) ? 'taken'
    : undefined;
  updateAnswer(question, topic ? answers[topic][1] : 'Deze demo heeft voorbeelden over taken, resultaat en openstaande facturen. Probeer bijvoorbeeld: Welke facturen zijn over tijd?', topic);
});

if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('icons-arrived');
      observer.unobserve(entry.target);
    }
  }, { threshold: .15 });
  for (const group of document.querySelectorAll('#koppelingen .journey-cards, .slim-controls')) {
    observer.observe(group);
  }
}
