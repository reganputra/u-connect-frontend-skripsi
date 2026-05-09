/**
 * Converts URLs in text to clickable hyperlinks
 * @param {string} text - The text to convert
 * @returns {string} - The HTML string with clickable links
 */
export function linkify(text) {
  if (!text || typeof text !== 'string') return text
  
  // URL pattern - matches http, https, www, and domain patterns
  const urlPattern = /(\b(https?|ftp):\/\/[-A-Z0-9+&@#\/%?=~_|!:,.;]*[-A-Z0-9+&@#\/%=~_|])|(\bwww\.[-A-Z0-9+&@#\/%?=~_|!:,.;]*[-A-Z0-9+&@#\/%=~_|])|(\b[-A-Z0-9+&@#\/%?=~_|!:,.;]*\.(com|org|net|edu|gov|mil|int|biz|info|mobi|name|aero|jobs|museum)\b)/gi
  
  return text.replace(urlPattern, function(url) {
    let href = url
    
    // Add protocol if missing
    if (url.match(/^www\./i)) {
      href = 'http://' + url
    } else if (!url.match(/^https?:\/\//i) && !url.match(/^www\./i)) {
      href = 'http://' + url
    }
    
    return `<a href="${href}" target="_blank" rel="noopener noreferrer" class="text-blue-600 hover:text-blue-800 underline break-all">${url}</a>`
  })
}

/**
 * Safe version of linkify that returns a Vue-compatible HTML string
 * @param {string} text - The text to convert
 * @returns {string} - The HTML string with clickable links
 */
export function safeLinkify(text) {
  if (!text || typeof text !== 'string') return text
  
  // Escape HTML first to prevent XSS
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
  
  return linkify(escaped)
}
