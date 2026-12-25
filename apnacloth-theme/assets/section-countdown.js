/* Countdown: shows the days, hours, minutes and seconds left until the sale ends.
   Updates every second. When the time is up, it shows the "sale has ended" text. */

const pad = (number) => String(Math.floor(number)).padStart(2, '0');

function startCountdown(countdown) {
  const end = Date.parse(countdown.dataset.end);

  // A wrong date, for example "31-12-2026": hide the section instead of showing nonsense
  if (Number.isNaN(end)) {
    countdown.hidden = true;
    return;
  }

  const numbers = countdown.querySelectorAll('[data-unit]');

  // Returns false when the sale is over, so the timer can stop
  const update = () => {
    const left = end - Date.now();
    if (left <= 0) {
      countdown.querySelector('[data-countdown-timer]').hidden = true;
      countdown.querySelector('[data-countdown-ended]').hidden = false;
      return false;
    }
    const values = {
      days: left / 86400000,
      hours: (left / 3600000) % 24,
      minutes: (left / 60000) % 60,
      seconds: (left / 1000) % 60,
    };
    numbers.forEach((number) => {
      number.textContent = pad(values[number.dataset.unit]);
    });
    return true;
  };

  if (!update()) return;
  const timer = setInterval(() => {
    // Stop when the section is gone, for example after a change in the theme editor
    if (!countdown.isConnected || !update()) clearInterval(timer);
  }, 1000);
}

document.querySelectorAll('[data-countdown]').forEach(startCountdown);

// The theme editor draws the section again after each change
document.addEventListener('shopify:section:load', (event) => {
  event.target.querySelectorAll('[data-countdown]').forEach(startCountdown);
});
