const video = document.querySelector('video');
const buttons = [...document.querySelectorAll('button[data-start]')];
for (const button of buttons) {
  button.addEventListener('click', () => {
    video.currentTime = Number(button.dataset.start);
    video.play();
  });
}
video.addEventListener('timeupdate', () => {
  const current = buttons.findLast(button => Number(button.dataset.start) <= video.currentTime);
  for (const button of buttons) {
    if (button === current) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  }
});
