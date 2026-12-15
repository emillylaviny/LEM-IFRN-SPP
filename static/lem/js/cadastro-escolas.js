document.addEventListener('DOMContentLoaded', function () {
      const campo = document.getElementById('id_vinculos_profissionais_texto');
      const sugestoes = document.getElementById('sugestoes-instituicoes');
      const containerCidades = document.getElementById('cidades-instituicoes');
      const campoCidades = document.getElementById('id_instituicoes_cidades');
      const formulario = document.getElementById('form-cadastro');

      if (!campo || !sugestoes || !containerCidades || !campoCidades) {
          return;
      }

      const opcoes = Array.from(
          sugestoes.querySelectorAll('.cad-sugestao')
      );

      function normalizar(texto) {
          return texto
              .trim()
              .normalize('NFD')
              .replace(/[\u0300-\u036f]/g, '')
              .toLowerCase();
      }

      function obterNomes() {
          return campo.value
              .split(',')
              .map(nome => nome.trim())
              .filter(Boolean);
      }

      function encontrarInstituicao(nome) {
          return opcoes.find(opcao =>
              normalizar(opcao.dataset.nome) === normalizar(nome)
          ) || null;
      }

      function atualizarCidades() {
          const cidades = {};

          containerCidades.querySelectorAll('[data-cidade-instituicao]').forEach(input => {
              const nome = input.dataset.cidadeInstituicao;
              cidades[nome] = input.value.trim();
          });

          campoCidades.value = JSON.stringify(cidades);
      }

      function criarCampoCidade(nome, valor = '') {
          const existente = Array.from(
              containerCidades.querySelectorAll('[data-cidade-instituicao]')
          ).find(input =>
              normalizar(input.dataset.cidadeInstituicao) === normalizar(nome)
          );

          if (existente) return;

          const grupo = document.createElement('div');
          grupo.className = 'cad-cidade-instituicao';

          const label = document.createElement('label');
          label.textContent = 'Cidade da instituição: ' + nome;

          const input = document.createElement('input');
          input.type = 'text';
          input.className = 'cad-input';
          input.placeholder = 'Digite a cidade';
          input.required = true;
          input.value = valor;
          input.dataset.cidadeInstituicao = nome;

          input.addEventListener('input', atualizarCidades);

          grupo.appendChild(label);
          grupo.appendChild(input);
          containerCidades.appendChild(grupo);

          atualizarCidades();
      }

      function removerCamposDeCidadesDesnecessarios() {
          const nomes = obterNomes().map(normalizar);

          containerCidades.querySelectorAll('.cad-cidade-instituicao').forEach(grupo => {
              const input = grupo.querySelector('[data-cidade-instituicao]');

              if (!input || !nomes.includes(normalizar(input.dataset.cidadeInstituicao))) {
                  grupo.remove();
              }
          });

          atualizarCidades();
      }

      function esconderSugestoes() {
          sugestoes.hidden = true;
          opcoes.forEach(opcao => {
              opcao.hidden = false;
          });
      }

      function mostrarSugestoes() {
          const partes = campo.value.split(',');
          const termo = partes[partes.length - 1].trim();

          if (!termo) {
              esconderSugestoes();
              return;
          }

          let quantidade = 0;

          opcoes.forEach(opcao => {
              const nome = opcao.dataset.nome || '';
              const corresponde = normalizar(nome).includes(normalizar(termo));

              opcao.hidden = !corresponde;

              if (corresponde) quantidade++;
          });

          sugestoes.hidden = quantidade === 0;
      }

      function adicionarInstituicao(nome, instituicaoCadastrada = null) {
          nome = nome.trim();

          if (!nome) return;

          const nomesAtuais = obterNomes();

          const duplicada = nomesAtuais.some(item =>
              normalizar(item) === normalizar(nome)
          );

          if (duplicada) {
              campo.value = nomesAtuais.join(', ') + ', ';
              esconderSugestoes();
              campo.focus();
              return;
          }

          const nomeFinal = instituicaoCadastrada
              ? instituicaoCadastrada.dataset.nome
              : nome;

          const partes = campo.value.split(',');
          partes.pop();

          const anteriores = partes
              .map(item => item.trim())
              .filter(Boolean);

          anteriores.push(nomeFinal);

          campo.value = anteriores.join(', ') + ', ';

          if (!instituicaoCadastrada) {
              criarCampoCidade(nomeFinal);
          }

          esconderSugestoes();
          removerCamposDeCidadesDesnecessarios();
          atualizarCidades();
          atualizarHistorico();
          campo.focus();
      }

      function processarInstituicao(nome) {
          nome = nome.trim();

          if (!nome) return;

          const cadastrada = encontrarInstituicao(nome);

          // Se já existe no banco, não precisa informar cidade.
          if (cadastrada) {
              const grupos = containerCidades.querySelectorAll(
                  '.cad-cidade-instituicao'
              );

              grupos.forEach(grupo => {
                  const input = grupo.querySelector(
                      '[data-cidade-instituicao]'
                  );

                  if (
                      input &&
                      normalizar(input.dataset.cidadeInstituicao) === normalizar(nome)
                  ) {
                      grupo.remove();
                  }
              });

              atualizarCidades();
              return;
          }

          // Se não existe, cria o campo de cidade.
          criarCampoCidade(nome);
      }

      function confirmarTextoAtual() {
          const partes = campo.value.split(',');
          const nome = partes[partes.length - 1].trim();

          if (!nome) return;

          const cadastrada = encontrarInstituicao(nome);

          adicionarInstituicao(nome, cadastrada || null);
      }

      opcoes.forEach(opcao => {
          opcao.addEventListener('click', function () {
              adicionarInstituicao(this.dataset.nome, this);
          });
      });

      campo.addEventListener('input', function () {
          mostrarSugestoes();
          atualizarHistorico();

          const partes = campo.value.split(',');

          // Todas as partes anteriores à última foram finalizadas com vírgula.
          partes.slice(0, -1).forEach(function (nome) {
              processarInstituicao(nome);
          });

          atualizarCidades();
      });

      campo.addEventListener('keydown', function (evento) {
          if (evento.key === 'Enter') {
              evento.preventDefault();
              evento.stopPropagation();

              const partes = campo.value.split(',');
              const nome = partes[partes.length - 1].trim();

              if (!nome) return;

              processarInstituicao(nome);

              // Finaliza a instituição e deixa espaço para a próxima.
              campo.value = campo.value.trimEnd() + ', ';

              esconderSugestoes();
              atualizarCidades();
              atualizarHistorico();

              campo.focus();
          }

          if (evento.key === 'Escape') {
              esconderSugestoes();
          }
      });

      document.addEventListener('click', function (evento) {
          if (
              !sugestoes.contains(evento.target) &&
              evento.target !== campo
          ) {
              esconderSugestoes();
          }
      });

      function atualizarHistorico() {
          const bloco = document.getElementById('campo-historico');
          const arquivo = document.getElementById('id_historico_escola');

          if (!bloco || !arquivo) return;

          const temInstituicao = obterNomes().length > 0;

          bloco.hidden = !temInstituicao;
          arquivo.required = temInstituicao;
      }

      // Recupera as cidades caso o formulário volte com erros.
      try {
          const cidadesSalvas = JSON.parse(campoCidades.value || '{}');

          Object.entries(cidadesSalvas).forEach(([nome, cidade]) => {
              criarCampoCidade(nome, cidade);
          });
      } catch (erro) {
          campoCidades.value = '{}';
      }

      // Se o formulário for enviado com um nome ainda não confirmado,
      // confirma esse nome e cria o campo de cidade correspondente.
      if (formulario) {
        formulario.addEventListener('submit', function (evento) {
            const nomes = obterNomes();
            let criouCampo = false;

            nomes.forEach(function (nome) {
                const instituicaoCadastrada = encontrarInstituicao(nome);

                // Se não estiver cadastrada, precisa informar a cidade.
                if (!instituicaoCadastrada) {
                    const quantidadeAntes = containerCidades.children.length;

                    criarCampoCidade(nome);

                    if (containerCidades.children.length > quantidadeAntes) {
                        criouCampo = true;
                    }
                }
            });

            atualizarCidades();

            // Dá tempo para a pessoa preencher as cidades que faltam.
            if (criouCampo) {
                evento.preventDefault();

                const primeiroCampoVazio = containerCidades.querySelector(
                    '[data-cidade-instituicao]:invalid'
                );

                if (primeiroCampoVazio) {
                    primeiroCampoVazio.focus();
                }
            }
        });
    }

      const arquivo = document.getElementById('id_historico_escola');
      const nomeArquivo = document.getElementById('upload-nome');
      const erroArquivo = document.getElementById('erro_historico');

      if (arquivo) {
          arquivo.addEventListener('change', function () {
              if (erroArquivo) erroArquivo.textContent = '';

              const selecionado = this.files[0];

              if (!selecionado) return;

              const extensaoValida = /\.(pdf|jpg|jpeg|png)$/i.test(selecionado.name);
              const tamanhoValido = selecionado.size <= 5 * 1024 * 1024;

              if (!extensaoValida || !tamanhoValido) {
                  if (erroArquivo) {
                      erroArquivo.textContent = !extensaoValida
                          ? 'Envie um arquivo PDF, JPG ou PNG.'
                          : 'O arquivo pode ter no máximo 5 MB.';
                  }

                  this.value = '';

                  if (nomeArquivo) {
                      nomeArquivo.textContent = 'Clique para anexar o arquivo';
                  }

                  return;
              }

              if (nomeArquivo) {
                  nomeArquivo.textContent = selecionado.name;
              }
          });
      }

      atualizarHistorico();
      mostrarSugestoes();
  });