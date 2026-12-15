  document.addEventListener('DOMContentLoaded', function () {
    var campoSenha = document.getElementById('senha');
    var botao = document.getElementById('toggleSenha');
    var icone = document.getElementById('iconeSenha');

    if (!campoSenha || !botao || !icone) { return; }

    botao.addEventListener('click', function () {
      var estaOculta = campoSenha.type === 'password';

      campoSenha.type = estaOculta ? 'text' : 'password';
      icone.className = estaOculta ? 'bi bi-eye-slash' : 'bi bi-eye';
      botao.setAttribute('aria-label', estaOculta ? 'Ocultar senha' : 'Mostrar senha');
      botao.setAttribute('aria-pressed', estaOculta ? 'true' : 'false');
    });
  });