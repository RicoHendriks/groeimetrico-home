const consolePanel = document.querySelector('.slim-console');
const titles = {
  taken: 'Wat vraagt vandaag aandacht?',
  inzicht: 'Hoe ontwikkelt mijn resultaat zich?',
  advies: 'Wat kan ik als eerste verbeteren?'
};
const topicButtons = [...consolePanel.querySelectorAll('[data-slim-topic]')];

function updateAnswer(title, topic) {
  consolePanel.querySelector('[data-slim-title]').textContent = title;
  for (const panel of consolePanel.querySelectorAll('[data-slim-panel]')) {
    panel.hidden = panel.dataset.slimPanel !== (topic ?? 'onbekend');
  }
  for (const button of topicButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.slimTopic === topic));
  }
}

for (const button of topicButtons) {
  button.addEventListener('click', () => {
    const topic = button.dataset.slimTopic;
    updateAnswer(titles[topic], topic);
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
  updateAnswer(question, topic);
});

if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('icons-arrived');
      observer.unobserve(entry.target);
    }
  }, { threshold: .15 });
  for (const group of document.querySelectorAll('#koppelingen .journey-cards, .slim-controls, .safe-demo')) {
    observer.observe(group);
  }
}
