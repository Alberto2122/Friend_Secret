/* Amigo Secreto — lógica da aplicação (demonstração local, sem back-end) */
(function () {
  "use strict";

  var CHAVE = "friendsecret-v1";
  var CORES_AVATAR = ["#14532d", "#dc2626", "#b45309", "#7c3aed", "#0369a1", "#be185d", "#0f766e", "#a16207"];
  var EMOJIS = ["😀", "😂", "😍", "🎁", "🎄", "🎅", "🤫", "😊", "👍", "❤️", "🎉", "🥳", "😄", "😉", "😎", "🤗", "🎈", "🎂", "🍫", "☕", "📚", "🎮", "🎵", "✨"];
  var RESPOSTAS = [
    "Que legal! 🎁",
    "Mal posso esperar pela revelação!",
    "Já sei o que vou dar pro meu amigo secreto 🤫",
    "Alguém tem uma ideia de presente?",
    "Esse ano o sorteio foi demais!",
    "🎄🎅",
    "Contando os dias!",
    "Não contem pra ninguém quem vocês tiraram!"
  ];

  var estado = carregar();

  /* ---------- Estado ---------- */
  function estadoVazio() {
    return { nome: "", grupo: "", participantes: [], sorteio: null, mensagens: [], ideias: "", boasVindasChat: false };
  }
  function carregar() {
    try {
      var salvo = JSON.parse(localStorage.getItem(CHAVE) || "null");
      if (salvo && typeof salvo === "object") {
        var base = estadoVazio();
        for (var k in base) { if (salvo[k] !== undefined) base[k] = salvo[k]; }
        return base;
      }
    } catch (e) { /* ignora dados corrompidos */ }
    return estadoVazio();
  }
  function salvar() {
    try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (e) { /* armazenamento indisponível */ }
  }

  /* ---------- Utilidades ---------- */
  function $(id) { return document.getElementById(id); }
  function iniciais(nome) {
    var partes = nome.trim().split(/\s+/);
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return (partes[0][0] + partes[1][0]).toUpperCase();
  }
  function corDe(nome) {
    var soma = 0;
    for (var i = 0; i < nome.length; i++) soma += nome.charCodeAt(i);
    return CORES_AVATAR[soma % CORES_AVATAR.length];
  }
  function horaAgora() {
    var d = new Date();
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }
  function criarAvatar(nome, grande) {
    var el = document.createElement("div");
    el.className = "avatar" + (grande ? " avatar-grande" : "");
    el.style.background = corDe(nome);
    el.textContent = iniciais(nome);
    return el;
  }
  function mostrarErro(el, msg) {
    el.textContent = msg;
    el.hidden = !msg;
  }

  /* ---------- Navegação ---------- */
  function mostrarTela(id) {
    var painelEmoji = $("painel-emoji");
    if (painelEmoji) painelEmoji.hidden = true;
    document.querySelectorAll("#app .tela").forEach(function (s) { s.classList.remove("tela-ativa"); });
    $(id).classList.add("tela-ativa");
    document.querySelectorAll(".aba").forEach(function (a) {
      a.classList.toggle("aba-ativa", a.dataset.tela === id);
    });
    if (id === "tela-chat") abrirChat();
    if (id === "tela-meu-amigo") renderMeuAmigo();
    if (id === "tela-sorteio") renderSorteio();
  }
  document.querySelectorAll(".aba").forEach(function (aba) {
    aba.addEventListener("click", function () { mostrarTela(aba.dataset.tela); });
  });

  function entrarNoApp() {
    $("tela-login").classList.remove("tela-ativa");
    $("app").hidden = false;
    $("topo-usuario").hidden = false;
    $("topo-grupo").textContent = "Grupo: " + estado.grupo;
    $("topo-nome").textContent = "Olá, " + estado.nome + "!";
    renderParticipantes();
    renderSorteio();
    renderOnline();
    renderMensagens();
    renderMeuAmigo();
    mostrarTela("tela-participantes");
  }

  /* ---------- Login ---------- */
  $("form-login").addEventListener("submit", function (e) {
    e.preventDefault();
    var nome = $("login-nome").value.trim();
    var grupo = $("login-grupo").value.trim();
    if (!nome || !grupo) { mostrarErro($("login-erro"), "Preencha seu nome e o nome do grupo."); return; }
    estado.nome = nome;
    estado.grupo = grupo;
    if (estado.participantes.indexOf(nome) === -1) estado.participantes.push(nome);
    salvar();
    entrarNoApp();
  });

  $("btn-sair").addEventListener("click", function () {
    estado.nome = "";
    salvar();
    $("app").hidden = true;
    $("topo-usuario").hidden = true;
    $("tela-login").classList.add("tela-ativa");
    $("login-nome").value = "";
  });

  /* ---------- Participantes ---------- */
  function renderParticipantes() {
    var lista = $("lista-participantes");
    lista.innerHTML = "";
    estado.participantes.forEach(function (p) {
      var li = document.createElement("li");
      li.appendChild(criarAvatar(p));
      var nomeEl = document.createElement("span");
      nomeEl.className = "nome";
      nomeEl.textContent = p;
      li.appendChild(nomeEl);
      if (p === estado.nome) {
        var voce = document.createElement("span");
        voce.className = "voce";
        voce.textContent = "você";
        li.appendChild(voce);
      }
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-remover";
      btn.textContent = "✕";
      btn.setAttribute("aria-label", "Remover " + p);
      btn.addEventListener("click", function () { removerParticipante(p); });
      li.appendChild(btn);
      lista.appendChild(li);
    });
    $("lista-vazia").hidden = estado.participantes.length > 0;
    $("total-participantes").textContent = estado.participantes.length;
    $("btn-ir-sorteio").disabled = estado.participantes.length < 3;
  }

  function removerParticipante(p) {
    estado.participantes = estado.participantes.filter(function (x) { return x !== p; });
    if (estado.sorteio) estado.sorteio = null; // mudança de participantes invalida o sorteio
    salvar();
    renderParticipantes();
    renderOnline();
  }

  $("form-participante").addEventListener("submit", function (e) {
    e.preventDefault();
    var nome = $("input-participante").value.trim();
    if (!nome) { mostrarErro($("erro-participante"), "Digite o nome do participante."); return; }
    var existe = estado.participantes.some(function (p) { return p.toLowerCase() === nome.toLowerCase(); });
    if (existe) { mostrarErro($("erro-participante"), "Essa pessoa já está na lista."); return; }
    mostrarErro($("erro-participante"), "");
    estado.participantes.push(nome);
    if (estado.sorteio) estado.sorteio = null;
    $("input-participante").value = "";
    salvar();
    renderParticipantes();
    renderOnline();
  });

  $("btn-ir-sorteio").addEventListener("click", function () { mostrarTela("tela-sorteio"); });
  $("btn-ir-sorteio-2").addEventListener("click", function () { mostrarTela("tela-sorteio"); });

  /* ---------- Sorteio ---------- */
  function embaralhar(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  // Sorteio por deslocamento cíclico da lista embaralhada:
  // cada um tira o próximo da lista — ninguém tira a si mesmo,
  // ninguém se repete e todos tiram exatamente um amigo.
  function fazerSorteio() {
    var ordem = embaralhar(estado.participantes);
    var resultado = {};
    for (var i = 0; i < ordem.length; i++) {
      resultado[ordem[i]] = ordem[(i + 1) % ordem.length];
    }
    estado.sorteio = resultado;
    salvar();
  }

  function renderSorteio() {
    var temSorteio = !!estado.sorteio;
    $("sorteio-antes").hidden = temSorteio;
    $("sorteio-depois").hidden = !temSorteio;
    $("sorteio-animacao").hidden = true;
    $("cartao-revelado").hidden = true;
    if (temSorteio) {
      var lista = $("lista-revelar");
      lista.innerHTML = "";
      estado.participantes.forEach(function (p) {
        var li = document.createElement("li");
        li.appendChild(criarAvatar(p));
        var nomeEl = document.createElement("span");
        nomeEl.className = "nome";
        nomeEl.textContent = p;
        li.appendChild(nomeEl);
        var ver = document.createElement("span");
        ver.className = "ver";
        ver.textContent = "revelar →";
        li.appendChild(ver);
        li.addEventListener("click", function () { revelar(p); });
        lista.appendChild(li);
      });
    } else {
      $("sorteio-resumo").textContent =
        estado.participantes.length >= 3
          ? estado.participantes.length + " participantes — pronto para sortear!"
          : "Adicione pelo menos 3 participantes para sortear.";
      $("btn-sortear").disabled = estado.participantes.length < 3;
    }
  }

  function revelar(nome) {
    if (!estado.sorteio) return;
    $("revelado-para").textContent = "Para: " + nome;
    $("revelado-nome").textContent = estado.sorteio[nome];
    $("cartao-revelado").hidden = false;
    if ($("cartao-revelado").scrollIntoView) {
      $("cartao-revelado").scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  $("btn-esconder").addEventListener("click", function () {
    $("cartao-revelado").hidden = true;
  });

  function iniciarSorteio() {
    $("sorteio-antes").hidden = true;
    $("sorteio-depois").hidden = true;
    $("sorteio-animacao").hidden = false;
    setTimeout(function () {
      fazerSorteio();
      renderSorteio();
    }, 1200);
  }
  $("btn-sortear").addEventListener("click", iniciarSorteio);
  $("btn-sortear-novamente").addEventListener("click", iniciarSorteio);

  /* ---------- Bate-papo ---------- */
  function renderOnline() {
    var lista = $("lista-online");
    lista.innerHTML = "";
    estado.participantes.forEach(function (p) {
      var li = document.createElement("li");
      var ponto = document.createElement("span");
      ponto.className = "ponto-online";
      li.appendChild(ponto);
      var nomeEl = document.createElement("span");
      nomeEl.textContent = p + (p === estado.nome ? " (você)" : "");
      li.appendChild(nomeEl);
      lista.appendChild(li);
    });
  }

  function renderMensagens() {
    var caixa = $("chat-mensagens");
    caixa.innerHTML = "";
    estado.mensagens.forEach(function (m) {
      if (m.sistema) {
        var sys = document.createElement("div");
        sys.className = "msg-sistema";
        sys.textContent = m.texto;
        caixa.appendChild(sys);
        return;
      }
      var msg = document.createElement("div");
      msg.className = "msg" + (m.nome === estado.nome ? " msg-minha" : "");
      msg.appendChild(criarAvatar(m.nome));
      var corpo = document.createElement("div");
      corpo.className = "msg-corpo";
      var topo = document.createElement("div");
      topo.className = "msg-topo";
      var nomeEl = document.createElement("span");
      nomeEl.className = "msg-nome";
      nomeEl.textContent = m.nome;
      var horaEl = document.createElement("span");
      horaEl.className = "msg-hora";
      horaEl.textContent = m.hora;
      topo.appendChild(nomeEl);
      topo.appendChild(horaEl);
      var textoEl = document.createElement("p");
      textoEl.className = "msg-texto";
      textoEl.textContent = m.texto;
      corpo.appendChild(topo);
      corpo.appendChild(textoEl);
      msg.appendChild(corpo);
      caixa.appendChild(msg);
    });
    caixa.scrollTop = caixa.scrollHeight;
  }

  function abrirChat() {
    if (!estado.boasVindasChat) {
      estado.boasVindasChat = true;
      estado.mensagens.push({ sistema: true, texto: "Bem-vindo(a) ao bate-papo do grupo " + estado.grupo + "! 🎄" });
      salvar();
      renderMensagens();
    }
  }

  function simularResposta() {
    var outros = estado.participantes.filter(function (p) { return p !== estado.nome; });
    if (outros.length === 0) return;
    var quem = outros[Math.floor(Math.random() * outros.length)];
    var texto = RESPOSTAS[Math.floor(Math.random() * RESPOSTAS.length)];
    var digitando = $("chat-digitando");
    digitando.textContent = quem + " está digitando...";
    digitando.hidden = false;
    setTimeout(function () {
      digitando.hidden = true;
      estado.mensagens.push({ nome: quem, texto: texto, hora: horaAgora() });
      salvar();
      renderMensagens();
    }, 1200 + Math.random() * 1300);
  }

  $("form-chat").addEventListener("submit", function (e) {
    e.preventDefault();
    var texto = $("input-chat").value.trim();
    if (!texto) return;
    estado.mensagens.push({ nome: estado.nome, texto: texto, hora: horaAgora() });
    $("input-chat").value = "";
    $("painel-emoji").hidden = true;
    salvar();
    renderMensagens();
    simularResposta();
  });

  /* Painel de emojis */
  var painel = $("painel-emoji");
  EMOJIS.forEach(function (emoji) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = emoji;
    b.addEventListener("click", function () {
      var input = $("input-chat");
      var inicio = input.selectionStart || input.value.length;
      input.value = input.value.slice(0, inicio) + emoji + input.value.slice(input.selectionEnd || inicio);
      input.focus();
      painel.hidden = true;
    });
    painel.appendChild(b);
  });
  $("btn-emoji").addEventListener("click", function (e) {
    e.stopPropagation();
    painel.hidden = !painel.hidden;
    $("btn-emoji").setAttribute("aria-expanded", String(!painel.hidden));
  });
  document.addEventListener("click", function (e) {
    if (!painel.hidden && !painel.contains(e.target)) painel.hidden = true;
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") painel.hidden = true;
  });

  /* ---------- Meu amigo secreto ---------- */
  function renderMeuAmigo() {
    var amigo = estado.sorteio ? estado.sorteio[estado.nome] : null;
    $("meu-amigo-vazio").hidden = !!amigo;
    $("meu-amigo-cartao").hidden = !amigo;
    if (amigo) {
      var avatarSlot = $("amigo-avatar");
      var novoAvatar = criarAvatar(amigo, true);
      novoAvatar.id = "amigo-avatar";
      avatarSlot.replaceWith(novoAvatar);
      $("amigo-nome").textContent = amigo;
      $("ideias-para").textContent = amigo;
      if ($("ideias-presente").value !== estado.ideias) $("ideias-presente").value = estado.ideias || "";
    }
  }

  $("btn-salvar-ideias").addEventListener("click", function () {
    estado.ideias = $("ideias-presente").value.trim();
    salvar();
    $("ideias-salvo").hidden = false;
    setTimeout(function () { $("ideias-salvo").hidden = true; }, 2500);
  });

  /* ---------- Início ---------- */
  if (estado.nome && estado.grupo) {
    $("login-nome").value = estado.nome;
    $("login-grupo").value = estado.grupo;
    entrarNoApp();
  }
})();
