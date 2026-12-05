  document.addEventListener('DOMContentLoaded', function () {
    var campo = document.querySelector('input[name="username"]');

    function formatar(valor) {
      var digitos = valor.replace(/\D/g, '');

      // Tem letra ou @: é e-mail. Tira a pontuação que a máscara pôs na parte numérica inicial.
      if (/[^\d.\-\s]/.test(valor)) {
        return valor.replace(/^[\d.\-\s]+/, function (parte) {
          return parte.replace(/\D/g, '');
        });
      }

      // Mais de 11 dígitos: não é CPF, deixa só os números.
      if (digitos.length > 11) { return digitos; }

      if (digitos.length > 9) return digitos.replace(/(\d{3})(\d{3})(\d{3})(\d{1,2})/, '$1.$2.$3-$4');
      if (digitos.length > 6) return digitos.replace(/(\d{3})(\d{3})(\d{1,3})/, '$1.$2.$3');
      if (digitos.length > 3) return digitos.replace(/(\d{3})(\d{1,3})/, '$1.$2');
      return digitos;
    }

    campo.addEventListener('input', function () {
      var novo = formatar(campo.value);
      if (novo !== campo.value) { campo.value = novo; }
    });
  });