const DEFAULT_ENDPOINT = 'http://127.0.0.1:7676/weather';

/**
 * Edge Weather block.
 *
 * <div class="edge-weather block">
 *   <div><div>https://edge-function-host/weather</div></div>   <- optional endpoint
 * </div>
 *
 * @param {Element} block The edge-weather block element
 */
export default async function decorate(block) {
  const endpoint = block.querySelector('a')?.href
    || block.textContent.trim()
    || DEFAULT_ENDPOINT;

  block.textContent = '';
  const message = document.createElement('p');
  message.className = 'edge-weather-message';
  message.setAttribute('aria-live', 'polite');
  message.textContent = 'Loading weather...';
  block.append(message);

  try {
    const resp = await fetch(endpoint);
    if (!resp.ok) throw new Error(`Edge function responded with ${resp.status}`);
    message.textContent = await resp.text();
  } catch (e) {
    message.textContent = 'Weather is currently unavailable.';
    block.classList.add('edge-weather-error');
  }
}
