(function () {
  "use strict";

  var WA = "5537991379646";
  document.documentElement.classList.add("js-enabled");

  /* ---------- Ano automático no rodapé ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---------- Menu mobile acessível ---------- */
  var menuToggle = document.getElementById("menuToggle");
  var mobileNav = document.getElementById("mobileNav");

  function setMenuOpen(isOpen) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    menuToggle.setAttribute("aria-label", isOpen ? "Fechar menu de navegação" : "Abrir menu de navegação");
    mobileNav.hidden = !isOpen;
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", function () {
      var expanded = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!expanded);
    });

    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    });
  }

  /* ---------- Faixa rolante (marquee) ---------- */
  var track = document.getElementById("marqueeTrack");
  if (track) {
    track.innerHTML += track.innerHTML;
  }

  /* ---------- Status aberto/fechado (horário de Brasília) ---------- */
  function updateStatus() {
    var nowStr = new Date().toLocaleString("en-US", { timeZone: "America/Sao_Paulo" });
    var now = new Date(nowStr);
    var day = now.getDay(); /* 0 dom ... 6 sab */
    var mins = now.getHours() * 60 + now.getMinutes();
    var isOpen = day >= 1 && day <= 5 && mins >= 8 * 60 && mins < 18 * 60;

    var pairs = [
      ["statusDot", "statusText"],
      ["statusDot2", "statusText2"]
    ];

    pairs.forEach(function (pair) {
      var dot = document.getElementById(pair[0]);
      var txt = document.getElementById(pair[1]);
      if (!dot || !txt) return;

      dot.className = "status-dot " + (isOpen ? "open" : "closed");

      if (isOpen) {
        txt.textContent = "Aberto agora · hoje até às 18h, sem fechar para almoço";
      } else if (day >= 1 && day <= 5 && mins < 8 * 60) {
        txt.textContent = "Fechado agora · abrimos hoje às 08h";
      } else if (day === 5 || day === 6 || day === 0) {
        txt.textContent = "Fechado agora · voltamos segunda às 08h";
      } else {
        txt.textContent = "Fechado agora · voltamos amanhã às 08h";
      }
    });
  }

  updateStatus();
  setInterval(updateStatus, 60000);

  /* ---------- Formulário de orçamento para WhatsApp ---------- */
  var form = document.getElementById("quoteForm");
  var fPeca = document.getElementById("f-peca");
  var fCarro = document.getElementById("f-carro");
  var fCidade = document.getElementById("f-cidade");
  var fNome = document.getElementById("f-nome");
  var fDetalhes = document.getElementById("f-detalhes");
  var preview = document.getElementById("msgPreview");
  var error = document.getElementById("formError");

  if (form && fPeca && fCarro && fCidade && fNome && fDetalhes && preview && error) {
    function tipoSelecionado() {
      var checked = form.querySelector('input[name="tipo"]:checked');
      return checked ? checked.value : "Tanto faz, quero o melhor preço";
    }

    function buildMessage() {
      var peca = fPeca.value || "(peça)";
      var carro = fCarro.value.trim() || "(modelo e ano do carro)";
      var lines = [
        "Olá! Vim pelo site da AL Latarias e quero um orçamento.",
        "",
        "Peça: " + peca,
        "Carro: " + carro,
        "Preferência: " + tipoSelecionado(),
        "Cidade: " + fCidade.value
      ];

      if (fDetalhes.value.trim()) {
        lines.push("Detalhes: " + fDetalhes.value.trim());
      }
      if (fNome.value.trim()) {
        lines.push("Nome: " + fNome.value.trim());
      }

      return lines.join("\n");
    }

    function refreshPreview() {
      preview.textContent = buildMessage();
    }

    form.addEventListener("input", function () {
      fPeca.classList.remove("invalid");
      fCarro.classList.remove("invalid");
      error.classList.remove("show");
      refreshPreview();
    });

    form.addEventListener("change", refreshPreview);
    refreshPreview();

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;

      if (!fPeca.value) {
        fPeca.classList.add("invalid");
        ok = false;
      }
      if (!fCarro.value.trim()) {
        fCarro.classList.add("invalid");
        ok = false;
      }

      if (!ok) {
        error.classList.add("show");
        (fPeca.value ? fCarro : fPeca).focus();
        return;
      }

      var url = "https://wa.me/" + WA + "?text=" + encodeURIComponent(buildMessage());
      window.open(url, "_blank", "noopener");
    });

    /* Clicar numa categoria preenche o formulário automaticamente */
    document.querySelectorAll(".cat[data-peca]").forEach(function (card) {
      card.addEventListener("click", function () {
        fPeca.value = card.getAttribute("data-peca") || "";
        fPeca.classList.remove("invalid");
        error.classList.remove("show");
        refreshPreview();
        setTimeout(function () {
          fCarro.focus({ preventScroll: true });
        }, 550);
      });
    });
  }

  /* ---------- Animação sutil ao rolar ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length > 0) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    reveals.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add("in");
    });
  }
})();
