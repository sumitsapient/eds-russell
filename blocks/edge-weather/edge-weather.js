const DEFAULT_ENDPOINT = '/api/weather';
const LOCAL_EDGE_FUNCTION = 'http://127.0.0.1:7676';

/**
 * Edge Weather block.
 *
 * <div class="edge-weather block">
 *   <div><div>/api/weather</div></div>   <- optional endpoint (default /api/weather)
 * </div>
 *
 * @param {Element} block The edge-weather block element
 */
export default async function decorate(block) {
  const configured = block.querySelector('a')?.getAttribute('href')
    || block.textContent.trim()
    || DEFAULT_ENDPOINT;
  // Relative paths are served by the CDN; locally they go to the local edge function server
  const isLocal = window.location.hostname === 'localhost';
  const endpoint = isLocal && configured.startsWith('/') ? `${LOCAL_EDGE_FUNCTION}${configured}` : configured;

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
