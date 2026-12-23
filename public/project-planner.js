/* A deterministic planning aid. User content is rendered as text, never HTML. */
(function () {
  'use strict';
  var form = document.getElementById('project-planner');
  if (!form) return;
  var services = {
    branding: { name: 'Brand identity & logo design', slug: 'brand-identity', questions: ['Which existing brand elements should be kept?', 'Which applications need to be ready first?', 'Which file formats and brand guidance will the team need?'] },
    graphic: { name: 'Graphic design, flyers & print', slug: 'graphic-design', questions: ['What are the final words, dimensions and versions?', 'Are print specifications and image permissions available?', 'Which detail or action must the audience notice first?'] },
    website: { name: 'Website design & digital experiences', slug: 'website-design', questions: ['What are the essential pages, languages and visitor actions?', 'Which forms, domains or existing systems need to be included?', 'Who will maintain the content and receive enquiries?'] },
    motion: { name: 'Motion design & video editing', slug: 'motion-design', questions: ['Where will the piece play and in which orientations?', 'What footage, script, brand assets and audio permissions are available?', 'Which durations, captions, languages and sound versions are needed?'] }
  };
  var goals = { launch: 'Launch or refresh a brand', promote: 'Promote an event, product or offer', website: 'Explain an offer or improve a website', story: 'Tell a story through motion or video', unsure: 'Still working out the main goal' };
  var suggested = { launch: 'branding', promote: 'graphic', website: 'website', story: 'motion' };
  var result = document.getElementById('plan-result');
  var output = document.getElementById('plan-output');
  var status = document.getElementById('plan-status');
  var brief = '';
  var prepared = null;
  var validService = new URLSearchParams(location.search).get('service');
  if (Object.prototype.hasOwnProperty.call(services, validService)) {
    form.elements.service.value = validService;
    form.elements.goal.value = { branding: 'launch', graphic: 'promote', website: 'website', motion: 'story' }[validService];
  }
  document.getElementById('plan-generate').hidden = false;

  function value(name) { return form.elements[name].value.trim(); }
  function clearResult() {
    brief = '';
    prepared = null;
    result.hidden = true;
    status.textContent = '';
  }
  form.addEventListener('input', function (event) {
    if (typeof event.target.setCustomValidity === 'function') event.target.setCustomValidity('');
    clearResult();
  });
  form.addEventListener('change', clearResult);
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    ['audience', 'message'].forEach(function (name) {
      form.elements[name].setCustomValidity(value(name) ? '' : 'Please add a few words, rather than spaces only.');
    });
    if (!form.reportValidity()) return;
    var selected = value('service');
    var key = selected === 'unsure' ? suggested[value('goal')] : selected;
    var service = services[key];
    var channels = Array.from(form.querySelectorAll('[name="channels"]:checked')).map(function (input) { return input.value; });
    var open = service ? service.questions.slice() : ['What is the first problem the project should help solve?', 'Which format would be most useful to the audience?', 'What needs to be decided with the studio before choosing a service?'];
    if (!channels.length) open.unshift('Confirm where the work will be seen.');
    if (!value('assets')) open.push('List the available files and the content still to be prepared.');
    if (!value('measure')) open.push('Agree how a useful result will be judged; avoid assuming a guaranteed sales or ranking outcome.');
    if (value('language') === 'Not decided') open.push('Confirm the required content languages.');
    brief = [
      'ROVARD STUDIOS — PROJECT BRIEF',
      '',
      'Project: ' + (value('project') || 'Name to be confirmed'),
      'Starting point: ' + (service ? service.name : 'Discuss the right creative scope'),
      'Main goal: ' + goals[value('goal')],
      '',
      'AUDIENCE', value('audience'),
      '',
      'WHAT THE WORK NEEDS TO COMMUNICATE OR HELP SOMEONE DO', value('message'),
      '',
      'WHERE IT WILL APPEAR', channels.length ? channels.join(', ') : 'Channels to be confirmed',
      '',
      'AVAILABLE MATERIALS', value('assets') || 'To be discussed',
      '',
      'HOW A USEFUL RESULT WILL BE JUDGED', value('measure') || 'Agree a practical success criterion with the studio',
      '',
      'PRACTICAL DETAILS',
      'Timing: ' + value('when'),
      'Content language: ' + value('language'),
      'Budget or limits: ' + (value('budget') || 'Not specified'),
      '',
      'QUESTIONS TO RESOLVE BEFORE QUOTING', open.map(function (question, i) { return (i + 1) + '. ' + question; }).join('\n'),
      '',
      'This is a planning brief, not a quotation or a promise of deliverables, availability or results.'
    ].join('\n');
    output.value = brief;
    document.getElementById('plan-recommendation').textContent = service ? (selected === 'unsure' ? 'Based on your selected goal, ' : 'Your selected starting point is ') + service.name + '. Use the questions below to confirm the scope with the studio.' : 'A focused discovery conversation is the starting point. Your brief records the audience and message without forcing a service choice.';
    var link = document.getElementById('plan-service-link');
    link.href = service ? '/services/' + service.slug + '/' : '/services/';
    link.textContent = service ? 'Explore ' + service.name + ' →' : 'Compare the service options →';
    prepared = { text: brief, service: service ? key : '', when: value('when') };
    document.getElementById('plan-continue').href = '/contact/?brief=1' + (service ? '&service=' + encodeURIComponent(key) : '');
    result.hidden = false;
    status.textContent = 'Your brief is ready. Nothing has been submitted.';
    result.focus();
  });

  document.getElementById('plan-copy').addEventListener('click', async function () {
    if (!brief) return;
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(brief);
      status.textContent = 'Brief copied. You can paste it into a message or document.';
    } catch (error) {
      output.focus(); output.select();
      status.textContent = 'Automatic copy is unavailable. The brief is selected; use your device’s Copy command.';
    }
  });
  document.getElementById('plan-download').addEventListener('click', function () {
    if (!brief) return;
    var blob = new Blob([brief], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url; link.download = 'rovard-project-brief.txt';
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    status.textContent = 'The text-file download has been requested.';
  });
  document.getElementById('plan-continue').addEventListener('click', function (event) {
    if (!prepared) { event.preventDefault(); return; }
    try {
      sessionStorage.setItem('rovard-project-brief', JSON.stringify(prepared));
    } catch (error) {
      event.preventDefault(); output.focus(); output.select();
      status.textContent = 'Your browser blocked temporary storage. Copy or download the brief, then paste it into the regular enquiry form.';
    }
  });
})();
