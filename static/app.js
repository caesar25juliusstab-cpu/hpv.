(() => {
  const form = document.getElementById('survey-form');
  if (form) {
    form.addEventListener('submit', (event) => event.preventDefault(), true);
    const programCards = [...document.querySelectorAll('[data-track]')];
    const vaccineQuestion = document.querySelector('[data-conditional="unvaccinated"]');
    const progressFill = document.getElementById('progress-fill');
    const progressText = document.getElementById('completion-text');
    const progressPercent = document.getElementById('progress-percent');
    const progressBar = document.querySelector('.progress-track');

    function showTrack(value) {
      programCards.forEach((card) => {
        const active = card.dataset.track === value;
        card.hidden = !active;
        card.querySelectorAll('input').forEach((input) => {
          input.disabled = !active;
          input.required = active;
          if (!active) input.checked = false;
        });
      });
      updateProgress();
    }

    function showUnvaccinatedQuestion(value) {
      if (!vaccineQuestion) return;
      const active = value === 'No';
      vaccineQuestion.hidden = !active;
      vaccineQuestion.querySelectorAll('input').forEach((input) => {
        input.disabled = !active;
        input.required = active;
        if (!active) input.checked = false;
      });
      updateProgress();
    }

    function updateProgress() {
      const groups = new Map();
      form.querySelectorAll('input[required]:not(:disabled)').forEach((input) => {
        const key = input.name || input.id;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(input);
      });
      let total = groups.size;
      let complete = 0;
      groups.forEach((inputs) => {
        const first = inputs[0];
        let answered = false;
        if (first.type === 'radio' || first.type === 'checkbox') {
          answered = inputs.some((input) => input.checked);
        } else {
          answered = inputs.some((input) => input.value.trim() && input.checkValidity());
        }
        if (answered) complete += 1;
      });
      // This checkbox question is deliberately multi-select, so count it as one required item.
      const riskChoices = [...form.querySelectorAll('input[name="k20"]')];
      if (riskChoices.length) {
        total += 1;
        if (riskChoices.some((input) => input.checked)) complete += 1;
      }
      const percent = total ? Math.round((complete / total) * 100) : 0;
      if (progressFill) progressFill.style.width = `${percent}%`;
      if (progressText) progressText.textContent = complete === total ? 'Everything is answered. Please review before submitting.' : `${complete} of ${total} required items complete.`;
      if (progressPercent) progressPercent.textContent = `${percent}%`;
      if (progressBar) progressBar.setAttribute('aria-valuenow', String(percent));
    }

    document.querySelectorAll('input[name="program_type"]').forEach((input) => {
      input.addEventListener('change', () => showTrack(input.value));
    });
    document.querySelectorAll('input[name="vaccine_status"]').forEach((input) => {
      input.addEventListener('change', () => showUnvaccinatedQuestion(input.value));
    });
    form.addEventListener('input', updateProgress);
    form.addEventListener('change', updateProgress);

    const riskInputs = [...form.querySelectorAll('input[name="k20"]')];
    if (riskInputs.length) {
      const clearRiskError = () => riskInputs.forEach((input) => input.setCustomValidity(''));
      riskInputs.forEach((input) => input.addEventListener('change', clearRiskError));
    }

    form.addEventListener('submit', (event) => {
      if (riskInputs.length && !riskInputs.some((input) => input.checked)) {
        event.preventDefault();
        riskInputs[0].setCustomValidity('Select at least one option for this question.');
        form.reportValidity();
        riskInputs[0].closest('.question-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      if (!form.reportValidity()) {
        event.preventDefault();
        const firstInvalid = form.querySelector(':invalid');
        firstInvalid?.closest('.question-card, .field-card, .consent-box')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });

    showTrack('');
    showUnvaccinatedQuestion('');
    updateProgress();
  }

  const search = document.getElementById('response-search');
  const cards = [...document.querySelectorAll('.response-card')];
  if (search && cards.length) {
    const emptySearch = document.getElementById('no-search-results');
    search.addEventListener('input', () => {
      const query = search.value.trim().toLocaleLowerCase();
      let shown = 0;
      cards.forEach((card) => {
        const matches = (card.dataset.search || '').includes(query);
        card.hidden = !matches;
        if (matches) shown += 1;
      });
      if (emptySearch) emptySearch.hidden = shown !== 0;
    });
  }

  const printButton = document.getElementById('print-response');
  if (printButton) printButton.addEventListener('click', () => window.print());
})();
