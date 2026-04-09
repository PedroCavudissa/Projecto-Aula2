// 1. Inicialização do EmailJS 
(function() {
  if (typeof emailjs !== 'undefined') {
      emailjs.init("SHvMPCIHzsYoEHt_W"); 
  }
})();

// 2. Funções Matemáticas 
const normalizar = t => t.toUpperCase().replace(/[^A-Z]/g, '');
const l2n = l => l.charCodeAt(0) - 65;
const n2l = n => String.fromCharCode(((n % 26 + 26) % 26) + 65);

function invMod(a, m) {
  a = (a % m + m) % m;
  for (let x = 1; x < m; x++) {
      if ((a * x) % m === 1) return x;
  }
  return null;
}

function multiplicar(m, v) {
  return [
      (m[0][0] * v[0] + m[0][1] * v[1]) % 26,
      (m[1][0] * v[0] + m[1][1] * v[1]) % 26
  ];
}

// 3. Validação e Captura da Chave
function obterChaveValidada() {
  const k00 = document.getElementById('k00').value;
  const k01 = document.getElementById('k01').value;
  const k10 = document.getElementById('k10').value;
  const k11 = document.getElementById('k11_val').value;

  if (!k00 || !k01 || !k10 || !k11) {
      alert("Erro: Preencha todos os campos da matriz com números!");
      return null;
  }

  const matriz = [
      [parseInt(k00), parseInt(k01)],
      [parseInt(k10), parseInt(k11)]
  ];

  let det = (matriz[0][0] * matriz[1][1] - matriz[0][1] * matriz[1][0]) % 26;
  if (det < 0) det += 26;

  if (invMod(det, 26) === null) {
      alert("Chave inválida: O determinante (" + det + ") não é invertível mod 26.");
      return null;
  }
  return matriz;
}
// Função para copiar o resultado para a área de transferência
function copiarTexto() {
  const texto = document.getElementById("resultado").innerText;

  // Verifica se existe algo para copiar
  if (texto === "---" || texto === "") {
      alert("Não há nada para copiar! Cifre uma mensagem primeiro.");
      return;
  }

  // Tenta copiar usando a API do navegador
  navigator.clipboard.writeText(texto).then(() => {
      alert("Texto copiado com sucesso: " + texto);
  }).catch(err => {
      console.error("Erro ao copiar: ", err);
      alert("Erro ao copiar o texto.");
  });
}
// 4. Cifragem 
function executarCifragem() {
  const chave = obterChaveValidada();
  if (!chave) return;

  let texto = normalizar(document.getElementById("mensagem").value);
  if (texto.length === 0) return alert("Digite uma mensagem!");
  if (texto.length % 2 !== 0) texto += "X"; 

  let res = "";
  for (let i = 0; i < texto.length; i += 2) {
      let v = [l2n(texto[i]), l2n(texto[i+1])];
      let r = multiplicar(chave, v);
      res += n2l(r[0]) + n2l(r[1]);
  }
  document.getElementById("resultado").innerText = res;
}

// 5. Decifragem (Resolve o erro do decifrar.html) 
function executarDecifragem() {
  const k = obterChaveValidada();
  if (!k) return;

  let det = (k[0][0] * k[1][1] - k[0][1] * k[1][0]) % 26;
  let invDet = invMod(det < 0 ? det + 26 : det, 26);
  
  // Matriz Inversa Adjunta [cite: 189]
  const invK = [
      [(k[1][1] * invDet) % 26, ((-k[0][1] + 26) * invDet) % 26],
      [((-k[1][0] + 26) * invDet) % 26, (k[0][0] * invDet) % 26]
  ];

  let texto = normalizar(document.getElementById("mensagem").value);
  if (texto.length === 0) return alert("Digite o texto cifrado!");

  let res = "";
  for (let i = 0; i < texto.length; i += 2) {
      let v = [l2n(texto[i]), l2n(texto[i+1])];
      let r = multiplicar(invK, v);
      res += n2l(r[0]) + n2l(r[1]);
  }
  document.getElementById("resultado").innerText = res;
}

// 6. Envio de Email
function enviarEmail() {
  const email = document.getElementById("email_destino").value;
  const cifrado = document.getElementById("resultado").innerText;
  
  // Captura os valores atuais da matriz para enviar no email
  const v11 = document.getElementById('k00').value;
  const v12 = document.getElementById('k01').value;
  const v21 = document.getElementById('k10').value;
  const v22 = document.getElementById('k11_val').value;

  if (!email.includes("@") || cifrado === "---" || cifrado === "") {
      alert("Verifique o e-mail e se o texto já foi cifrado.");
      return;
  }

  const params = {
      to_email: email,
      texto_cifrado: cifrado,
      // Agora a chave envia os números reais que estão nos inputs
      chave: `[[${v11}, ${v12}], [${v21}, ${v22}]]`
  };

  emailjs.send("service_v681vx1", "template_oaq295d", params)
      .then(() => {
          alert("Email enviado com sucesso para " + email);
      }, (err) => {
          alert("Erro EmailJS: " + JSON.stringify(err));
      });
}

// 7. Gerar Chave Aleatória (Que tinha desaparecido)
function gerarChaveAleatoria() {
  while (true) {
      let m = [
          [Math.floor(Math.random() * 26), Math.floor(Math.random() * 26)],
          [Math.floor(Math.random() * 26), Math.floor(Math.random() * 26)]
      ];
      
      let det = (m[0][0] * m[1][1] - m[0][1] * m[1][0]) % 26;
      if (det < 0) det += 26;
      
      // Verifica se a matriz é válida (invertível mod 26)
      if (invMod(det, 26) !== null) {
          document.getElementById('k00').value = m[0][0];
          document.getElementById('k01').value = m[0][1];
          document.getElementById('k10').value = m[1][0];
          document.getElementById('k11_val').value = m[1][1];
          return;
      }
  }
}