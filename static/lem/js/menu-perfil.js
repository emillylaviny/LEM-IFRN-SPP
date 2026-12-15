/* ==========================================================
   Menu de perfil da navbar
   Abre/fecha com clique, fecha com Esc e clique fora,
   e navega pelos itens com as setas do teclado.
   Usado em: templates/base.html
   ========================================================== */

(function () {
  var raiz = document.getElementById('perfil');
  if (!raiz) return;

  var btn  = document.getElementById('perfil-btn');
  var menu = document.getElementById('perfil-menu');

  function itens() { return [].slice.call(menu.querySelectorAll('[role="menuitem"]')); }

  function abrir(sim, focarPrimeiro) {
    menu.hidden = !sim;
    btn.setAttribute('aria-expanded', sim);
    raiz.classList.toggle('aberto', sim);
    if (sim && focarPrimeiro) itens()[0].focus();
  }

  btn.addEventListener('click', function () { abrir(menu.hidden); });

  document.addEventListener('click', function (e) {
    if (!raiz.contains(e.target)) abrir(false);
  });

  raiz.addEventListener('focusout', function (e) {
    if (e.relatedTarget && !raiz.contains(e.relatedTarget)) abrir(false);
  });

  raiz.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !menu.hidden) {
      abrir(false);
      btn.focus();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (menu.hidden) { abrir(true, true); return; }
      var lista = itens();
      var i = lista.indexOf(document.activeElement);
      i = e.key === 'ArrowDown' ? (i + 1) % lista.length : (i - 1 + lista.length) % lista.length;
      lista[i].focus();
    }
  });
})();