/* =============================================
   AJAX do dashboard
*/
// AJAX do dashboard (estrutura da aula 16).
//
// Todos os eventos usam DELEGAÇÃO: o listener fica no `document` e, quando o
// evento "borbulha" até ele, verificamos qual elemento foi acionado com
// `closest()`. Assim:
//  - não dá erro em telas onde o elemento não existe;
//  - funciona com elementos inseridos depois via AJAX (o painel troca o HTML
//    a cada tela, e não precisamos registrar os listeners de novo).
//
// As URLs vêm dos atributos `data-url` (ou das constantes definidas no
// index.html, como `mensagensUrl`), porque este arquivo é estático e não
// aceita `{% url %}`.
//
// Convenções do HTML:
//   .btn-modal[data-url][data-titulo]   abre a URL no modal único
//   .form-modal                          form dentro do modal (criar/editar/excluir)
//   .form-pagina[data-voltar]            form que ocupa o painel (materiais, usuários)
//   .filtros-tabela[data-alvo]           campos [name] que filtram a tabela do alvo
//   [data-tabela][data-url]              tabela recarregada por AJAX
//   .pagina-ajax[data-url]               botão de paginação da tabela

const spinner = `
<div class="d-flex justify-content-center align-items-center" style="height: 200px;">
  <div class="spinner-border text-success" role="status">
    <span class="visually-hidden">Carregando...</span>
  </div>
</div>`;

const cabecalhoAjax = { "X-Requested-With": "XMLHttpRequest" };

// ---------- Requisição ----------

// fetch + tratamento padrão de autenticação/autorização (aula: erros 401 e 403).
// Devolve a resposta; se a sessão expirou ou não há permissão, avisa e interrompe.
function requisitar(url, opcoes = {}) {
  opcoes.headers = { ...cabecalhoAjax, ...(opcoes.headers || {}) };

  return fetch(url, opcoes).then(response => {
    if (response.status === 401) {
      return response.json().then(dados => {
        alert(dados.mensagem);
        window.location.href = document.body.dataset.urlLogin;
        throw dados;
      });
    }
    if (response.status === 403) {
      return response.json().then(dados => {
        meuModal.hide();
        alert(dados.mensagem);
        throw dados;
      });
    }
    return response;
  });
}

// Erros de rede/servidor: só avisa (as exceções 401/403 já foram tratadas acima).
function erroDeRede(erro) {
  if (erro && erro.mensagem) return;
  console.error(erro);
  alert("Não foi possível completar a operação. Verifique sua conexão e tente novamente.");
}

// ---------- Modal único ----------

const meuModal = new bootstrap.Modal("#modal");

// Abre o modal com um título e um conteúdo HTML.
// O conteúdo é sempre substituído por completo, então nada "sobra" da ação anterior.
function abrirModal(titulo, html, tamanho = "") {
  const dialogo = document.querySelector("#modal .modal-dialog");
  dialogo.classList.toggle("modal-lg", tamanho === "lg");
  document.querySelector("#div-mensagens").innerHTML = ""; // mensagens antigas não ficam por cima do modal
  document.querySelector("#modal .modal-title").innerText = titulo;
  document.querySelector("#modal .modal-body").innerHTML = html;
  meuModal.show();
}

// Mostra o spinner, busca o HTML da URL e coloca no corpo do modal.
function carregarNoModal(url, titulo, tamanho = "") {
  abrirModal(titulo, spinner, tamanho);
  requisitar(url)
    .then(response => response.text())
    .then(html => {
      document.querySelector("#modal .modal-body").innerHTML = html;
    })
    .catch(erro => { meuModal.hide(); erroDeRede(erro); });
}

// ---------- Mensagens (framework de mensagens do Django) ----------

function buscarMensagens() {
  return fetch(mensagensUrl, { headers: cabecalhoAjax })
    .then(response => response.text())
    .then(html => {
      document.querySelector("#div-mensagens").innerHTML = html;
      // some sozinha depois de alguns segundos
      document.querySelectorAll("#div-mensagens .alert").forEach(alerta => {
        setTimeout(() => bootstrap.Alert.getOrCreateInstance(alerta).close(), 6000);
      });
    });
}

// ---------- Tabelas (busca, filtros, paginação) ----------

// Carrega o partial da tabela e guarda a consulta atual (para atualizar depois
// de criar/editar/excluir mantendo a página e os filtros).
function carregarTabela(tabela, url) {
  tabela.style.opacity = "0.5";
  return requisitar(url)
    .then(response => response.text())
    .then(html => {
      tabela.innerHTML = html;
      tabela.dataset.atual = url;
    })
    .catch(erroDeRede)
    .finally(() => { tabela.style.opacity = ""; });
}

