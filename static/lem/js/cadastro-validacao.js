  const cpfInput = document.getElementById('id_cpf');

  cpfInput.addEventListener('input', function () {
    let v = this.value.replace(/\D/g, '').slice(0, 11);
    v = v.replace(/(\d{3})(\d)/, '$1.$2')
         .replace(/(\d{3})(\d)/, '$1.$2')
         .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    this.value = v;
  });

  // ---------- Validação do e-mail ----------
  const emailInput = document.getElementById('id_email');
  const emailErro = document.getElementById('erro_email');

  function validarEmail() {
    const v = emailInput.value.trim();
    let msg = '';

    if (!v) {
      msg = 'Informe seu e-mail.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      msg = 'Digite um e-mail válido, por exemplo: nome@exemplo.com';
    }

    emailInput.setCustomValidity(msg);
    emailErro.textContent = msg;
    return !msg;
  }

  emailInput.addEventListener('blur', validarEmail);
  emailInput.addEventListener('input', function () {
    if (emailErro.textContent) validarEmail();
  });

  // ---------- Mostrar / ocultar senha ----------
  document.querySelectorAll('.cad-eye').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const input = document.getElementById(btn.dataset.target);
      const icone = btn.querySelector('i');
      const mostrar = input.type === 'password';

      input.type = mostrar ? 'text' : 'password';
      icone.classList.toggle('bi-eye', !mostrar);
      icone.classList.toggle('bi-eye-slash', mostrar);
      btn.setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha');
    });
  });

  // ---------- Requisitos da senha (feedback visual) ----------
  const senhaInput = document.getElementById('id_senha');
  const regras = {
    tamanho:   function (s) { return s.length >= 6; },
    maiuscula: function (s) { return /[A-Z]/.test(s); },
    especial:  function (s) { return /[^A-Za-z0-9]/.test(s); },
    numero:    function (s) { return /\d/.test(s); }
  };

  function atualizarRegras() {
    const s = senhaInput.value;
    document.querySelectorAll('#regras-senha li').forEach(function (li) {
      const ok = regras[li.dataset.regra](s);
      const icone = li.querySelector('i');
      li.classList.toggle('ok', ok);
      icone.classList.toggle('bi-check-circle-fill', ok);
      icone.classList.toggle('bi-circle', !ok);
    });
  }

  senhaInput.addEventListener('input', atualizarRegras);
  atualizarRegras();