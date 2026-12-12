/* =============================================
   Busca de funcionalidades na barra superior
   Usa: carregarConteudo() e conteudoPrincipal (index.js)
*/
(function () {
    "use strict";

    var form = document.getElementById("lem-busca");
    if (!form) return;

    var campo = document.getElementById("navbar-search-input");
    var lista = document.getElementById("lem-busca-lista");
    var abrirMobile = document.getElementById("lem-busca-abrir");

    var urlDashboard = document.body.dataset.urlDashboard;

    /* Somente as telas que já funcionam. Para incluir uma nova, adicione aqui. */
    var TELAS = {
        dashboard: { nome: "Dashboard", url: null },
        materiais: { nome: "Materiais", url: urlDashboard + "materiais/" },
        etiquetas: { nome: "Etiquetas", url: urlDashboard + "etiquetas/" },
        usuarios:  { nome: "Usuários", url: urlDashboard + "usuarios/" },
        escolas:   { nome: "Escolas", url: urlDashboard + "escolas/" },
        perguntas: { nome: "Perguntas frequentes", url: urlDashboard + "perguntasfaq/" }
    };

    // [id, tela, título, palavras-chave, tipo de ação, seletor, dica]
    var ITENS = [
        ["dash", "dashboard", "Abrir Dashboard", "inicio painel home", "abrir"],
        ["dash-indicadores", "dashboard", "Indicadores gerais", "totais materiais cadastrados emprestimos ativos solicitacoes pendentes visitas agendadas", "mostrar", ".g4"],
        ["dash-resumo", "dashboard", "Resumo mensal de empréstimos", "grafico devolucoes por mes atraso prazo relatorio", "mostrar", "#lem-chart-emprestimos"],
        ["dash-categorias", "dashboard", "Materiais por categoria", "grafico acervo jogos geometria", "mostrar", ".g-rep > div:last-child"],
        ["dash-solicitacoes", "dashboard", "Solicitações recentes", "pedidos pendentes aprovadas recusadas", "mostrar", ".g-main > .card:nth-child(1)"],
        ["dash-visitas", "dashboard", "Próximas visitas", "agenda escolas atendidas alunos", "mostrar", ".g-main > .card:nth-child(2)"],
        ["dash-situacao", "dashboard", "Situação do acervo", "materiais disponiveis emprestados devolucoes em atraso", "mostrar", ".g-main > .side"],

        ["mat", "materiais", "Abrir Materiais", "acervo lista", "abrir"],
        ["mat-novo", "materiais", "Cadastrar material", "novo adicionar criar", "clicar", '[data-acao="novo-material"]'],
        ["mat-busca", "materiais", "Pesquisar material", "buscar nome codigo conceito", "focar", "[data-mat-busca]"],
        ["mat-ver", "materiais", "Visualizar material", "detalhes ver consultar", "focar", "[data-mat-busca]", "Encontre o material e clique no ícone de olho."],
        ["mat-editar", "materiais", "Editar material", "alterar atualizar estoque quantidade imagem", "focar", "[data-mat-busca]", "Encontre o material e clique no ícone de lápis."],
        ["mat-excluir", "materiais", "Excluir material", "remover apagar deletar", "focar", "[data-mat-busca]", "Encontre o material e clique no ícone de lixeira."],

        ["etq", "etiquetas", "Abrir Etiquetas", "identificacao", "abrir"],
        ["etq-gerar", "etiquetas", "Gerar etiquetas", "criar codigo identificar material", "mostrar", "[data-etq-gerar]", "Selecione os materiais e clique em Gerar etiqueta."],
        ["etq-imprimir", "etiquetas", "Imprimir etiquetas", "impressao", "mostrar", "[data-etq-imprimir]", "Selecione os materiais, gere as etiquetas e clique em Imprimir."],
        ["etq-busca", "etiquetas", "Pesquisar material para etiqueta", "buscar nome codigo conceito", "focar", "[data-etq-busca]"],
        ["etq-local", "etiquetas", "Filtrar etiquetas por localização", "estante armario prateleira", "focar", "[data-etq-local]"],

        ["usr", "usuarios", "Abrir Usuários", "lista professores administradores", "abrir"],
        ["usr-novo", "usuarios", "Cadastrar usuário", "novo adicionar criar professor conta", "clicar", '[data-acao="novo-usuario"]'],
        ["usr-busca", "usuarios", "Pesquisar usuário", "buscar nome cpf email escola", "focar", "[data-usr-busca]"],
        ["usr-filtro", "usuarios", "Filtrar usuários por situação", "ativos inativos", "focar", "[data-usr-situacao]"],
        ["usr-ver", "usuarios", "Visualizar usuário", "detalhes perfil dados ver", "focar", "[data-usr-busca]", "Encontre o usuário e clique no ícone de olho."],
        ["usr-excluir", "usuarios", "Excluir usuário", "remover apagar deletar", "focar", "[data-usr-busca]", "Encontre o usuário e clique no ícone de lixeira."],

        ["esc", "escolas", "Abrir Escolas", "instituicoes lista", "abrir"],
        ["esc-novo", "escolas", "Cadastrar escola", "nova instituicao adicionar criar", "clicar", "#e-novo"],
        ["esc-busca", "escolas", "Pesquisar escola", "buscar instituicao nome cidade", "focar", "#e-q"],
        ["esc-filtro", "escolas", "Filtrar escolas por situação", "instituicoes ativas inativas", "focar", "#e-sit"],
        ["esc-ver", "escolas", "Visualizar escola", "instituicao detalhes ver dados", "focar", "#e-q", "Encontre a instituição e clique no ícone de olho."],
        ["esc-editar", "escolas", "Editar escola", "instituicao alterar atualizar ativar desativar", "focar", "#e-q", "Encontre a instituição e clique no ícone de lápis."],
        ["esc-excluir", "escolas", "Excluir escola", "instituicao remover apagar deletar", "focar", "#e-q", "Encontre a instituição e clique no ícone de lixeira."],

        ["faq", "perguntas", "Abrir Perguntas frequentes", "faq duvidas", "abrir"],
        ["faq-novo", "perguntas", "Nova pergunta frequente", "cadastrar adicionar criar faq duvida resposta", "clicar", '[data-bs-target="#modalNovaFaq"]'],
        ["faq-busca", "perguntas", "Pesquisar pergunta", "buscar faq resposta duvida", "focar", "[data-faq-busca]"],
        ["faq-filtro", "perguntas", "Filtrar perguntas por situação", "faq publicadas rascunhos", "focar", "[data-faq-situacao]"],
        ["faq-ordem", "perguntas", "Ordenar perguntas", "faq recentes antigas", "focar", "[data-faq-ordem]"],
        ["faq-ver", "perguntas", "Visualizar pergunta", "faq detalhes ver resposta", "focar", "[data-faq-busca]", "Encontre a pergunta e clique no ícone de olho."],
        ["faq-editar", "perguntas", "Editar pergunta", "faq alterar publicar resposta", "focar", "[data-faq-busca]", "Encontre a pergunta e clique no ícone de lápis."],
        ["faq-excluir", "perguntas", "Excluir pergunta", "faq remover apagar deletar", "focar", "[data-faq-busca]", "Encontre a pergunta e clique no ícone de lixeira."]
    ].map(function (i) {
        return { id: i[0], tela: i[1], titulo: i[2], termos: i[3], tipo: i[4], alvo: i[5], dica: i[6] };
    });

    var resultados = [];
    var ativo = 0;

    function normalizar(texto) {
        return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    }

    // Todas as palavras digitadas precisam aparecer; o título pesa mais
    function buscar(termo) {
        var palavras = normalizar(termo).split(/\s+/).filter(function (p) {
            return p && ["de", "da", "do", "um", "uma", "o", "a"].indexOf(p) === -1;
        });
        if (!palavras.length) return [];

        return ITENS.map(function (item) {
            var titulo = normalizar(item.titulo);
            var tudo = titulo + " " + normalizar(TELAS[item.tela].nome + " " + item.termos);
            var achou = palavras.every(function (p) { return tudo.indexOf(p) > -1; });
            var pontos = palavras.filter(function (p) { return titulo.indexOf(p) > -1; }).length;
            return { item: item, achou: achou, pontos: pontos };
        })
            .filter(function (r) { return r.achou; })
            .sort(function (a, b) { return b.pontos - a.pontos; })
            .slice(0, 8)
            .map(function (r) { return r.item; });
    }

    function fechar() {
        lista.hidden = true;
        campo.setAttribute("aria-expanded", "false");
        campo.removeAttribute("aria-activedescendant");
    }

    function marcar(indice) {
        ativo = (indice + resultados.length) % resultados.length;
        Array.from(lista.children).forEach(function (li, i) {
            li.setAttribute("aria-selected", i === ativo);
        });
        lista.children[ativo].scrollIntoView({ block: "nearest" });
        campo.setAttribute("aria-activedescendant", lista.children[ativo].id);
    }

    function desenhar() {
        lista.textContent = "";
        if (!campo.value.trim()) return fechar();

        resultados = buscar(campo.value);

        resultados.forEach(function (item, i) {
            var li = document.createElement("li");
            li.className = "lem-busca__item";
            li.id = "lem-busca-" + item.id;
            li.setAttribute("role", "option");

            var titulo = document.createElement("strong");
            titulo.textContent = item.titulo;
            var tela = document.createElement("small");
            tela.textContent = TELAS[item.tela].nome;

            li.append(titulo, tela);
            li.addEventListener("click", function () { escolher(item); });
            li.addEventListener("mousemove", function () { if (ativo !== i) marcar(i); });
            lista.appendChild(li);
        });

        if (!resultados.length) {
            var vazio = document.createElement("li");
            vazio.className = "lem-busca__vazio";
            vazio.textContent = "Nenhuma funcionalidade encontrada.";
            lista.appendChild(vazio);
        }

        lista.hidden = false;
        campo.setAttribute("aria-expanded", "true");
        if (resultados.length) marcar(0);
    }

    function avisar(texto) {
        document.querySelector(".lem-busca-dica")?.remove();
        var aviso = document.createElement("div");
        aviso.className = "lem-busca-dica";
        aviso.setAttribute("role", "status");
        aviso.textContent = texto;
        document.body.appendChild(aviso);
        setTimeout(function () { aviso.remove(); }, 5000);
    }

    // Executa a ação depois que a tela está carregada
    function executar(item) {
        if (item.tipo === "abrir") {
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
        }

        var alvo = conteudoPrincipal.querySelector(item.alvo);
        if (!alvo) return;

        if (item.tipo === "clicar") {
            alvo.click();
            return;
        }

        alvo.scrollIntoView({ block: "center", behavior: "smooth" });
        if (item.tipo === "focar") alvo.focus({ preventScroll: true });

        alvo.classList.add("lem-busca-destaque");
        setTimeout(function () { alvo.classList.remove("lem-busca-destaque"); }, 2500);

        if (item.dica) avisar(item.dica);
    }

    function escolher(item) {
        campo.value = "";
        campo.blur();
        fechar();
        form.classList.remove("is-aberta");

        document.querySelectorAll(".nav-link[data-page]").forEach(function (link) {
            link.classList.toggle("active", link.dataset.page === item.tela);
        });

        if (item.tela === "dashboard") {
            // O Dashboard é a própria página: se outra tela estiver aberta, recarrega
            if (document.getElementById("lem-dash")) executar(item);
            else window.location.href = urlDashboard + "?funcao=" + item.id;
            return;
        }

        var anterior = conteudoPrincipal.firstElementChild;

        carregarConteudo(TELAS[item.tela].url).then(function () {
            // Se o carregamento falhou, o conteúdo antigo continua na tela
            if (conteudoPrincipal.firstElementChild === anterior) {
                avisar("Não foi possível abrir a tela. Tente novamente.");
                return;
            }
            executar(item);
        });
    }

    campo.addEventListener("input", desenhar);
    campo.addEventListener("focus", desenhar);
    campo.addEventListener("blur", fechar);

    // Impede que o campo perca o foco ao clicar em um resultado
    lista.addEventListener("mousedown", function (e) { e.preventDefault(); });

    campo.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
            campo.value = "";
            fechar();
        } else if (!lista.hidden && resultados.length && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            e.preventDefault();
            marcar(ativo + (e.key === "ArrowDown" ? 1 : -1));
        }
    });

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!campo.value.trim()) return campo.focus();
        if (lista.hidden) return desenhar();
        if (resultados.length) escolher(resultados[ativo]);
    });

    abrirMobile?.addEventListener("click", function () {
        if (form.classList.toggle("is-aberta")) campo.focus();
    });

    // Chegada vinda de outra tela com uma função do Dashboard escolhida
    var pedido = new URLSearchParams(window.location.search).get("funcao");
    var itemPedido = ITENS.find(function (i) { return i.id === pedido && i.tela === "dashboard"; });
    if (itemPedido) {
        window.history.replaceState(null, "", urlDashboard);
        // espera o gráfico ser desenhado para rolar até a posição certa
        window.addEventListener("load", function () { setTimeout(function () { executar(itemPedido); }, 300); });
    }
})();