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

document.addEventListener("click", function(e) {
    const botao = e.target.closest(".lem-frm-btn--primary");

});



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
    return fetch(url, {
        headers: {
            "X-Requested-With": "XMLHttpRequest"
        }
    })
    .then(response => {
        if (!response.ok) {
            throw new Error("Erro HTTP: " + response.status);
        }

        return response.text();
    })
    .then(html => {
        injetarHTML(html);
    })
    .catch(error => {
        console.error("Erro ao carregar página:", error);
    });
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

document.addEventListener('click', function(event) {

    const link = event.target.closest('[data-lem-navegar], [data-lem-voltar]');

    if (!link) return;

    event.preventDefault();

    const url = link.getAttribute('href');

    fetch(url)
        .then(response => {
            if (!response.ok) {
                throw new Error('Erro ao carregar a página.');
            }

            return response.text();
        })
        .then(html => {
            injetarHTML(html);
        })
        .catch(error => {
            console.error(error);
        });

});

// Visualizar informações do usuário
document.addEventListener("click", async function(e) {
    const botao = e.target.closest('[data-acao="ver"]');

    if (!botao) return;

    e.preventDefault();

    const id = botao.dataset.id;

    try {
        const response = await fetch(`/usuarios/visualizar/${id}/`);

        if (!response.ok) {
            throw new Error("Erro ao carregar usuário");
        }

        const html = await response.text();

        // Remove modal anterior, caso exista
        document.getElementById("modalVisualizarUsuario")?.remove();

        // Adiciona o modal ao documento
        document.body.insertAdjacentHTML("beforeend", html);

        const modalElemento = document.getElementById("modalVisualizarUsuario");
        const modal = new bootstrap.Modal(modalElemento);

        modalElemento.addEventListener("hidden.bs.modal", function() {
            modalElemento.remove();
        }, { once: true });

        modal.show();

    } catch (error) {
        console.error("Erro ao visualizar usuário:", error);
        alert("Não foi possível carregar as informações do usuário.");
    }
});


// Navegação de cadastro, edição, visualização e retorno
document.addEventListener("click", function(e) {
    const botao = e.target.closest("[data-acao]");

    if (!botao) return;

    e.preventDefault();

    const acao = botao.dataset.acao;
    const id = botao.dataset.id;
    let url = "";

    // Usuários
    if (acao === "novo-usuario") {
        url = "/dashboard/usuarios/formulario/";
    } else if (acao === "editar") {
        url = `/usuarios/editar/${id}/`;
    } else if (acao === "voltar-usuarios") {
        url = "/dashboard/usuarios/";
    }

    // Materiais
    else if (acao === "novo-material") {
        url = "/dashboard/materiais/novo/";
    } else if (acao === "editar-material") {
        url = `/dashboard/materiais/${id}/editar/`;
    } else if (acao === "visualizar-material") {
        url = `/dashboard/materiais/${id}/visualizar/`;
    } else if (acao === "voltar-materiais") {
        url = "/dashboard/materiais/";
    }

    if (url) {
        carregarConteudo(url);
    }
});


// Envio do formulário de usuário
document.addEventListener("click", function(e) {
    const botao = e.target.closest(".lem-frm-btn--primary");

    if (!botao) return;

    const form = botao.closest("form") ||
        document.querySelector("form[data-form-usuario]");

    if (!form) {
        console.error("Formulário de usuário não encontrado.");
        return;
    }

    e.preventDefault();

    if (!form.reportValidity()) return;

    form.requestSubmit();
});


// Envio do formulário de materiais
document.addEventListener("submit", async function(e) {
    const form = e.target.closest("form[data-form-material]");

    if (!form) return;

    e.preventDefault();

    const botao = form.querySelector('button[type="submit"]');

    if (botao) {
        botao.disabled = true;
    }

    try {
        const response = await fetch(form.action, {
            method: "POST",
            body: new FormData(form),
            headers: {
                "X-Requested-With": "XMLHttpRequest"
            }
        });

        const html = await response.text();

        if (!response.ok) {
            console.error("Resposta do servidor:", html);
            throw new Error("Erro HTTP: " + response.status);
        }

        // Após salvar, retorna ao Dashboard na aba Materiais
        if (response.redirected) {
            window.location.href = response.url;
            return;
        }

        // Se houver erros de validação, exibe novamente o formulário
        injetarHTML(html);

    } catch (error) {
        console.error("Erro ao salvar material:", error);

        if (botao) {
            botao.disabled = false;
        }
    }
});


document.addEventListener("submit", async function(e) {
    const form = e.target.closest("form[data-form-usuario]");

    if (!form) return;

    e.preventDefault();

    const botao = form.querySelector(".lem-frm-btn--primary");

    if (botao) botao.disabled = true;

    try {
        const response = await fetch(form.action, {
            method: "POST",
            body: new FormData(form),
            headers: {
                "X-Requested-With": "XMLHttpRequest"
            }
        });

        const html = await response.text();

        if (!response.ok) {
            console.error("Resposta do servidor:", html);
            throw new Error("Erro HTTP: " + response.status);
        }

        if (response.redirected) {
            window.location.href = response.url;
            return;
        }

        injetarHTML(html);

    } catch (error) {
        console.error("Erro ao salvar usuário:", error);

        if (botao) botao.disabled = false;
    }
});

