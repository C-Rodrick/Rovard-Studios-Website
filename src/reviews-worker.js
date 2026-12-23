const ENDPOINT = 'https://script.google.com/macros/s/AKfycbzD-QmQuI09JrgFCOMufMl-_hJ4Z_FgEmFVA4OJCt9YhaBWncSgCNDY79CuLeub3cM/exec';
const services = ['Brand identity', 'Graphic design', 'Website design', 'Motion or video', 'Something else'];
function reply(request, status, message) {
  const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  if ((request.headers.get('Accept') || '').includes('text/html')) {
    headers['Content-Type'] = 'text/html; charset=utf-8';
    headers['X-Robots-Tag'] = 'noindex';
    return new Response('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Review | ROVARD STUDIOS</title><main><h1>' + (status === 202 ? 'Thank you for your review.' : 'Your review was not sent.') + '</h1><p>' + message + '</p><a href="/#reviews">Return to ROVARD STUDIOS</a></main></html>', { status, headers });
  }
  headers['Content-Type'] = 'application/json';
  return new Response(JSON.stringify({ ok: status === 202, message }), { status, headers });
}
function cell(value) { return /^[\s]*[=+@-]/.test(value) ? "'" + value : value; }
export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/api/reviews') return env.ASSETS.fetch(request);
    if (request.method !== 'POST') return reply(request, 405, 'Please use the review form.');
    if (request.headers.get('Origin') !== new URL(request.url).origin) return reply(request, 403, 'Please send your review from this website.');
    let input;
    try {
      if (Number(request.headers.get('Content-Length') || 0) > 12000) return reply(request, 413, 'The review is too long.');
      const raw = await request.text();
      if (raw.length > 12000) return reply(request, 413, 'The review is too long.');
      input = (request.headers.get('Content-Type') || '').includes('application/json') ? JSON.parse(raw) : Object.fromEntries(new URLSearchParams(raw));
      if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error();
    } catch { return reply(request, 400, 'Please check the review details and try again.'); }
    const name = typeof input.name === 'string' ? input.name.trim() : '';
    const town = typeof input.town === 'string' ? input.town.trim() : '';
    const text = typeof input.review === 'string' ? input.review.trim() : '';
    const rating = Number(input.rating);
    if (input.website || name.length < 2 || name.length > 100 || town.length > 100 || text.length < 20 || text.length > 600 || !Number.isInteger(rating) || rating < 1 || rating > 5 || !services.includes(input.service)) {
      return reply(request, 400, 'Choose a rating and service, add your name, and write a review of 20 to 600 characters.');
    }
    const permission = input.consent === true || input.consent === 'yes';
    const body = new URLSearchParams({
      name: cell('Website review — ' + name), contact: 'Not requested for this review', need: 'Website review', when: 'Not applicable',
      description: 'Client feedback for moderation',
      message: 'Rating: ' + rating + '/5\nName: ' + cell(name) + '\nTown: ' + (town || 'Not provided') + '\nService: ' + input.service + '\nPermission to publish name, town, rating and review: ' + (permission ? 'YES' : 'NO — private feedback only') + '\n\nReview:\n' + text
    });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(ENDPOINT, { method: 'POST', body, signal: controller.signal });
      const result = await response.json();
      if (!response.ok || result.ok !== true) throw new Error();
      return reply(request, 202, 'Your review was received for moderation. It is not published automatically.');
    } catch {
      return reply(request, 502, 'We could not confirm receipt. Please try again later or email hello@rovardstudio.com.');
    } finally { clearTimeout(timer); }
  }
};
