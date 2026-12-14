// Envio da nova dúvida por AJAX (aula 16).
// Usa delegação de eventos: o formulário é substituído quando o servidor
// devolve os erros, e o listener continua funcionando.
//
// `mensagensUrl` é definida no template (index.html do site).

const cabecalhoAjax = { "X-Requested-With": "XMLHttpRequest" };

// Busca as mensagens do Django e mostra no contêiner fixo da página.
function buscarMensagens() {
  return fetch(mensagensUrl, { headers: cabecalhoAjax })
    .then(response => response.text())
    .then(html => {
      const area = document.querySelector("#div-mensagens-ajax");
      area.innerHTML = html;
      area.querySelectorAll(".alert").forEach(alerta => {
        setTimeout(() => bootstrap.Alert.getOrCreateInstance(alerta).close(), 6000);
      });
    });
}

document.addEventListener("submit", function (evento) {
  const form = evento.target.closest(".form-duvida");
  if (!form) return;
  evento.preventDefault(); // evita a submissão "normal" do form

  const botao = form.querySelector("[type=submit]");
  if (botao) botao.disabled = true;

  fetch(form.action, {
    method: "POST",
    body: new FormData(form),
    headers: cabecalhoAjax,
  })
    .then(response => {
      if (response.status === 401) {
        // não está logado: avisa e leva para o login (volta para esta seção depois)
        return response.json().then(dados => {
          alert(dados.mensagem);
          window.location.href = dados.login_url;
        });
      }

      if (response.ok) {
        // deu certo: limpa o campo, fecha o modal e mostra a mensagem
        // (form.reset() não serve: após um erro 400 o "valor padrão" do campo é o texto antigo)
        form.querySelectorAll("textarea, input:not([type=hidden])").forEach(campo => { campo.value = ""; });
        form.querySelectorAll(".dv-modal-erro").forEach(erro => erro.remove());
        document.querySelector("#fechar-modal-duvida").click();
        return buscarMensagens();
      }

      // 400: o servidor devolveu o formulário com os erros
      return response.text().then(html => {
        document.querySelector("#form-duvida-container").innerHTML = html;
        const campo = document.querySelector("#form-duvida-container textarea");
        if (campo) campo.focus();
      });
    })
    .catch(erro => {
      console.error(erro);
      alert("Não foi possível enviar a pergunta. Verifique sua conexão e tente novamente.");
    })
    .finally(() => { if (botao && botao.isConnected) botao.disabled = false; });
});