// Navegação das páginas
function carregarPagina(pagina, id = null) {

    switch (pagina) {

        case "dashboard":
            window.location.href = document.body.dataset.urlDashboard;
            break;

        case "usuarios":
            carregarConteudo("/dashboard/usuarios/");
            break;

        case "etiquetas":
            carregarConteudo("/dashboard/etiquetas/");
            break;

        case "materiais":
            carregarConteudo("/dashboard/materiais/");
            break;

        case "perguntas":
            carregarConteudo("/dashboard/perguntasfaq/");
            break;

        case "escolas":
            carregarConteudo("/dashboard/escolas/");
            break;

        case "localizacao":
            conteudoPrincipal.innerHTML = `
                <div class="app-content">
                    <div class="container-fluid">
                        <h1>Localização</h1>
                        <p>Conteúdo da página de localização.</p>
                    </div>
                </div>
            `;
            break;

        case "emprestimos":
            conteudoPrincipal.innerHTML = `
                <div class="app-content">
                    <div class="container-fluid">
                        <h1>Empréstimos</h1>
                        <p>Conteúdo da página de empréstimos.</p>
                    </div>
                </div>
            `;
            break;

        case "solicitacoes":
            conteudoPrincipal.innerHTML = `
                <div class="app-content">
                    <div class="container-fluid">
                        <h1>Solicitações</h1>
                        <p>Conteúdo da página de solicitações.</p>
                    </div>
                </div>
            `;
            break;

        case "visitas":
            conteudoPrincipal.innerHTML = `
                <div class="app-content">
                    <div class="container-fluid">
                        <h1>Visitas</h1>
                        <p>Conteúdo da página de visitas.</p>
                    </div>
                </div>
            `;
            break;

        case "Informações do Laboratório":
            conteudoPrincipal.innerHTML = `
                <div class="app-content">
                    <div class="container-fluid">
                        <h1>Informações do Laboratório</h1>
                        <p>Conteúdo das informações do laboratório.</p>
                    </div>
                </div>
            `;
            break;

        case "Horários de funcionamento":
            conteudoPrincipal.innerHTML = `
                <div class="app-content">
                    <div class="container-fluid">
                        <h1>Horários de Funcionamento</h1>
                        <p>Conteúdo dos horários de funcionamento.</p>
                    </div>
                </div>
            `;
            break;

        case 'visualizar':
            carregarConteudo(`/dashboard/usuarios/visualizar/${id}/`);
            break;
    }
}

function mostrarAviso(texto, tipo) {
    document.getElementById("avisoUsuarios")?.remove();
    const div = document.createElement("div");
    div.id = "avisoUsuarios";
    div.className = `alert alert-${tipo} alert-dismissible fade show`;
    div.setAttribute("role", "alert");
    div.textContent = texto;
    const fechar = document.createElement("button");
    fechar.type = "button";
    fechar.className = "btn-close";
    fechar.setAttribute("data-bs-dismiss", "alert");
    fechar.setAttribute("aria-label", "Fechar");
    div.appendChild(fechar);
    (conteudoPrincipal.querySelector(".container-fluid") || conteudoPrincipal).prepend(div);
}

function confirmarExclusao() {
    return new Promise(resolve => {
        document.getElementById("modalConfirmarExclusao")?.remove();
        document.body.insertAdjacentHTML("beforeend", `
        <div class="modal fade" id="modalConfirmarExclusao" tabindex="-1" aria-hidden="true">
          <div class="modal-dialog modal-dialog-centered"><div class="modal-content">
            <div class="modal-header"><h5 class="modal-title">Excluir usuário</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button></div>
            <div class="modal-body">Tem certeza que deseja excluir este usuário? Esta ação não pode ser desfeita.</div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
              <button type="button" class="btn btn-danger" id="btnConfirmarExclusao">Excluir</button>
            </div></div></div></div>`);
        const el = document.getElementById("modalConfirmarExclusao");
        const modal = new bootstrap.Modal(el);
        let confirmado = false;
        el.querySelector("#btnConfirmarExclusao").addEventListener("click", () => { confirmado = true; modal.hide(); });
        el.addEventListener("hidden.bs.modal", () => { el.remove(); resolve(confirmado); }, { once: true });
        modal.show();
    });
}

document.addEventListener("submit", async function (e) {
    const form = e.target.closest('form[action*="/dashboard/usuarios/excluir/"]');
    if (!form) return;
    console.log("FORMULÁRIO ENCONTRADO:", form);

    e.preventDefault();

    if (!(await confirmarExclusao())) return;   // Cancelar = não faz nada

    try {
        const response = await fetch(form.action, {
            method: "POST",
            body: new FormData(form),
            headers: { "X-Requested-With": "XMLHttpRequest", "Accept": "application/json" }
        });

        let dados = null;
        try { dados = await response.json(); } catch (_) {}

        if (response.status === 401) {
            alert(dados?.mensagem || "Sessão expirada.");
            window.location.href = document.body.dataset.urlLogin;
            return;
        }

        if (!response.ok || !dados) {
            mostrarAviso(dados?.mensagem || `Erro ao excluir (HTTP ${response.status}).`, "danger");
            return;
        }

        await carregarConteudo("/dashboard/usuarios/");
        mostrarAviso(dados.mensagem, "success");

    } catch (erro) {
        mostrarAviso("Falha de conexão: " + erro.message, "danger");
    }
});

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