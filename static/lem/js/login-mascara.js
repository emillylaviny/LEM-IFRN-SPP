document.addEventListener('DOMContentLoaded', function () {
  var campo = document.querySelector('input[name="username"]');
  if (!campo) return;

  // 12345678901 -> 123.456.789-01 (formata conforme o usuário digita)
  function mascaraCpf(digitos) {
    if (digitos.length > 9) return digitos.replace(/(\d{3})(\d{3})(\d{3})(\d{1,2})/, '$1.$2.$3-$4');
    if (digitos.length > 6) return digitos.replace(/(\d{3})(\d{3})(\d{1,3})/, '$1.$2.$3');
    if (digitos.length > 3) return digitos.replace(/(\d{3})(\d{1,3})/, '$1.$2');
    return digitos;
  }

  function formatar(valor) {
    var soNumerico = !/[^\d.\-\s]/.test(valor);   // só dígitos, ponto, traço e espaço

    if (soNumerico) {
      // CPF tem 11 dígitos: o que passar disso é descartado.
      var digitos = valor.replace(/\D/g, '').slice(0, 11);
      return mascaraCpf(digitos);
    }

    // Virou e-mail (tem letra ou @). Só desfaz a máscara se o início for EXATAMENTE
    // o que a máscara colocou; assim "12.34@x.com" ou "2024.ana@x.com" não são alterados.
    return valor.replace(/^[\d.\-]+/, function (inicio) {
      var d = inicio.replace(/\D/g, '');
      return inicio === mascaraCpf(d) ? d : inicio;
    });
  }

  campo.addEventListener('input', function () {
    var antes = campo.value;
    var novo = formatar(antes);
    if (novo === antes) return;

    // Mantém o cursor no mesmo lugar (contando quantos caracteres "úteis" ficaram antes dele)
    var pos = campo.selectionStart;
    var uteis = antes.slice(0, pos).replace(/[.\-\s]/g, '').length;

    campo.value = novo;

    var nova = 0, vistos = 0;
    while (nova < novo.length && vistos < uteis) {
      if (!/[.\-\s]/.test(novo[nova])) vistos++;
      nova++;
    }
    campo.setSelectionRange(nova, nova);
  });
});