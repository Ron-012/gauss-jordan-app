/* ============================================================
   FILE:   www/js/ocr.js
   OWNER:  Track B (Scanning), name: ______
   STATUS: TODO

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

   PSEUDOCODE
   clean(rawText):
   1. Replace "×" with "*".
   2. Replace every dash/minus variant (−, –, —, ‒) with "-".
   3. Replace "＝" and "≡" with "=".
   4. Remove every character that is not one of:
        letters, digits, space, + - * / . = ;
   5. Split into lines, trim each, KEEP ONLY lines containing "=".
   6. Join the kept lines with "\n" and return.

   scanImage(file):
   1. If file is missing or not an image, reject with a clear message.
   2. If Tesseract is not defined (no internet, script failed),
      reject with "Scanning needs an internet connection the first time."
   3. Run Tesseract.recognize(file, 'eng') inside try/catch.
      Optional: pass a logger so the UI can show progress.
   4. Take result.data.text, pass it through clean().
   5. If the cleaned text is empty, reject with
      "No equations found. Try a clearer photo or type them in."
   6. Resolve with the cleaned text.

   DONE WHEN
   - clean() gives sensible output for a few hand-made strings
     (try one with "×", "−" and "＝" in it)
   - Tested on at least 5 real photos of printed systems
     (different lighting, angles, fonts). Record results in the
     README Project Log, "OCR test results" table.

   DO NOT EDIT: fraction.js, parser.js, solver.js, app.js, index.html
   ============================================================ */

function clean(rawText) {
  // TODO: implement following the pseudocode above
  throw new Error('clean() not implemented yet');
}

async function scanImage(file) {
  // TODO: implement following the pseudocode above
  throw new Error('scanImage() not implemented yet');
}

// Lets Node import clean() for quick checks. Do not remove.
if (typeof module !== 'undefined') module.exports = { clean, scanImage };