// Recarrega a tabela que estiver na tela, mantendo página e filtros.
function atualizarTabela() {
  const tabela = document.querySelector("#conteudoPrincipal [data-tabela]");
  if (!tabela) return Promise.resolve();
  return carregarTabela(tabela, tabela.dataset.atual || tabela.dataset.url);
}

// Monta a URL da tabela com os campos de filtro (sempre volta para a página 1).
function urlDosFiltros(filtros) {
  const tabela = document.querySelector(filtros.dataset.alvo);
  const parametros = new URLSearchParams();
  filtros.querySelectorAll("[name]").forEach(campo => {
    if (campo.value) parametros.set(campo.name, campo.value);
  });
  const texto = parametros.toString();
  return { tabela, url: tabela.dataset.url + (texto ? "?" + texto : "") };
}

// Busca: espera o usuário parar de digitar antes de consultar o servidor.
let esperaBusca;
document.addEventListener("input", function (evento) {
  const filtros = evento.target.closest(".filtros-tabela");
  if (!filtros || evento.target.tagName === "SELECT") return;
  clearTimeout(esperaBusca);
  esperaBusca = setTimeout(() => {
    const { tabela, url } = urlDosFiltros(filtros);
    carregarTabela(tabela, url);
  }, 300);
});

// Selects (situação, nível, localização, ordem...)
document.addEventListener("change", function (evento) {
  const filtros = evento.target.closest(".filtros-tabela");
  if (!filtros || evento.target.tagName !== "SELECT") return;
  const { tabela, url } = urlDosFiltros(filtros);
  carregarTabela(tabela, url);
});

// Paginação: os botões só têm data-url
document.addEventListener("click", function (evento) {
  const botao = evento.target.closest(".pagina-ajax[data-url]");
  if (!botao) return;
  evento.preventDefault();
  carregarTabela(botao.closest("[data-tabela]"), botao.dataset.url);
});

// ---------- Modal: abrir formulários, detalhes e confirmações ----------

document.addEventListener("click", function (evento) {
  const botao = evento.target.closest(".btn-modal");
  if (!botao) return;
  evento.preventDefault();
  carregarNoModal(botao.dataset.url, botao.dataset.titulo || "", botao.dataset.tamanho || "");
});

// Envio dos forms que estão no modal (criar, editar e excluir).
// O servidor responde:
//  - 200/201 (response.ok): deu certo -> fecha o modal e atualiza a tabela;
//  - 400: form inválido -> o corpo da resposta é o form com os erros;
//  - 409 e outros: a operação não pôde ser feita -> a mensagem vem em #div-mensagens.
document.addEventListener("submit", function (evento) {
  const form = evento.target.closest(".form-modal");
  if (!form) return;
  evento.preventDefault(); // evita a submissão "normal" do form

  const botao = form.querySelector("[type=submit]");
  if (botao) botao.disabled = true;

  requisitar(form.action, { method: "POST", body: new FormData(form) })
    .then(response => {
      if (response.status === 400) {
        return response.text().then(html => {
          document.querySelector("#modal .modal-body").innerHTML = html;
        });
      }
      meuModal.hide();
      if (response.ok) return atualizarTabela();
    })
    .then(buscarMensagens)
    .catch(erro => { if (botao) botao.disabled = false; erroDeRede(erro); });
});

// ---------- Formulários que ocupam o painel (materiais, usuários) ----------

// Sucesso: volta para a lista (data-voltar). Erro 400: o servidor devolve o
// formulário completo com os erros e ele substitui o conteúdo do painel.
document.addEventListener("submit", function (evento) {
  const form = evento.target.closest(".form-pagina");
  if (!form) return;
  evento.preventDefault();

  const botao = form.querySelector("[type=submit]");
  if (botao) botao.disabled = true;

  requisitar(form.action, { method: "POST", body: new FormData(form) })
    .then(response => {
      if (response.ok) {
        const nome = form.dataset.voltar;
        return carregarPagina(nome).then(() => { buscarMensagens(); });
      }
      return response.text().then(html => {
        injetarHTML(html);
        buscarMensagens();
        // leva o usuário até o primeiro erro do formulário
        const erro = document.querySelector("#conteudoPrincipal .lem-frm-error, #conteudoPrincipal .lem-frm-alert");
        if (erro) erro.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    })
    .catch(erro => { if (botao) botao.disabled = false; erroDeRede(erro); });
});

/* =============================================
   Busca do menu lateral
*/
(function () {
    const campo  = document.getElementById("sidebar-search-input");
    const menu   = document.getElementById("navigation");
    const vazio  = document.querySelector("[data-lte-search-empty]");
    if (!campo || !menu) return;

    // minúsculas e sem acento: "solicitacoes" encontra "Solicitações"
    function normalizar(texto) {
        return texto.toLowerCase()
            .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
            .trim();
    }

    function filtrar() {
        const termo = normalizar(campo.value);
        let cabecalho = null;        // título do grupo atual
        let itensDoGrupo = 0;        // quantos itens do grupo continuam visíveis
        let total = 0;

        function fecharGrupo() {
            if (cabecalho) cabecalho.hidden = termo !== "" && itensDoGrupo === 0;
        }

        Array.from(menu.children).forEach(function (li) {
            if (li.classList.contains("nav-header")) {
                fecharGrupo();
                cabecalho = li;
                itensDoGrupo = 0;
            } else if (li.classList.contains("nav-item")) {
                const nome = normalizar(li.textContent);
                const mostrar = termo === "" || nome.indexOf(termo) > -1;
                li.hidden = !mostrar;
                if (mostrar) { itensDoGrupo++; total++; }
            }
        });
        fecharGrupo();

        if (vazio) vazio.hidden = termo === "" || total > 0;
    }

    campo.addEventListener("input", filtrar);

    campo.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
            // Enter abre o primeiro resultado visível
            e.preventDefault();
            const primeiro = menu.querySelector(".nav-item:not([hidden]) .nav-link");
            if (primeiro) primeiro.click();
        } else if (e.key === "Escape" && campo.value) {
            // Esc limpa a busca (sem fechar o menu no celular)
            e.stopPropagation();
            campo.value = "";
            filtrar();
        }
    });
})();

