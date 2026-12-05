document.addEventListener("DOMContentLoaded", function () {

    const modal = document.getElementById("modal-nova-duvida");
    const abrir = document.getElementById("abrir-modal-duvida");
    const fechar = document.getElementById("fechar-modal-duvida");
    const cancelar = document.getElementById("cancelar-modal-duvida");

    if (!modal || !abrir) return;

    function abrirModal() {
        modal.hidden = false;
        document.body.style.overflow = "hidden";

        const campo = modal.querySelector("textarea, input:not([type=hidden])");

        if (campo) {
            campo.focus();
        }
    }

    function fecharModal() {
        modal.hidden = true;
        document.body.style.overflow = "";
        abrir.focus();
    }

    abrir.addEventListener("click", abrirModal);

    fechar.addEventListener("click", fecharModal);
    cancelar.addEventListener("click", fecharModal);

    // Fecha ao clicar fora da caixa
    modal.addEventListener("click", function (event) {
        if (event.target === modal) {
            fecharModal();
        }
    });

    // Fecha com a tecla ESC
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && !modal.hidden) {
            fecharModal();
        }
    });

    // Reabre automaticamente se o formulário apresentar erros
    if (modal.dataset.abrir === "true") {
        abrirModal();
    }

});


(function () {
  var cards  = document.querySelectorAll('[data-dv-card]');
  var input  = document.getElementById('dv-busca');
  var status = document.getElementById('dv-status');
  var vazio  = document.getElementById('dv-sem-resultado');
  var padrao = status ? status.textContent : '';

  function normalizar(t) {
    return (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  // abrir / fechar cada caixinha
  cards.forEach(function (card) {
    var botao = card.querySelector('.dv-q');
    botao.addEventListener('click', function () {
      var abrir = !card.classList.contains('is-open');
      card.classList.toggle('is-open', abrir);
      botao.setAttribute('aria-expanded', abrir ? 'true' : 'false');
    });
  });

  // busca
  if (!input) return;
  input.addEventListener('input', function () {
    var termo = normalizar(input.value.trim());
    var achadas = 0;

    cards.forEach(function (card) {
      var combina = !termo || normalizar(card.textContent).indexOf(termo) !== -1;
      card.hidden = !combina;
      if (combina) achadas++;
    });

    if (vazio) vazio.hidden = !(termo && achadas === 0 && cards.length > 0);
    if (status) {
      status.textContent = !termo ? padrao
        : achadas + (achadas === 1 ? ' resultado' : ' resultados') + ' para “' + input.value.trim() + '”';
    }
  });
})();