document.addEventListener('DOMContentLoaded', function () {
  var form = document.getElementById('form-login');
  if (!form) return;

  var campos = [
    { input: document.getElementById('usuario'), erro: document.getElementById('erro-usuario'),
      mensagem: 'Informe seu CPF ou e-mail.', aparar: true },
    { input: document.getElementById('senha'), erro: document.getElementById('erro-senha'),
      mensagem: 'Informe sua senha.', aparar: false }
  ].filter(function (c) { return c.input && c.erro; });

  function mostrarErro(c, texto) {
    c.erro.textContent = texto;
    c.input.classList.toggle('campo-invalido', !!texto);
    if (texto) { c.input.setAttribute('aria-invalid', 'true'); }
    else { c.input.removeAttribute('aria-invalid'); }
  }

  function vazio(c) {
    var v = c.input.value;
    return (c.aparar ? v.trim() : v) === '';
  }

  // Ao enviar: bloqueia se houver campo vazio e mostra a mensagem de cada um
  form.addEventListener('submit', function (e) {
    var primeiroVazio = null;

    campos.forEach(function (c) {
      if (vazio(c)) {
        mostrarErro(c, c.mensagem);
        if (!primeiroVazio) primeiroVazio = c;
      } else {
        mostrarErro(c, '');
      }
    });

    if (primeiroVazio) {
      e.preventDefault();
      primeiroVazio.input.focus();
    }
  });

  // Some assim que o usuário começa a corrigir
  campos.forEach(function (c) {
    c.input.addEventListener('input', function () {
      if (!vazio(c)) mostrarErro(c, '');
    });
  });
});