/* =============================================
   Painel
*/
const conteudoPrincipal = document.getElementById("conteudoPrincipal");

const menus = document.querySelectorAll(".nav-link[data-page]");

// Insere o HTML e executa os scripts das páginas carregadas
function injetarHTML(html) {
    conteudoPrincipal.innerHTML = html;

    conteudoPrincipal.querySelectorAll("script").forEach(scriptAntigo => {
        const scriptNovo = document.createElement("script");

        Array.from(scriptAntigo.attributes).forEach(atributo => {
            scriptNovo.setAttribute(atributo.name, atributo.value);
        });

        scriptNovo.textContent = scriptAntigo.textContent;
        scriptAntigo.replaceWith(scriptNovo);
    });

    // Avisa as telas (scripts.js) que há conteúdo novo para inicializar
    document.dispatchEvent(new CustomEvent("lem:conteudo-carregado"));
}

window.injetarHTML = injetarHTML;

// Carrega uma página dentro do Dashboard
function carregarConteudo(url) {
    return requisitar(url)
        .then(response => {
            if (!response.ok) {
                throw new Error("Erro HTTP: " + response.status);
            }
            return response.text();
        })
        .then(html => {
            injetarHTML(html);
        })
        .catch(erroDeRede);
}

// Navegação do menu lateral
menus.forEach(menu => {
    menu.addEventListener("click", function(event) {
        event.preventDefault();

        menus.forEach(item => item.classList.remove("active"));
        this.classList.add("active");

        carregarPagina(this.dataset.page);
    });
});

// Abre uma página solicitada pela URL
const paginaInicial = new URLSearchParams(window.location.search).get("pagina");

if (paginaInicial) {
    carregarPagina(paginaInicial);

    const link = document.querySelector(
        `.nav-link[data-page="${paginaInicial}"]`
    );

    if (link) {
        link.classList.add("active");
    }
}

// Navegação entre as telas do painel (botões com data-acao)
document.addEventListener("click", function(e) {
    const botao = e.target.closest("[data-acao]");

    if (!botao) return;

    e.preventDefault();

    const acao = botao.dataset.acao;
    const id = botao.dataset.id;
    const urls = {
        "novo-usuario": "/dashboard/usuarios/novo/",
        "voltar-usuarios": "/dashboard/usuarios/",
        "novo-material": "/dashboard/materiais/novo/",
        "editar-material": `/dashboard/materiais/${id}/editar/`,
        "voltar-materiais": "/dashboard/materiais/",
    };

    if (urls[acao]) {
        carregarConteudo(urls[acao]);
    }
});

// Navegação das páginas (devolve a Promise para quem quiser esperar o carregamento)
function carregarPagina(pagina) {
    const telas = {
        usuarios: "/dashboard/usuarios/",
        etiquetas: "/dashboard/etiquetas/",
        materiais: "/dashboard/materiais/",
        perguntas: "/dashboard/perguntasfaq/",
        escolas: "/dashboard/escolas/",
    };

    if (pagina === "dashboard") {
        window.location.href = document.body.dataset.urlDashboard;
        return Promise.resolve();
    }

    if (telas[pagina]) {
        return carregarConteudo(telas[pagina]);
    }

    const titulos = {
        localizacao: "Localização",
        emprestimos: "Empréstimos",
        solicitacoes: "Solicitações",
        visitas: "Visitas",
        "Informações do Laboratório": "Informações do Laboratório",
        "Horários de funcionamento": "Horários de Funcionamento",
    };

    if (titulos[pagina]) {
        conteudoPrincipal.innerHTML = `
            <div class="app-content">
                <div class="container-fluid">
                    <h1>${titulos[pagina]}</h1>
                    <p>Esta tela ainda está em desenvolvimento.</p>
                </div>
            </div>
        `;
    }

    return Promise.resolve();
}

