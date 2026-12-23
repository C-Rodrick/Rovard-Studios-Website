(function () {
  const form = document.getElementById('review-form');
  if (!form) return;
  const status = document.getElementById('review-status');
  const review = form.elements.review;
  review.addEventListener('input', () => { document.getElementById('review-count').textContent = review.value.length + '/600'; });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const button = form.querySelector('[type="submit"]');
    button.disabled = true; button.textContent = 'Sending review…'; status.textContent = '';
    try {
      const response = await fetch('/api/reviews', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      const result = await response.json();
      if (!response.ok || result.ok !== true) throw new Error(result.message || 'Your review could not be sent. Please try again.');
      status.textContent = result.message; form.reset(); document.getElementById('review-count').textContent = '0/600';
    } catch (error) { status.textContent = error.message || 'Your review could not be sent. Please try again.'; }
    finally { button.disabled = false; button.textContent = 'Submit review'; }
  });
})();
