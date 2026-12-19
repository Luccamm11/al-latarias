// AL Latarias — interações leves, sem dependências.
(function () {
  "use strict";
  var WHATSAPP = "5537991379646";
  var reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Ano do rodapé
  var ano = document.getElementById("ano");
  if (ano) ano.textContent = String(new Date().getFullYear());

  // Menu mobile acessível (Esc fecha)
  var btn = document.getElementById("menuBtn");
  var menu = document.getElementById("menu");
  function fecharMenu() {
    if (!btn || !menu) return;
    menu.classList.remove("aberto");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", "Abrir menu");
  }
  if (btn && menu) {
    btn.addEventListener("click", function () {
      var aberto = menu.classList.toggle("aberto");
      btn.setAttribute("aria-expanded", String(aberto));
      btn.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.tagName === "A") fecharMenu();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") fecharMenu();
    });
  }

  // Faixa rolante: duplica o conteúdo para o loop ficar contínuo
  var trilho = document.getElementById("faixaTrilho");
  if (trilho && !reduzMovimento) trilho.innerHTML += trilho.innerHTML;

  // Indicador aberto/fechado (fuso da loja)
  function atualizarStatus() {
    var agora = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));
    var dia = agora.getDay(); // 0 dom ... 6 sáb
    var mins = agora.getHours() * 60 + agora.getMinutes();
    var aberto = dia >= 1 && dia <= 5 && mins >= 8 * 60 && mins < 18 * 60;
    var texto;
    if (aberto) texto = "Aberto agora · hoje até às 18h, sem fechar para almoço";
    else if (dia >= 1 && dia <= 5 && mins < 8 * 60) texto = "Fechado agora · abrimos hoje às 08h";
    else if (dia === 5 || dia === 6 || dia === 0) texto = "Fechado agora · voltamos segunda às 08h";
    else texto = "Fechado agora · voltamos amanhã às 08h";
    [["statusDot", "statusText"], ["statusDot2", "statusText2"]].forEach(function (par) {
      var dot = document.getElementById(par[0]);
      var txt = document.getElementById(par[1]);
      if (!dot || !txt) return;
      dot.className = "status-dot " + (aberto ? "aberto" : "fechado");
      txt.textContent = texto;
    });
  }
  atualizarStatus();
  setInterval(atualizarStatus, 60000);

  // Reveal de scroll leve (transform/opacity). Sem JS ou com movimento
  // reduzido, o conteúdo já nasce visível — nada fica escondido.
  var reveals = document.querySelectorAll(".reveal");
  if (!reduzMovimento && "IntersectionObserver" in window && reveals.length) {
    document.documentElement.classList.add("js-reveal");
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("in");
          obs.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { obs.observe(el); });
  }

  // Cards de peças: 1 toque preenche o formulário e leva até ele
  var pecas = [
    ["Latarias", "Portas, capôs, para-lamas, tampas e painéis para reparar a carroceria."],
    ["Para-choques", "Dianteiros e traseiros, novos e usados."],
    ["Faróis", "Faróis completos para você voltar a enxergar — e ser visto — com segurança."],
    ["Lanternas", "Lanternas traseiras e de sinalização, do modelo certo para o seu carro."],
    ["Retrovisores", "Retrovisores completos e peças de reposição para os dois lados."],
    ["Grades", "Grades frontais e molduras que devolvem a frente do carro."],
    ["Emblemas", "Emblemas e identificações para o acabamento ficar completo."],
    ["Borrachas", "Borrachas de vedação para porta, vidro e porta-malas."],
    ["Calhas de chuva", "Calhas para rodar com o vidro entreaberto mesmo em dia de chuva."]
  ];
  var grid = document.getElementById("gridPecas");
  var campoPeca = document.getElementById("fPeca");
  var campoCarro = document.getElementById("fCarro");
  if (grid) {
    pecas.forEach(function (p, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "card-peca reveal";
      b.setAttribute("aria-label", "Pedir orçamento de " + p[0]);
      var n = document.createElement("span"); n.className = "card-num";
      n.textContent = (i + 1 < 10 ? "0" : "") + (i + 1); n.setAttribute("aria-hidden", "true");
      var h = document.createElement("h3"); h.textContent = p[0];
      var d = document.createElement("p"); d.textContent = p[1];
      var s = document.createElement("span"); s.className = "pedir"; s.textContent = "Pedir orçamento";
      b.appendChild(n); b.appendChild(h); b.appendChild(d); b.appendChild(s);
      b.addEventListener("click", function () {
        if (campoPeca) {
          campoPeca.value = p[0];
          campoPeca.dispatchEvent(new Event("change", { bubbles: true }));
        }
        var alvo = document.getElementById("orcamento");
        if (alvo) alvo.scrollIntoView({ behavior: reduzMovimento ? "auto" : "smooth" });
        if (campoCarro) {
          setTimeout(function () { campoCarro.focus({ preventScroll: true }); },
            reduzMovimento ? 50 : 600);
        }
      });
      grid.appendChild(b);
    });
    // Cards criados depois entram no reveal também
    if (document.documentElement.classList.contains("js-reveal") && "IntersectionObserver" in window) {
      grid.querySelectorAll(".reveal").forEach(function (el) { obs.observe(el); });
    }
  }

  // Formulário de orçamento -> mensagem pronta no WhatsApp
  var form = document.getElementById("formOrcamento");
  if (!form) return;
  var campos = {
    peca: campoPeca,
    carro: campoCarro,
    cidade: document.getElementById("fCidade"),
    nome: document.getElementById("fNome"),
    detalhes: document.getElementById("fDetalhes")
  };
  var aviso = document.getElementById("formAviso");
  var enviar = document.getElementById("btnEnviar");
  var balao = document.getElementById("previewBalao");

  function tipoEscolhido() {
    var marcado = form.querySelector('input[name="tipo"]:checked');
    return marcado ? marcado.value : "Tanto faz";
  }
  function montarMensagem() {
    var linhas = ["Olá! Quero um orçamento de peça na AL Latarias."];
    if (campos.nome.value.trim()) linhas.push("Meu nome é " + campos.nome.value.trim() + ".");
    if (campos.peca.value) linhas.push("Peça: " + campos.peca.value + ".");
    if (campos.carro.value.trim()) linhas.push("Carro: " + campos.carro.value.trim() + ".");
    linhas.push("Prefiro: " + tipoEscolhido().toLowerCase() + ".");
    linhas.push("Minha cidade: " + campos.cidade.value + ".");
    if (campos.detalhes.value.trim()) linhas.push("Detalhes: " + campos.detalhes.value.trim() + ".");
    return linhas.join("\n");
  }
  function atualizar() {
    var pronto = Boolean(campos.peca.value) && campos.carro.value.trim().length > 1;
    enviar.disabled = !pronto;
    aviso.classList.toggle("ok", pronto);
    aviso.textContent = pronto
      ? "Pronto! Confira a mensagem e aperte enviar."
      : "Falta só escolher a peça e informar o modelo e ano do carro.";
    balao.textContent = montarMensagem();
  }
  form.addEventListener("input", atualizar);
  form.addEventListener("change", atualizar);
  atualizar();

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (enviar.disabled) {
      if (!campos.peca.value) campos.peca.focus();
      else campos.carro.focus();
      return;
    }
    window.open("https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(montarMensagem()), "_blank", "noopener");
  });
})();
