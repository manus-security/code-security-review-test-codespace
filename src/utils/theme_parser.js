const ALLOWED_MODES = new Set(['light', 'dark']);

function parseThemeCookie(encoded) {
  if (typeof encoded !== 'string' || encoded.length > 256) {
    return { mode: 'light', density: 'comfortable' };
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64').toString('utf8'));
    const mode = ALLOWED_MODES.has(parsed.mode) ? parsed.mode : 'light';
    const density = parsed.density === 'compact' ? 'compact' : 'comfortable';
    return { mode, density };
  } catch (_) {
    return { mode: 'light', density: 'comfortable' };
  }
}

module.exports = { parseThemeCookie };
