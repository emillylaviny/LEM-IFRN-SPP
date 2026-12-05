document.querySelectorAll(".faq-question-toggle").forEach(function(botao) {
  botao.addEventListener("click", function() {
    const idResposta = botao.getAttribute("aria-controls");
    const resposta = document.getElementById(idResposta);

    const vaiAbrir = resposta.hidden;

    resposta.hidden = !vaiAbrir;
    botao.setAttribute("aria-expanded", vaiAbrir);
    botao.setAttribute(
      "aria-label",
      vaiAbrir ? "Ocultar resposta" : "Mostrar resposta"
    );

    botao.closest(".faq-question-card").classList.toggle("faq-aberta", vaiAbrir);
  });
});