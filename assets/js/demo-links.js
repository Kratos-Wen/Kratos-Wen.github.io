(() => {
  researchDemos.forEach((work) => {
    document.querySelectorAll(`[data-cite-key="${work.key}"]`).forEach((cite) => {
      const link = document.createElement('a');
      link.href = `demos.html#${work.id}`; link.textContent = 'Demo';
      link.setAttribute('aria-label', `${work.name}: demo and explanation`);
      cite.before(link, document.createTextNode(' '));
    });
  });
})();
