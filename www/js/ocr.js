/* ============================================================
   FILE:   www/js/ocr.js
   OWNER:  Track B (Scanning), name: ______
   STATUS: DONE

   PURPOSE
   Read a photo of a printed system of equations and return text
   for the user to review. It NEVER solves anything.

   CONTRACT (README section 5, do not change)
   scanImage(file: File) -> Promise<string>   // cleaned text
   clean(rawText: string) -> string           // normalizes OCR output
   - On failure, scanImage rejects with an Error whose message is
     readable by a normal person (e.g. "Could not read the image.
     Try a clearer, well-lit photo.")
   - Tesseract.js is loaded in index.html from jsdelivr, so the
     global "Tesseract" is available in the browser.
   ============================================================ */

function clean(rawText) {
  if (typeof rawText !== 'string') return ''

  // Normalize the characters OCR commonly gets from math notation.
  var text = rawText
    .replace(/×/g, '*')
    .replace(/[−–—‒]/g, '-')
    .replace(/[＝≡]/g, '=')
    // Keep line breaks so we can still split into separate equations.
    .replace(/[^A-Za-z0-9 +\-*/.;=\r\n]/g, '')

  return text
    .split(/\r?\n/)
    .map(function (line) { return line.trim() })
    .filter(function (line) { return line.indexOf('=') !== -1 })
    .join('\n')
}

async function scanImage(file) {
  if (!file) {
    throw new Error('No image selected. Choose a photo of your equations.')
  }

  if (typeof file.type !== 'string' || file.type.indexOf('image/') !== 0) {
    throw new Error('That file is not an image. Choose a photo or screenshot of your equations.')
  }

  if (typeof Tesseract === 'undefined' || typeof Tesseract.recognize !== 'function') {
    throw new Error('Scanning needs an internet connection the first time.')
  }

  var result
  try {
    result = await Tesseract.recognize(file, 'eng', {
      logger: function (message) {
        if (message.status === 'recognizing text') {
          console.log('Scanning: ' + Math.round(message.progress * 100) + '%')
        }
      },
    })
  } catch (err) {
    throw new Error('Could not read the image. Try a clearer, well-lit photo.')
  }

  var rawText = result && result.data && result.data.text ? result.data.text : ''
  var cleaned = clean(rawText)

  if (cleaned === '') {
    throw new Error('No equations found. Try a clearer photo or type them in.')
  }

  return cleaned
}

// Lets Node import clean() for quick checks. Do not remove.
if (typeof module !== 'undefined') module.exports = { clean, scanImage };
