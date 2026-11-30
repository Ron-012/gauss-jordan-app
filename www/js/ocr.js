// Reads a photo of printed equations and returns text for the user to review and edit.
// It never solves anything.
//
// scanImage(file) -> Promise<string>   rejects with a readable Error on failure
// clean(rawText)  -> string            normalizes OCR output
// Needs the global "Tesseract" (loaded from a CDN in index.html).

// Fix symbols OCR commonly gets wrong, drop stray characters, keep only lines with "=".
function clean(rawText) {
  return rawText
    .replace(/×/g, '*')
    .replace(/[−–—‒]/g, '-')
    .replace(/[＝≡]/g, '=')
    .replace(/[^A-Za-z0-9 +\-*/.;=\r\n]/g, '')
    .split(/\r?\n/)
    .map(function (line) { return line.trim(); })
    .filter(function (line) { return line.indexOf('=') !== -1; })
    .join('\n');
}

async function scanImage(file) {
  if (!file) {
    throw new Error('No image selected. Choose a photo of your equations.');
  }
  if (file.type.indexOf('image/') !== 0) {
    throw new Error('That file is not an image. Choose a photo or screenshot of your equations.');
  }
  if (typeof Tesseract === 'undefined') {
    throw new Error('Scanning needs an internet connection the first time.');
  }

  var result;
  try {
    result = await Tesseract.recognize(file, 'eng');
  } catch (err) {
    throw new Error('Could not read the image. Try a clearer, well-lit photo.');
  }

  var cleaned = clean(result.data.text || '');
  if (cleaned === '') {
    throw new Error('No equations found. Try a clearer photo or type them in.');
  }
  return cleaned;
}

if (typeof module !== 'undefined') module.exports = { clean, scanImage };  // for the Node tests