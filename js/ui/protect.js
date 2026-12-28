// The pictures can't be saved with the browser's own means (Quỳnh Anh, Dec 28: "chặn download all
// ảnh dự án"): no right-click menu on a picture, no dragging it out, no press-and-hold menu on a
// phone (css/base.css), no Cmd/Ctrl+S. Links and texts keep their normal menu. This only stops
// ordinary saving: a screenshot can't be prevented by a web page.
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
