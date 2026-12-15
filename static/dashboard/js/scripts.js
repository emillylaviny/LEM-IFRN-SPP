/* =============================================
   Usado em: templates/dashboard/etiquetas.html
*/
   (function () {
    "use strict";

    function normalizar(texto) {
        return (texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase();
    }

    function raizDe(elemento) {
        return elemento.closest("[data-lem-etiquetas]");
    }

    function linhasDe(raiz) {
        return Array.prototype.slice.call(raiz.querySelectorAll("tr[data-etq-linha]"));
    }

    function selecionadas(raiz) {
        return linhasDe(raiz).filter(function (tr) {
            return tr.querySelector("[data-etq-item]").checked;
        });
    }

    function criarEtiqueta(tr) {
        var div = document.createElement("div");
        div.className = "lem-etq-label";

        var itens = [
            ["lem-etq-label-brand", "LEM · IFRN-SPP"],
            ["lem-etq-label-name", tr.dataset.nome],
            ["lem-etq-label-code", tr.dataset.codigo],
            ["lem-etq-label-loc", tr.dataset.local]
        ];
        itens.forEach(function (par) {
            var span = document.createElement("span");
            span.className = par[0];
            span.textContent = par[1];
            div.appendChild(span);
        });
        return div;
    }

    // Atualiza contador, botões e estado do "selecionar todos"
    function atualizarSelecao(raiz) {
        var total = selecionadas(raiz).length;
        var visiveis = linhasDe(raiz).filter(function (tr) { return !tr.hidden; });
        var marcadasVisiveis = visiveis.filter(function (tr) {
            return tr.querySelector("[data-etq-item]").checked;
        });

        linhasDe(raiz).forEach(function (tr) {
            tr.classList.toggle("is-selected", tr.querySelector("[data-etq-item]").checked);
        });

        raiz.querySelector("[data-etq-contagem]").textContent =
            total + " material(is) selecionado(s)";
        raiz.querySelector("[data-etq-gerar]").disabled = total === 0;
        raiz.querySelector("[data-etq-limpar]").disabled = total === 0;

        var todos = raiz.querySelector("[data-etq-todos]");
        todos.checked = visiveis.length > 0 && marcadasVisiveis.length === visiveis.length;
        todos.indeterminate = marcadasVisiveis.length > 0 && marcadasVisiveis.length < visiveis.length;
    }

    function filtrar(raiz) {
        var busca = normalizar(raiz.querySelector("[data-etq-busca]").value.trim());
        var local = raiz.querySelector("[data-etq-local]").value;
        var algumaVisivel = false;

        linhasDe(raiz).forEach(function (tr) {
            var ok = true;
            if (busca && normalizar(tr.dataset.busca).indexOf(busca) === -1) ok = false;
            if (local && tr.dataset.local !== local) ok = false;
            tr.hidden = !ok;
            if (ok) algumaVisivel = true;
        });

        raiz.querySelector("[data-etq-vazio]").hidden = algumaVisivel;
        atualizarSelecao(raiz);
    }

    function gerar(raiz) {
        var linhas = selecionadas(raiz);
        var previa = raiz.querySelector("[data-etq-previa]");
        previa.textContent = "";
        linhas.forEach(function (tr) { previa.appendChild(criarEtiqueta(tr)); });

        var tem = linhas.length > 0;
        previa.hidden = !tem;
        raiz.querySelector("[data-etq-placeholder]").hidden = tem;
        raiz.querySelector("[data-etq-previa-contagem]").textContent =
            tem ? linhas.length + " etiqueta(s) gerada(s)" : "Nenhuma etiqueta gerada";
        raiz.querySelector("[data-etq-imprimir]").disabled = !tem;
    }

    // Os listeners ficam no document e são registrados uma única vez,
    // mesmo que o usuário abra a aba Etiquetas várias vezes.
    if (!window.__lemEtiquetasListeners) {
        window.__lemEtiquetasListeners = true;

        document.addEventListener("input", function (e) {
            if (!e.target.matches("[data-etq-busca]")) return;
            filtrar(raizDe(e.target));
        });

        document.addEventListener("change", function (e) {
            var raiz = e.target.closest("[data-lem-etiquetas]");
            if (!raiz) return;

            if (e.target.matches("[data-etq-local]")) {
                filtrar(raiz);
            } else if (e.target.matches("[data-etq-todos]")) {
                linhasDe(raiz).forEach(function (tr) {
                    if (!tr.hidden) tr.querySelector("[data-etq-item]").checked = e.target.checked;
                });
                atualizarSelecao(raiz);
            } else if (e.target.matches("[data-etq-item]")) {
                atualizarSelecao(raiz);
            }
        });

        document.addEventListener("click", function (e) {
            var raiz = e.target.closest("[data-lem-etiquetas]");
            if (!raiz) return;

            if (e.target.closest("[data-etq-gerar]")) {
                gerar(raiz);
            } else if (e.target.closest("[data-etq-imprimir]")) {
                window.print();
            } else if (e.target.closest("[data-etq-limpar]")) {
                linhasDe(raiz).forEach(function (tr) {
                    tr.querySelector("[data-etq-item]").checked = false;
                });
                atualizarSelecao(raiz);
            } else {
                // Clicar na linha alterna a seleção (exceto no próprio checkbox)
                var linha = e.target.closest("tr[data-etq-linha]");
                if (linha && !e.target.matches("[data-etq-item]")) {
                    var caixa = linha.querySelector("[data-etq-item]");
                    caixa.checked = !caixa.checked;
                    atualizarSelecao(raiz);
                }
            }
        });
    }

    // Inicializa a tela que acabou de ser carregada
    function iniciarEtiquetas() {
        document.querySelectorAll("[data-lem-etiquetas]").forEach(function (raiz) {
            filtrar(raiz);
        });
    }
    iniciarEtiquetas();
    document.addEventListener("lem:conteudo-carregado", iniciarEtiquetas);
})();

/* =============================================
   Usado em: templates/dashboard/usuarios.html
*/
(function () {
    "use strict";

    var POR_PAGINA = 10;

    function normalizar(texto) {
        return (texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase();
    }

    function soDigitos(texto) {
        return (texto || "").replace(/\D/g, "");
    }

    function raizDe(elemento) {
        return elemento.closest("[data-lem-usuarios]");
    }

    function paginaAtual(raiz) {
        return parseInt(raiz.dataset.pagina || "1", 10);
    }

    function atualizar(raiz, pagina) {
        var busca = normalizar(raiz.querySelector("[data-usr-busca]").value.trim());
        var buscaDigitos = soDigitos(busca);
        var situacao = raiz.querySelector("[data-usr-situacao]").value;

        var linhas = Array.prototype.slice.call(raiz.querySelectorAll("tr[data-usr-linha]"));

        var filtradas = linhas.filter(function (tr) {
            if (situacao && tr.dataset.situacao !== situacao) return false;
            if (!busca) return true;
            if (normalizar(tr.dataset.busca).indexOf(busca) !== -1) return true;
            // permite buscar o CPF só com números, sem pontos e traço
            return buscaDigitos.length > 0 && soDigitos(tr.dataset.cpf).indexOf(buscaDigitos) !== -1;
        });

        var totalPaginas = Math.max(1, Math.ceil(filtradas.length / POR_PAGINA));
        pagina = Math.min(Math.max(1, pagina), totalPaginas);
        raiz.dataset.pagina = pagina;

        var inicio = (pagina - 1) * POR_PAGINA;
        var visiveis = filtradas.slice(inicio, inicio + POR_PAGINA);

        linhas.forEach(function (tr) {
            tr.hidden = visiveis.indexOf(tr) === -1;
        });

        var vazio = raiz.querySelector("[data-usr-vazio]");
        var semResultados = filtradas.length === 0;
        vazio.hidden = !semResultados;
        if (semResultados) {
            vazio.querySelector("td").textContent =
                raiz.dataset.total === "0"
                    ? "Nenhum usuário cadastrado. Clique em Novo usuário para começar."
                    : "Nenhum usuário encontrado. Ajuste a busca ou o filtro.";
        }

        raiz.querySelector("[data-usr-contagem]").textContent =
            filtradas.length + " registro(s) — página " + pagina + " de " + totalPaginas;
        raiz.querySelector("[data-usr-anterior]").disabled = pagina <= 1;
        raiz.querySelector("[data-usr-proxima]").disabled = pagina >= totalPaginas;
    }

    // Os listeners ficam no document e são registrados uma única vez,
    // mesmo que o usuário abra a aba Usuários várias vezes.
    if (!window.__lemUsuariosListeners) {
        window.__lemUsuariosListeners = true;

        document.addEventListener("input", function (e) {
            if (!e.target.matches("[data-usr-busca]")) return;
            atualizar(raizDe(e.target), 1);
        });

        document.addEventListener("change", function (e) {
            if (!e.target.matches("[data-usr-situacao]")) return;
            atualizar(raizDe(e.target), 1);
        });

        document.addEventListener("click", function (e) {
            var anterior = e.target.closest("[data-usr-anterior]");
            var proxima = e.target.closest("[data-usr-proxima]");
            if (!anterior && !proxima) return;

            var raiz = raizDe(e.target);
            atualizar(raiz, paginaAtual(raiz) + (proxima ? 1 : -1));
        });
    }

    // Inicializa a tela que acabou de ser carregada
    function iniciarUsuarios() {
        document.querySelectorAll("[data-lem-usuarios]").forEach(function (raiz) {
            atualizar(raiz, 1);
        });
    }
    iniciarUsuarios();
    document.addEventListener("lem:conteudo-carregado", iniciarUsuarios);
})();

/* =============================================
   Usado em: templates/dashboard/materiais.html
*/
(function () {
    "use strict";

    var POR_PAGINA = 10;

    function normalizar(texto) {
        return (texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase();
    }

    function raizDe(elemento) {
        return elemento.closest("[data-lem-materiais]");
    }

    function paginaAtual(raiz) {
        return parseInt(raiz.dataset.pagina || "1", 10);
    }

    function atualizar(raiz, pagina) {

        if (!raiz) return;

        var campoBusca = raiz.querySelector("[data-mat-busca]");
        var campoNivel = raiz.querySelector("[data-mat-nivel]");
        var campoLocal = raiz.querySelector("[data-mat-local]");

        var busca = normalizar(campoBusca ? campoBusca.value.trim() : "");
        var nivel = campoNivel ? campoNivel.value : "";
        var local = campoLocal ? campoLocal.value : "";

        var linhas = Array.prototype.slice.call(
            raiz.querySelectorAll("tr[data-mat-linha]")
        );

        var filtradas = linhas.filter(function (tr) {

            if (
                busca &&
                normalizar(tr.dataset.busca).indexOf(busca) === -1
            ) {
                return false;
            }

            if (nivel && tr.dataset.nivel !== nivel) {
                return false;
            }

            if (local && tr.dataset.local !== local) {
                return false;
            }

            return true;
        });

        var totalPaginas = Math.max(
            1,
            Math.ceil(filtradas.length / POR_PAGINA)
        );

        pagina = Math.min(
            Math.max(1, pagina),
            totalPaginas
        );

        raiz.dataset.pagina = pagina;

        var inicio = (pagina - 1) * POR_PAGINA;

        var visiveis = filtradas.slice(
            inicio,
            inicio + POR_PAGINA
        );

        linhas.forEach(function (tr) {
            tr.hidden = visiveis.indexOf(tr) === -1;
        });

        var vazio = raiz.querySelector("[data-mat-vazio]");

        var semResultados = filtradas.length === 0;

        if (vazio) {
            vazio.hidden = !semResultados;

            if (semResultados) {
                vazio.querySelector("td").textContent =
                    raiz.dataset.total === "0"
                        ? "Nenhum material cadastrado. Clique em Novo material para começar."
                        : "Nenhum material encontrado. Ajuste a busca ou os filtros.";
            }
        }

        var contagem = raiz.querySelector("[data-mat-contagem]");
        var anterior = raiz.querySelector("[data-mat-anterior]");
        var proxima = raiz.querySelector("[data-mat-proxima]");

        if (contagem) {
            contagem.textContent =
                filtradas.length +
                " registro(s) — página " +
                pagina +
                " de " +
                totalPaginas;
        }

        if (anterior) {
            anterior.disabled = pagina <= 1;
        }

        if (proxima) {
            proxima.disabled = pagina >= totalPaginas;
        }
    }

    // Registra os eventos uma única vez
    if (!window.__lemMateriaisListeners) {

        window.__lemMateriaisListeners = true;

        document.addEventListener("input", function (e) {

            if (!e.target.matches("[data-mat-busca]")) return;

            atualizar(raizDe(e.target), 1);
        });

        document.addEventListener("change", function (e) {

            if (!e.target.matches("[data-mat-nivel], [data-mat-local]")) {
                return;
            }

            atualizar(raizDe(e.target), 1);
        });

        document.addEventListener("click", function (e) {

            var anterior = e.target.closest("[data-mat-anterior]");
            var proxima = e.target.closest("[data-mat-proxima]");

            if (!anterior && !proxima) return;

            var raiz = raizDe(e.target);

            atualizar(
                raiz,
                paginaAtual(raiz) + (proxima ? 1 : -1)
            );
        });
    }

    // Inicializa a tela de materiais
    function iniciarMateriais() {
        document.querySelectorAll("[data-lem-materiais]").forEach(function (raiz) {
            atualizar(raiz, 1);
        });
    }
    iniciarMateriais();
    document.addEventListener("lem:conteudo-carregado", iniciarMateriais);

})();


/* =============================================
   Usado em: templates/dashboard/escolas.html
*/
(function () {
    function initEscolas() {
        var root = document.getElementById("lem-esc");

        if (!root || root.dataset.ready) return;
        root.dataset.ready = "1";

        function $(id) {
            return root.querySelector("#" + id);
        }

        var linhas = Array.from(
            root.querySelectorAll("#e-body tr[data-id]")
        );

        var lista = linhas.map(function (linha) {
            return {
                id: linha.dataset.id,
                nome: linha.dataset.nome,
                cidade_escola: linha.dataset.cidade,
                ativa: linha.dataset.ativa === "true"
            };
        });

        var pagina = 1;
        var tamanho = 5;
        var alvoId = null;

        var corpo = $("e-body");
        var form = $("e-form");

        // Fechar mensagens de sucesso ou erro
        root.addEventListener("click", function (evento) {
            var fechar = evento.target.closest(".e-message-close");

            if (!fechar || !root.contains(fechar)) return;

            fechar.closest(".e-message").remove();
        });

        function normalizar(texto) {
            return String(texto || "")
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .toLowerCase();
        }

        function escapar(texto) {
            return String(texto == null ? "" : texto).replace(
                /[&<>"']/g,
                function (c) {
                    return {
                        "&": "&amp;",
                        "<": "&lt;",
                        ">": "&gt;",
                        '"': "&quot;",
                        "'": "&#39;"
                    }[c];
                }
            );
        }

        function achar(id) {
            return lista.find(function (item) {
                return String(item.id) === String(id);
            });
        }

        function iniciais(nome) {
            return String(nome || "?").trim().charAt(0).toUpperCase();
        }

        function mostrarTela(tela) {
            $("e-tela-lista").hidden = tela !== "lista";
            $("e-tela-form").hidden = tela !== "form";
            $("e-tela-ver").hidden = tela !== "ver";
        }

        function filtrar() {
            var termo = normalizar($("e-q").value);
            var situacao = $("e-sit").value;

            return lista.filter(function (item) {
                var correspondeNome =
                    normalizar(item.nome).includes(termo);

                var correspondeCidade =
                    normalizar(item.cidade_escola).includes(termo);

                var status = item.ativa ? "Ativa" : "Inativa";

                return (correspondeNome || correspondeCidade) &&
                    (!situacao || status === situacao);
            }).sort(function (a, b) {
                return a.nome.localeCompare(b.nome, "pt");
            });
        }

        function render() {
            var dados = filtrar();

            var totalPaginas = Math.max(
                1,
                Math.ceil(dados.length / tamanho)
            );

            if (pagina > totalPaginas) pagina = totalPaginas;
            if (pagina < 1) pagina = 1;

            var fatia = dados.slice(
                (pagina - 1) * tamanho,
                pagina * tamanho
            );

            corpo.innerHTML = fatia.length
                ? fatia.map(function (item) {
                    return `
                    <tr>
                        <td>
                            <div class="who">
                                <span class="av">${escapar(iniciais(item.nome))}</span>
                                <div><b>${escapar(item.nome)}</b></div>
                            </div>
                        </td>

                        <td>${escapar(item.cidade_escola)}</td>

                        <td>
                            <span class="pill ${item.ativa ? "on" : "off"}">
                                ${item.ativa ? "Ativa" : "Inativa"}
                            </span>
                        </td>

                        <td class="r">
                            <button
                                type="button"
                                class="ib"
                                data-a="ver"
                                data-id="${escapar(item.id)}"
                                aria-label="Visualizar"
                                title="Visualizar"
                            >
                                <i class="bi bi-eye"></i>
                            </button>

                            <button
                                type="button"
                                class="ib"
                                data-a="edit"
                                data-id="${escapar(item.id)}"
                                aria-label="Editar"
                                title="Editar"
                            >
                                <i class="bi bi-pencil"></i>
                            </button>

                            <button
                                type="button"
                                class="ib del"
                                data-a="del"
                                data-id="${escapar(item.id)}"
                                data-bs-toggle="modal"
                                data-bs-target="#modalExcluirEscola${escapar(item.id)}"
                                aria-label="Excluir"
                                title="Excluir"
                            >
                                <i class="bi bi-trash"></i>
                            </button>
                        </td>
                    </tr>`;
                }).join("")
                : `<tr class="e-empty">
                    <td colspan="4">Nenhuma instituição encontrada.</td>
                </tr>`;

            $("e-info").textContent =
                dados.length + " instituição(ões) — página " +
                pagina + " de " + totalPaginas;

            $("e-prev").disabled = pagina <= 1;
            $("e-next").disabled = pagina >= totalPaginas;
        }

        function abrirForm(item) {
            form.reset();

            $("f-id").value = item ? item.id : "";
            $("f-nome").value = item ? item.nome : "";
            $("f-cidade").value = item ? item.cidade_escola : "";

            $("f-situacao").value = item
                ? (item.ativa ? "True" : "False")
                : "True";

            $("e-form-t").textContent = item
                ? "Editar instituição"
                : "Nova instituição";

                // As URLs vêm do HTML (data-url-*), porque o Django não processa arquivos estáticos.
            const raizEscolas = document.getElementById("lem-esc");

            form.action = item
                ? raizEscolas.dataset.urlEditar.replace("/0/", "/" + item.id + "/")
                : raizEscolas.dataset.urlCriar;

            mostrarTela("form");
        }

        function abrirVer(item) {
            alvoId = item.id;

            $("e-ver-dl").innerHTML = `
                <div class="e-detail-item">
                    <dt>Instituição</dt>
                    <dd>${escapar(item.nome)}</dd>
                </div>

                <div class="e-detail-item">
                    <dt>Cidade</dt>
                    <dd>${escapar(item.cidade_escola)}</dd>
                </div>

                <div class="e-detail-item">
                    <dt>Situação</dt>
                    <dd>${item.ativa ? "Ativa" : "Inativa"}</dd>
                </div>
            `;

            mostrarTela("ver");
        }

        // Ações dos botões da tabela
        root.addEventListener("click", function (evento) {
            var botao = evento.target.closest("button");

            if (!botao || !root.contains(botao)) return;

            var acao = botao.dataset.a;
            if (!acao) return;

            var item = achar(botao.dataset.id);
            if (!item) return;

            if (acao === "ver") abrirVer(item);
            if (acao === "edit") abrirForm(item);

            // A exclusão é controlada pelo modal Bootstrap.
        });

        $("e-novo").onclick = function () {
            abrirForm(null);
        };

        $("e-form-cancelar").onclick = function () {
            mostrarTela("lista");
        };

        $("e-ver-voltar").onclick = function () {
            mostrarTela("lista");
        };

        $("e-ver-edit").onclick = function () {
            var item = achar(alvoId);
            if (item) abrirForm(item);
        };

        // Pesquisa
        $("e-q").oninput = function () {
            pagina = 1;
            render();
        };

        // Filtro de situação
        $("e-sit").onchange = function () {
            pagina = 1;
            render();
        };

        // Paginação
        $("e-prev").onclick = function () {
            pagina--;
            render();
        };

        $("e-next").onclick = function () {
            pagina++;
            render();
        };

        // Envio dos formulários sem sair do Dashboard
        
        async function enviarFormularioEscola(evento) {
            evento.preventDefault();

            var formulario = evento.currentTarget;
            var botao = formulario.querySelector('[type="submit"]');

            if (!formulario.reportValidity()) return;

            // Se for exclusão, fecha o modal antes de atualizar a tela
            if (formulario.matches("[data-form-excluir-escola]")) {
                var modal = formulario.closest(".modal");

                if (modal && modal.classList.contains("show")) {
                    var instancia = bootstrap.Modal.getInstance(modal);

                    if (instancia) {
                        await new Promise(function(resolve) {
                            modal.addEventListener(
                                "hidden.bs.modal",
                                resolve,
                                { once: true }
                            );

                            instancia.hide();
                        });
                    }
                }
            }

            if (botao) botao.disabled = true;

            try {
                var response = await fetch(formulario.action, {
                    method: "POST",
                    body: new FormData(formulario),
                    headers: {
                        "X-Requested-With": "XMLHttpRequest"
                    }
                });

                var html = await response.text();

                if (!response.ok) {
                    throw new Error("Erro HTTP: " + response.status);
                }

                if (typeof window.injetarHTML !== "function") {
                    throw new Error("A função injetarHTML não foi encontrada.");
                }

                window.injetarHTML(html);

            } catch (erro) {
                console.error("Erro ao enviar formulário:", erro);

                alert(
                    "Não foi possível concluir a operação. " +
                    "Verifique o terminal e o console."
                );

                if (botao) botao.disabled = false;
            }
        }

        form.addEventListener("submit", enviarFormularioEscola);

        // Eventos dos formulários de exclusão dos modais
        root.querySelectorAll("[data-form-excluir-escola]").forEach(
            function (formulario) {
                formulario.addEventListener(
                    "submit",
                    enviarFormularioEscola
                );
            }
        );

        render();
        mostrarTela("lista");
    }

    window.initEscolas = initEscolas;
    document.addEventListener("lem:conteudo-carregado", initEscolas);

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initEscolas);
    } else {
        initEscolas();
    }
})();


/* =============================================
   Usado em: templates/dashboard/form-usuarios.html
*/
(function () {
    "use strict";

    function somenteDigitos(valor) {
        return (valor || "").replace(/\D/g, "");
    }

    function mascaraCpf(valor) {
        var d = somenteDigitos(valor).slice(0, 11);

        return d
            .replace(/^(\d{3})(\d)/, "$1.$2")
            .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
            .replace(/\.(\d{3})(\d)/, ".$1-$2");
    }

    function mascaraTelefone(valor) {
        var d = somenteDigitos(valor).slice(0, 11);

        if (d.length <= 2) return d.length ? "(" + d : "";

        if (d.length <= 6) {
            return "(" + d.slice(0, 2) + ") " + d.slice(2);
        }

        if (d.length <= 10) {
            return "(" + d.slice(0, 2) + ") " +
                d.slice(2, 6) + "-" + d.slice(6);
        }

        return "(" + d.slice(0, 2) + ") " +
            d.slice(2, 7) + "-" + d.slice(7);
    }

    function normalizar(valor) {
        return (valor || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim()
            .toLowerCase();
    }

    function iniciarInstituicoes(container) {
        var campo = container.querySelector("#id_vinculos_profissionais_texto");
        var sugestoes = container.querySelector("#sugestoes-instituicoes");
        var cidadesContainer = container.querySelector("#cidades-instituicoes");
        var campoJson = container.querySelector("#id_instituicoes_cidades");
        var form = container.querySelector("[data-form-usuario]");
        var erro = container.querySelector("#erro-instituicoes");

        if (!campo || !sugestoes || !cidadesContainer || !campoJson || !form) {
            return;
        }

        if (campo.dataset.inicializado === "true") return;
        campo.dataset.inicializado = "true";

        var cidades = {};

        try {
            cidades = JSON.parse(campoJson.value || "{}");
        } catch (e) {
            cidades = {};
        }

        function obterOpcoes() {
            return Array.from(
                sugestoes.querySelectorAll(".lem-frm-sugestao")
            );
        }

        function encontrarInstituicao(nome) {
            var nomeNormalizado = normalizar(nome);

            return obterOpcoes().find(function (botao) {
                return normalizar(botao.dataset.nome) === nomeNormalizado;
            });
        }

        function obterNomes() {
            return campo.value
                .split(",")
                .map(function (nome) {
                    return nome.trim();
                })
                .filter(Boolean);
        }

        function nomeJaExiste(nome, nomes) {
            return nomes.some(function (item) {
                return normalizar(item) === normalizar(nome);
            });
        }

        function atualizarJson() {
            campoJson.value = JSON.stringify(cidades);
        }

        function criarCampoCidade(nome) {
            var existente = Array.from(
                cidadesContainer.querySelectorAll("[data-nome]")
            ).find(function (item) {
                return normalizar(item.dataset.nome) === normalizar(nome);
            });

            if (existente) return;

            var wrapper = document.createElement("div");
            wrapper.className = "lem-frm-cidade-item";
            wrapper.dataset.nome = nome;

            var label = document.createElement("label");
            label.textContent = "Cidade da instituição: " + nome;

            var input = document.createElement("input");
            input.type = "text";
            input.className = "lem-frm-input";
            input.placeholder = "Digite a cidade";
            input.maxLength = 150;
            input.required = true;
            input.value = cidades[nome] || "";

            input.addEventListener("input", function () {
                cidades[nome] = input.value.trim();
                atualizarJson();
            });

            wrapper.appendChild(label);
            wrapper.appendChild(input);
            cidadesContainer.appendChild(wrapper);
        }

        function removerCampoCidade(nome) {
            var elementos = Array.from(
                cidadesContainer.querySelectorAll("[data-nome]")
            );

            elementos.forEach(function (elemento) {
                if (normalizar(elemento.dataset.nome) === normalizar(nome)) {
                    elemento.remove();
                }
            });

            Object.keys(cidades).forEach(function (chave) {
                if (normalizar(chave) === normalizar(nome)) {
                    delete cidades[chave];
                }
            });

            atualizarJson();
        }

        function verificarInstituicao(nome) {
            if (!nome) return;

            if (encontrarInstituicao(nome)) {
                removerCampoCidade(nome);
            } else {
                criarCampoCidade(nome);
            }
        }

        function processarNomesFinalizados() {
            var partes = campo.value.split(",");

            partes.slice(0, -1).forEach(function (nome) {
                verificarInstituicao(nome.trim());
            });
        }

        function atualizarSugestoes() {
            var partes = campo.value.split(",");
            var termo = normalizar(partes[partes.length - 1]);

            sugestoes.querySelectorAll(".lem-frm-sugestao").forEach(function (botao) {
                var nome = normalizar(botao.dataset.nome);

                botao.hidden = !termo || !nome.includes(termo);
            });

            var existeResultado = obterOpcoes().some(function (botao) {
                return !botao.hidden;
            });

            sugestoes.hidden = !termo || !existeResultado;
        }

        function selecionarInstituicao(nome) {
            var partes = campo.value.split(",");
            partes.pop();

            var nomesAnteriores = partes
                .map(function (item) {
                    return item.trim();
                })
                .filter(Boolean);

            if (!nomeJaExiste(nome, nomesAnteriores)) {
                nomesAnteriores.push(nome);
            }

            campo.value = nomesAnteriores.join(", ") + ", ";

            removerCampoCidade(nome);
            sugestoes.hidden = true;
            erro.textContent = "";

            processarNomesFinalizados();
            atualizarJson();

            campo.focus();
        }

        function adicionarInstituicaoDigitada() {
            var partes = campo.value.split(",");
            var nome = partes[partes.length - 1].trim();

            if (!nome) return;

            partes[partes.length - 1] = nome;
            campo.value = partes.join(", ") + ", ";

            verificarInstituicao(nome);

            sugestoes.hidden = true;
            erro.textContent = "";
            atualizarJson();
        }

        /* Pesquisa enquanto o administrador digita */
        campo.addEventListener("input", function () {
            processarNomesFinalizados();
            atualizarSugestoes();
            atualizarJson();
            erro.textContent = "";
        });

        /* Seleciona uma escola cadastrada */
        sugestoes.addEventListener("click", function (e) {
            var botao = e.target.closest(".lem-frm-sugestao");

            if (!botao) return;

            selecionarInstituicao(botao.dataset.nome);
        });

        /* Enter adiciona uma instituição não cadastrada */
        campo.addEventListener("keydown", function (e) {
            if (e.key === "Enter") {
                e.preventDefault();

                var primeiraOpcao = obterOpcoes().find(function (botao) {
                    return !botao.hidden;
                });

                if (!sugestoes.hidden && primeiraOpcao) {
                    selecionarInstituicao(primeiraOpcao.dataset.nome);
                } else {
                    adicionarInstituicaoDigitada();
                }
            }

            if (e.key === "Escape") {
                sugestoes.hidden = true;
            }
        });

        /* Fecha a lista quando clicar fora */
        document.addEventListener("click", function (e) {
            if (!container.contains(e.target)) {
                sugestoes.hidden = true;
            }
        });

        /* Restaura campos de cidade caso o formulário retorne com erros */
        obterNomes().forEach(function (nome) {
            verificarInstituicao(nome);
        });

        atualizarJson();

        /* Valida as instituições antes de enviar */
        form.addEventListener("submit", function (e) {
            processarNomesFinalizados();

            var nomes = obterNomes();

            if (!nomes.length) {
                e.preventDefault();
                erro.textContent = "Informe pelo menos uma instituição.";
                campo.focus();
                return;
            }

            var nomesSemCidade = [];

            nomes.forEach(function (nome) {
                if (!encontrarInstituicao(nome)) {
                    var campoCidade = Array.from(
                        cidadesContainer.querySelectorAll("[data-nome]")
                    ).find(function (item) {
                        return normalizar(item.dataset.nome) === normalizar(nome);
                    });

                    var inputCidade = campoCidade
                        ? campoCidade.querySelector("input")
                        : null;

                    if (!inputCidade || !inputCidade.value.trim()) {
                        nomesSemCidade.push(nome);
                    } else {
                        cidades[nome] = inputCidade.value.trim();
                    }
                }
            });

            if (nomesSemCidade.length) {
                e.preventDefault();

                nomesSemCidade.forEach(function (nome) {
                    criarCampoCidade(nome);
                });

                atualizarJson();

                erro.textContent =
                    "Informe a cidade de todas as instituições não cadastradas.";

                var primeiroCampo = cidadesContainer.querySelector(
                    "[data-nome] input"
                );

                if (primeiroCampo) primeiroCampo.focus();

                return;
            }

            atualizarJson();
            erro.textContent = "";
        });
    }

    /*
     * Os listeners gerais ficam no document e são registrados
     * uma única vez, mesmo que a tela seja aberta novamente.
     */
    if (!window.__lemFormUsuarioListeners) {
        window.__lemFormUsuarioListeners = true;

        document.addEventListener("input", function (e) {
            var campo = e.target;

            if (!campo.closest("[data-lem-form-usuario]")) return;

            if (campo.matches("[data-mascara='cpf']")) {
                campo.value = mascaraCpf(campo.value);
            } else if (campo.matches("[data-mascara='telefone']")) {
                campo.value = mascaraTelefone(campo.value);
            }

            if (campo.id === "usr-senha" || campo.id === "usr-senha2") {
                var confirmacao = document.getElementById("usr-senha2");

                if (confirmacao) {
                    confirmacao.setCustomValidity("");
                }
            }
        });

        document.addEventListener("submit", function (e) {
            var form = e.target.closest("[data-form-usuario]");

            if (!form) return;

            var senha = form.querySelector("#usr-senha");
            var confirmacao = form.querySelector("#usr-senha2");

            if (senha && confirmacao && senha.value !== confirmacao.value) {
                confirmacao.setCustomValidity("As senhas não coincidem.");
                confirmacao.reportValidity();
                e.preventDefault();
            }
        });
    }

    /* Requisitos visuais da senha */
    function iniciarRegrasSenha(container) {
        var senha = container.querySelector("#usr-senha");
        var lista = container.querySelector("#regras-senha-usuario");

        if (!senha || !lista) return;

        function atualizarRegras() {
            var valor = senha.value;

            var regras = {
                tamanho: valor.length >= 6,
                maiuscula: /[A-Z]/.test(valor),
                especial: /[^A-Za-z0-9]/.test(valor),
                numero: /\d/.test(valor)
            };

            lista.querySelectorAll("li").forEach(function (item) {
                var nome = item.dataset.regra;
                var icone = item.querySelector("i");
                var valido = regras[nome];

                item.classList.toggle("ok", valido);

                icone.classList.toggle(
                    "bi-check-circle-fill",
                    valido
                );

                icone.classList.toggle(
                    "bi-circle",
                    !valido
                );
            });
        }

        if (senha.dataset.regrasInicializadas !== "true") {
            senha.addEventListener("input", atualizarRegras);
            senha.dataset.regrasInicializadas = "true";
        }

        atualizarRegras();
    }


    function iniciarFormUsuario() {
        document.querySelectorAll("[data-lem-form-usuario]").forEach(
            function (container) {
                iniciarInstituicoes(container);
                iniciarRegrasSenha(container);
            }
        );
    }
    iniciarFormUsuario();
    document.addEventListener("lem:conteudo-carregado", iniciarFormUsuario);
})();

/* =============================================
   Usado em: templates/dashboard/form-material.html
*/
(function () {
    "use strict";

    // Listener no document, registrado uma única vez, porque este fragmento
    // é reinjetado a cada abertura da tela.
    if (window.__lemFormMaterialListeners) return;
    window.__lemFormMaterialListeners = true;

    document.addEventListener("submit", async function (e) {
        var form = e.target.closest("form[data-form-material]");
        if (!form) return;

        e.preventDefault();

        var botao = form.querySelector("[type='submit']");
        if (botao) botao.disabled = true;

        try {
            var response = await fetch(form.action, {
                method: "POST",
                body: new FormData(form),
                headers: { "X-Requested-With": "XMLHttpRequest" }
            });

            if (!response.ok) throw new Error("Erro HTTP: " + response.status);

            // Sucesso: o servidor redireciona para /materiais/ e o fetch já traz a lista.
            // Erro de validação: o servidor devolve o formulário com os erros.
            // Nos dois casos basta injetar o HTML no painel.
            window.injetarHTML(await response.text());
        } catch (erro) {
            console.error("Erro ao salvar material:", erro);
            alert("Não foi possível salvar o material. Tente novamente.");
            if (botao) botao.disabled = false;
        }
    });
})();

/* =============================================
   Usado em: templates/dashboard/perguntasfaq.html
*/
(function () {
  'use strict';

  function filtrar(raiz) {
    const termo = raiz.querySelector('[data-faq-busca]').value.toLocaleLowerCase('pt-BR').trim();
    const status = raiz.querySelector('[data-faq-situacao]').value;
    const ordem = raiz.querySelector('[data-faq-ordem]').value;
    const corpo = raiz.querySelector('#faqTableBody');
    const linhas = Array.from(corpo.querySelectorAll('tr[data-status]'));

    linhas.forEach(function (linha, i) {
      if (!linha.dataset.ordem) linha.dataset.ordem = i;
      const okTexto = (linha.dataset.search || '').includes(termo);
      const okStatus = status === 'Todas'
        || (status === 'Publicadas' && linha.dataset.status === 'publicada')
        || (status === 'Rascunhos' && linha.dataset.status === 'rascunho');
      linha.hidden = !(okTexto && okStatus);
    });

    const sinal = ordem === 'Mais antigas' ? -1 : 1;
    const visiveis = linhas.filter(function (l) { return !l.hidden; })
      .sort(function (a, b) { return sinal * (Number(a.dataset.ordem) - Number(b.dataset.ordem)); });
    const ocultas = linhas.filter(function (l) { return l.hidden; });
    visiveis.concat(ocultas).forEach(function (l) { corpo.appendChild(l); });
  }

  function iniciar() {
    document.querySelectorAll('[data-lem-faq]').forEach(function (raiz) {
      if (raiz.dataset.pronto) return;
      raiz.dataset.pronto = '1';
      raiz.addEventListener('input', function (e) { if (e.target.matches('[data-faq-busca]')) filtrar(raiz); });
      raiz.addEventListener('change', function (e) { if (e.target.matches('[data-faq-situacao], [data-faq-ordem]')) filtrar(raiz); });
    });
  }

  iniciar();
  document.addEventListener('lem:conteudo-carregado', iniciar);
})();