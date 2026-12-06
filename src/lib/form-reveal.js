// Shared by the standalone landing pages (/skills, /startup-skills, /starter-kit).
// A GHL form iframe is created only when the visitor clicks its button, so the provider is not contacted on page view.
// Markup: <button data-form-url="..." data-form-title="..." aria-controls="signup" aria-expanded="false">
for (const button of document.querySelectorAll('button[data-form-url]')) {
  const box = document.getElementById(button.getAttribute('aria-controls'));
  button.addEventListener('click', () => {
    if (!box.firstChild) {
      const frame = document.createElement('iframe');
      frame.src = button.dataset.formUrl;
      frame.title = button.dataset.formTitle;
      box.appendChild(frame);
    }
    box.classList.add('open');
    button.setAttribute('aria-expanded', 'true');
    box.scrollIntoView({behavior: 'smooth', block: 'center'});
  });
}
