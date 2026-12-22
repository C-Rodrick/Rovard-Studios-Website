const form = document.querySelector('.form');
const choices = {
  flyer: ['Flyer or poster', ['Flyer or poster']],
  branding: ['Brand identity', ['Branding']],
  website: ['Website design', ['Website']],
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
