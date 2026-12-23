/* Expire the seasonal treatment even if the static site has not been rebuilt. */
(function () {
  'use strict';
  const body = document.body;
  const start = Date.parse(body.dataset.seasonStart);
  const end = Date.parse(body.dataset.seasonEnd);
  const now = Date.now();
  if (!Number.isFinite(start) || !Number.isFinite(end) || now < start || now >= end) {
    body.removeAttribute('data-seasonal');
  }
})();
