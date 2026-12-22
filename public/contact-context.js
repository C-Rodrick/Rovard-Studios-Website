// Context and an optional user-created brief. No submission happens here.
(function () {
const form = document.querySelector('.form');
if (!form) return;
const choices = {
  flyer: ['Flyer or poster', ['Flyer or poster']],
  branding: ['Brand identity', ['Branding']],
  website: ['Website design', ['Website']],
  graphic: ['Graphic design', []],
  motion: ['Motion and video', ['Video']],
  single: ['One design', []],
  larger: ['A bigger project', []]
};
const key = new URLSearchParams(location.search).get('service');
const selected = Object.hasOwn(choices, key) ? choices[key] : null;
if (selected) {
  const [label, needs] = selected;
  const context = form.querySelector('.preview-selection');
  context.textContent = 'Project type: ' + label;
  context.hidden = false;
  for (const input of form.querySelectorAll('[name="need"]')) {
    input.checked = needs.includes(input.value);
  }
  const chat = document.querySelector('[data-preview-chat]');
  const link = new URL(chat.href);
  link.searchParams.set('text', link.searchParams.get('text').replace('What I need: ', 'What I need: ' + label));
  chat.href = link.href;
}

if (new URLSearchParams(location.search).get('brief') === '1') {
  try {
    const raw = sessionStorage.getItem('rovard-project-brief');
    if (raw) {
      const brief = JSON.parse(raw);
      if (typeof brief.text === 'string' && brief.text.length <= 12000 && brief.text.startsWith('ROVARD STUDIOS')) {
        const message = form.querySelector('[name="message"]');
        message.value = message.value.trim() ? message.value + '\n\n' + brief.text : brief.text;
        message.rows = 14;
        const when = form.querySelector('[name="when"]');
        if (when && Array.from(when.options).some(option => option.value === brief.when)) when.value = brief.when;
        const context = form.querySelector('.preview-selection');
        if (context) { context.hidden = false; context.textContent = (selected ? 'Project type: ' + selected[0] + '. ' : '') + 'Your project brief is added below. Review or edit it before sending.'; }
        sessionStorage.removeItem('rovard-project-brief');
      }
    }
  } catch (error) {
    const context = form.querySelector('.preview-selection');
    if (context) { context.hidden = false; context.textContent = 'Your brief could not be restored. You can paste a copied brief into the message below.'; }
  }
}
})();
