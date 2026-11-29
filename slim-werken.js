const demo = document.querySelector('#ai-demo');
const question = demo.querySelector('[data-question]');
const answer = demo.querySelector('[data-answer]');
const examples = {
  facturen: ['Welke facturen vragen aandacht?', 'Er staat € 78.400 open. Daarvan is € 9.600 over tijd, verdeeld over drie facturen. Begin met de oudste en controleer of er sinds het laatste overzicht een betaling is binnengekomen.'],
  resultaat: ['Hoe ontwikkelt mijn resultaat zich?', 'De cumulatieve winst staat in november op € 131.000, tegenover € 114.000 eind oktober. Dat is een toename van € 17.000 in november. De netto kasstroom staat op € 103.000.'],
  taken: ['Wat kan mijn team vandaag oppakken?', 'Volg de drie verlopen verkoopfacturen op, controleer de inkoopfacturen voor de betaalronde en loop de urenregistratie van november na.']
};

function showExample(key) {
  const [prompt, response] = examples[key];
  question.textContent = prompt;
  answer.textContent = response;
  for (const button of demo.querySelectorAll('[data-example]')) {
    button.setAttribute('aria-pressed', String(button.dataset.example === key));
  }
}

let opener;
for (const button of document.querySelectorAll('[data-open-ai]')) {
  button.addEventListener('click', () => {
    opener = button;
    showExample(button.dataset.openAi);
    demo.showModal();
  });
}

for (const button of demo.querySelectorAll('[data-example]')) {
  button.addEventListener('click', () => showExample(button.dataset.example));
}

demo.addEventListener('close', () => opener?.focus());

if ('IntersectionObserver' in window && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('text-arrived');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.18 });

  for (const title of document.querySelectorAll('main .section h2')) {
    observer.observe(title);
    if (title.nextElementSibling?.matches('p')) observer.observe(title.nextElementSibling);
  }
}
