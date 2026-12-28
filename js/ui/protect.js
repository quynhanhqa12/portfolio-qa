// The pictures can't be saved with the browser's own means (Quỳnh Anh, Dec 28: "chặn download all
// ảnh dự án"): no right-click menu on a picture, no dragging it out, no press-and-hold menu on a
// phone (css/base.css), no Cmd/Ctrl+S. Links and texts keep their normal menu. This only stops
// ordinary saving. A screenshot can't be prevented by a web page, see the end of this file.
const hasPicture = (event) =>
  event.target instanceof Element &&
  (event.target.closest('img') ||
    document.elementsFromPoint(event.clientX, event.clientY).some((node) => node.tagName === 'IMG'));

document.addEventListener('contextmenu', (event) => {
  if (hasPicture(event)) event.preventDefault();
});

document.addEventListener('dragstart', (event) => {
  const node = event.target;
  if (node instanceof Element && (node.closest('img') || node.querySelector('img'))) event.preventDefault();
});

document.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 's') event.preventDefault();
});

// Screenshot shortcuts blur the pictures (Quỳnh Anh, Dec 28: "ảnh chụp về sẽ vỡ và mờ"). Every one
// on a computer starts with Cmd+Shift (Mac: 3, 4, 5) or Win+Shift (Windows: S), and the page sees
// those two keys before the picture is taken. On a phone the page only sees the three-finger swipe
// some Android phones use; it gets no sign of the phone's buttons, of a screen recording or of a
// screenshot program opened with the mouse. The key release is often not reported, so the pictures
// come back after 5 s (Quỳnh Anh; 8 s was too long), or once the screenshot tool gives the focus back.
const BLUR_MS = 5000;
let blurTimer = 0;

const showPictures = () => {
  if (document.hasFocus()) document.documentElement.classList.remove('is-captured');
  else blurTimer = setTimeout(showPictures, 500);
};

const blurPictures = () => {
  document.documentElement.classList.add('is-captured');
  clearTimeout(blurTimer);
  blurTimer = setTimeout(showPictures, BLUR_MS);
};

const onKey = (event) => {
  if ((event.metaKey && event.shiftKey) || event.key === 'PrintScreen') blurPictures();
};
window.addEventListener('keydown', onKey, true);
window.addEventListener('keyup', onKey, true); // Windows reports PrintScreen only on release
window.addEventListener('touchstart', (event) => event.touches.length > 2 && blurPictures(), { capture: true, passive: true });