/* =============================================
   Grafico do home
*/
// Gráfico do Dashboard. Pode ser chamado de novo: window.initDashboardHome()
(function () {
function lerDados() {
    var padrao = { meses: ["Jan","Fev","Mar","Abr","Mai","Jun"], emprestimos: [0,0,0,0,0,0], devolucoes: [0,0,0,0,0,0] };
    var el = document.getElementById("lem-dash-grafico");
    if (!el) return padrao;
    try { var d = JSON.parse(el.textContent); return d && d.meses ? d : padrao; } catch (e) { return padrao; }
}
function initDashboardHome() {
    var alvo = document.querySelector("#lem-chart-emprestimos");
    if (!alvo || typeof ApexCharts === "undefined") return;
    alvo.innerHTML = "";
    var d = lerDados();
    new ApexCharts(alvo, {
    series: [{ name: "Empréstimos", data: d.emprestimos }, { name: "Devoluções", data: d.devolucoes }],
    chart: { height: 260, type: "area", toolbar: { show: false }, fontFamily: "inherit" },
    colors: ["#0b6e6a", "#14394f"],
    dataLabels: { enabled: false },
    stroke: { curve: "smooth", width: 2 },
    fill: { type: "gradient", gradient: { shadeIntensity: 1, opacityFrom: 0.18, opacityTo: 0.02, stops: [0, 95] } },
    grid: { borderColor: "#dde4e5", strokeDashArray: 3 },
    xaxis: { categories: d.meses },
    yaxis: { min: 0, forceNiceScale: true, labels: { formatter: function (v) { return Math.round(v); } } },
    legend: { position: "top", markers: { radius: 2 } },
    tooltip: { y: { formatter: function (v) { return v + " itens"; } } }
    }).render();
}
window.initDashboardHome = initDashboardHome;
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initDashboardHome);
else initDashboardHome();
})();

/* =============================================
   Menu lateral
*/
document.addEventListener("click", function (e) {
    const botao = e.target.closest('[data-lte-toggle="sidebar"]');

    if (botao) {
        e.preventDefault();
        if (window.innerWidth < 992) {
            // Celular/tablet: abre o menu por cima da página
            document.body.classList.toggle("sidebar-open");
        } else {
            // Tela grande: esconde e mostra o menu
            const recolhido = document.body.classList.toggle("menu-recolhido");
            try { localStorage.setItem("menuRecolhido", recolhido ? "1" : "0"); } catch (err) {}
        }
        return;
    }

    // Celular: clicar fora do menu fecha
    if (window.innerWidth < 992
        && document.body.classList.contains("sidebar-open")
        && !e.target.closest(".app-sidebar")) {
        document.body.classList.remove("sidebar-open");
    }
});

document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") document.body.classList.remove("sidebar-open");
});

// Lembra se o menu estava escondido ao recarregar a página
try {
    if (localStorage.getItem("menuRecolhido") === "1") {
        document.body.classList.add("menu-recolhido");
    }
} catch (err) {}

/* =============================================
   Tema init
*/
    (() => {
    'use strict';
    const root = document.documentElement;

    // Aplicações com seu próprio sistema de temas dispensam o modo de cores do AdminLTE
    // completamente, tanto aqui quanto no bundle.

    if (root.getAttribute('data-lte-color-mode') === 'off') {
        return;
    }

    const STORAGE_KEY = 'lte-theme';
    let stored = null;
    try {
        stored = localStorage.getItem(STORAGE_KEY);
    } catch {

    }
    // Espelhe a precedência definida em color-mode.ts: a escolha armazenada do visitante

    const authored = root.getAttribute('data-bs-theme');
    let resolved = 'light';
    if (stored === 'dark' || stored === 'light') {
        resolved = stored;
    } else if (authored === 'dark' || authored === 'light') {
        resolved = authored;
    } else if (globalThis.matchMedia('(prefers-color-scheme: dark)').matches) {
        resolved = 'dark';
    }
    root.setAttribute('data-bs-theme', resolved);
    root.style.colorScheme = resolved;
    // Valores de flag calculados aqui para que o bundle não os confunda com um
    // tema declarado pela página e pare de seguir a preferência do sistema operacional.
    if (resolved !== authored) {
        root.setAttribute('data-lte-theme-resolved', '');
    }
    })();