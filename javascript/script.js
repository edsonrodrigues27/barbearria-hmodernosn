document.addEventListener("DOMContentLoaded", function () {

  /* ---------------------------
     SENHA E ABERTURA DO PAINEL
  --------------------------- */
  const SENHA_PADRAO = "Ed$7437";
  let senhaAtual = localStorage.getItem("senhaPainel") || SENHA_PADRAO;

  // ===== SEGURANÇA DO PAINEL =====
  const TEMPO_SESSAO = 10 * 60 * 1000; // 10 minutos

  function criarSessaoAdmin() {
    sessionStorage.setItem("adminAtivo", Date.now());
  }

  function sessaoValida() {
    const inicio = sessionStorage.getItem("adminAtivo");
    if (!inicio) return false;
    return Date.now() - Number(inicio) < TEMPO_SESSAO;
  }

  function protegerPainel() {
    if (!sessaoValida()) {
      sessionStorage.removeItem("adminAtivo");
      if (painelSection) painelSection.style.display = "none";
    }
  }
  function confirmarSenhaAdmin(mensagem = "Digite a senha do administrador:") {

  if (!sessaoValida()) {
    alert("Sessão expirada. Faça login novamente.");
    protegerPainel();
    return false;
  }

  const senha = prompt(mensagem);

  // cancelou ou deixou vazio
  if (senha === null || senha.trim() === "") {
    return false;
  }

  if (senha !== senhaAtual) {
    alert("Senha incorreta.");
    return false;
  }

  return true;
}



  const painelSection = document.getElementById("painelAdmin");
  const btnAdmin = document.getElementById("btnAdmin");
  const btnAlterarSenha = document.getElementById("btnAlterarSenha");

  if (painelSection) painelSection.style.display = "none";

  if (btnAdmin) {
    btnAdmin.addEventListener("click", function (e) {
      e.preventDefault();

      const senhaDigitada = prompt("Digite a senha de administrador:");

      // Cancelou ou deixou vazio
      if (senhaDigitada === null || senhaDigitada.trim() === "") {
        return;
      }

      if (senhaDigitada === senhaAtual) {
        criarSessaoAdmin();
        painelSection.style.display = "block";
        painelSection.scrollIntoView({ behavior: "smooth" });
      } else {
        alert("Senha incorreta.");
      }
    });
  }

 if (btnAlterarSenha) {
  btnAlterarSenha.addEventListener("click", function () {

    if (!confirmarSenhaAdmin("Digite a senha atual:")) return;

    const nova = prompt("Digite a nova senha:");
    if (!nova || nova.trim() === "") {
      alert("Senha inválida.");
      return;
    }

    const confirma = prompt("Confirme a nova senha:");
    if (nova !== confirma) {
      alert("Confirmação incorreta.");
      return;
    }

    senhaAtual = nova;
    localStorage.setItem("senhaPainel", nova);
    alert("Senha alterada com sucesso.");
  });
}

  /* ------------------------------------------------------------
      FORMULÁRIO / HORÁRIOS / LOCALSTORAGE / WHATSAPP
  -------------------------------------------------------------*/

  const form = document.getElementById("form-agendamento");
  const confirmacao = document.getElementById("confirmacao");
  const selectHora = document.getElementById("hora");

  const INTERVALO_MINUTOS = 60;
  const HORARIO_ABERTURA_MANHA = "08:00";
  const HORARIO_FECHAMENTO_MANHA = "12:00";
  const HORARIO_ABERTURA_TARDE = "14:00";
  const HORARIO_FECHAMENTO_TARDE = "22:00";

  const VAGAS_POR_DIA = {
    "Eduardo": 10,
    "Marcos": 10
  };

  const numeroBarbearia = "5581987589963";
  const numerosBarbeiros = {
    "Marcos": "5581987589963",
    "Eduardo": "5581985633284"
  };

  function horaParaMinutos(h) {
    const [hh, mm] = h.split(":").map(Number);
    return hh * 60 + mm;
  }

  function minutosParaHora(min) {
    const h = Math.floor(min / 60).toString().padStart(2, "0");
    const m = (min % 60).toString().padStart(2, "0");
    return `${h}:${m}`;
  }

  function gerarIntervalo(inicioStr, fimStr) {
    let inicio = horaParaMinutos(inicioStr);
    let fim = horaParaMinutos(fimStr);
    let lista = [];
    for (let t = inicio; t < fim; t += INTERVALO_MINUTOS) {
      lista.push(minutosParaHora(t));
    }
    return lista;
  }

  function gerarHorariosDia() {
    return gerarIntervalo(HORARIO_ABERTURA_MANHA, HORARIO_FECHAMENTO_MANHA)
      .concat(gerarIntervalo(HORARIO_ABERTURA_TARDE, HORARIO_FECHAMENTO_TARDE));
  }

  function getAgendamentos() {
    return JSON.parse(localStorage.getItem("agendaBarbearia") || "{}");
  }

  function salvarAgendamentoObjeto(barbeiro, dia, obj) {
    const dados = getAgendamentos();
    if (!dados[dia]) dados[dia] = {};
    if (!dados[dia][barbeiro]) dados[dia][barbeiro] = [];
    dados[dia][barbeiro].push(obj);
    localStorage.setItem("agendaBarbearia", JSON.stringify(dados));
  }

  function contarVagasOcupadas(barbeiro, dia) {
    const dados = getAgendamentos();
    return dados[dia]?.[barbeiro]?.length || 0;
  }

  function atualizarHorarios() {
    const barbeiro = document.getElementById("barbeiro").value;
    const dia = document.getElementById("data").value;

    selectHora.innerHTML = "";
    if (!barbeiro || !dia) {
      selectHora.disabled = true;
      selectHora.innerHTML = '<option value="">Selecione o barbeiro e a data</option>';
      return;
    }

    const todosHorarios = gerarHorariosDia();
    const dados = getAgendamentos();
    const ocupados = dados[dia]?.[barbeiro]?.map(a => a.hora) || [];

    const ocupadosHoje = contarVagasOcupadas(barbeiro, dia);
    if (ocupadosHoje >= (VAGAS_POR_DIA[barbeiro] || 0)) {
      selectHora.innerHTML = '<option value="">Limite diário atingido</option>';
      selectHora.disabled = true;
      return;
    }

    const disponiveis = todosHorarios.filter(h => !ocupados.includes(h));
    disponiveis.forEach(h => {
      const opt = document.createElement("option");
      opt.value = h;
      opt.textContent = h;
      selectHora.appendChild(opt);
    });

    selectHora.disabled = disponiveis.length === 0;
    if (disponiveis.length === 0) selectHora.innerHTML = '<option value="">Sem horários disponíveis</option>';
  }

  const elemBarbeiro = document.getElementById("barbeiro");
  const elemData = document.getElementById("data");

  elemBarbeiro?.addEventListener("change", atualizarHorarios);
  elemData?.addEventListener("change", atualizarHorarios);

  // submit
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      const nome = document.getElementById("nome").value.trim();
      const servico = document.getElementById("servico").value;
      const barbeiro = document.getElementById("barbeiro").value;
      const dia = document.getElementById("data").value;
      const hora = document.getElementById("hora").value;

      if (!nome || !servico || !barbeiro || !dia || !hora) {
        alert("Preencha todos os campos.");
        return;
      }

      const ocupadosHoje = contarVagasOcupadas(barbeiro, dia);
      const limite = VAGAS_POR_DIA[barbeiro] || 0;
      if (ocupadosHoje >= limite) {
        alert(`Desculpe — ${barbeiro} atingiu o limite de ${limite} atendimentos para ${dia}.`);
        return;
      }

      const agendamento = { hora, nome, servico, criadoEm: new Date().toISOString() };
      salvarAgendamentoObjeto(barbeiro, dia, agendamento);

      if (confirmacao) {
        confirmacao.style.display = "block";
        confirmacao.innerHTML =
          `Agendamento confirmado:<br>
          Cliente: <strong>${nome}</strong><br>
          Serviço: <strong>${servico}</strong><br>
          Barbeiro: <strong>${barbeiro}</strong><br>
          Data: <strong>${dia}</strong><br>
          Hora: <strong>${hora}</strong>`;
      }

      // monta a mensagem e abre uma única aba do WhatsApp
      const msg =
        `Olá! Gostaria de agendar:%0A%0A` +
        `Nome: ${nome}%0A` +
        `Serviço: ${servico}%0A` +
        `Barbeiro: ${barbeiro}%0A` +
        `Data: ${dia}%0A` +
        `Hora: ${hora}`;

      // prioriza número do barbeiro, senão usa número da barbearia
      const numeroParaWhats = numerosBarbeiros[barbeiro] || numeroBarbearia;
      window.open(`https://wa.me/${numeroParaWhats}?text=${msg}`, "_blank");

      setTimeout(() => {
        form.reset();
        selectHora.innerHTML = '<option value="">Selecione o barbeiro e a data</option>';
        selectHora.disabled = true;
        confirmacao.style.display = "none";
      }, 1200);
    });
  }

  /* ------------------------------------------------------------
      PAINEL ADMIN
  -------------------------------------------------------------*/
  const dataPainel = document.getElementById("dataPainel");
  const btnBuscar = document.getElementById("btnBuscar");
  const btnLimparDia = document.getElementById("btnLimparDia");
  const btnLimparTudo = document.getElementById("btnLimparTudo");
  const listaAgendamentos = document.getElementById("listaAgendamentos");

  if (btnBuscar) {
    btnBuscar.addEventListener("click", function () {
      const dia = dataPainel.value;
      renderizarPainel(dia);
    });
  }

  if (btnLimparDia) {
    btnLimparDia.addEventListener("click", function () {
      const dia = dataPainel.value;
      if (!dia) {
        alert("Selecione um dia.");
        return;
      }
      if (!confirm(`Apagar todos os agendamentos de ${dia}?`)) return;
      if (removerAgendamentosDoDia(dia)) {
        alert(`Agendamentos de ${dia} removidos.`);
        renderizarPainel(dia);
      } else {
        alert("Não havia agendamentos.");
      }
    });
  }
  if (btnLimparTudo) {
    btnLimparTudo.addEventListener("click", function () {

      // segurança: sessão ainda válida
      if (!sessaoValida()) {
        alert("Sessão expirada. Faça login novamente.");
        protegerPainel();
        return;
      }

      const dados = getAgendamentos();

      // não há nada para apagar
      if (!dados || Object.keys(dados).length === 0) {
        alert("Não há agendamentos para apagar.");
        return;
      }

      const confirmar = confirm(
        "ATENÇÃO!\n\n" +
        "Esta ação irá APAGAR TODOS os agendamentos.\n" +
        "Essa ação NÃO pode ser desfeita.\n\n" +
        "Deseja realmente continuar?"
      );

      if (!confirmar) return;

      // ===== AÇÃO CONFIRMADA =====
      localStorage.removeItem("agendaBarbearia");

      listaAgendamentos.innerHTML = "<p>Agenda totalmente limpa.</p>";

      alert("Todos os agendamentos foram apagados com sucesso.");
    });
  }

  function removerAgendamentosDoDia(dia) {
    const dados = getAgendamentos();

    if (!dados[dia]) {
      return false;
    }

    delete dados[dia];
    localStorage.setItem("agendaBarbearia", JSON.stringify(dados));

    return true;
  }

  listaAgendamentos.addEventListener("click", function (e) {
    if (!e.target.classList.contains("btnExcluir")) return;

  if (!confirmarSenhaAdmin()) return;

    if (!confirm("Deseja excluir este agendamento?")) return;

    const dia = e.target.dataset.dia;
    const barbeiro = e.target.dataset.barb;
    const index = Number(e.target.dataset.index);

    const dados = getAgendamentos();

    dados[dia][barbeiro].splice(index, 1);

    if (dados[dia][barbeiro].length === 0) delete dados[dia][barbeiro];
    if (Object.keys(dados[dia]).length === 0) delete dados[dia];

    localStorage.setItem("agendaBarbearia", JSON.stringify(dados));
    renderizarPainel(dia);
  });


  function renderizarPainel(dia) {
    if (!listaAgendamentos) return;
    listaAgendamentos.innerHTML = "";

    if (!dia) {
      listaAgendamentos.innerHTML = "<p>Escolha uma data e clique em Buscar.</p>";
      return;
    }

    const dados = getAgendamentos();
    const diaDados = dados[dia];

    if (!diaDados) {
      listaAgendamentos.innerHTML = `<p>Nenhum agendamento para ${dia}.</p>`;
      return;
    }

    let html = `<h3>Agendamentos para ${dia}</h3>`;

    Object.keys(diaDados).forEach(barb => {
      const lista = diaDados[barb]
        .map((item, index) => ({ ...item, index }))
        .sort((a, b) => a.hora.localeCompare(b.hora));

      html += `<h4>${barb}</h4><ul>`;

      lista.forEach(item => {
        html += `
        <li>
          ${item.hora} — ${escapeHtml(item.nome)} — ${escapeHtml(item.servico)}
          <button
            type="button"
            class="btnExcluir"
            data-dia="${dia}"
            data-barb="${barb}"
            data-index="${item.index}"
            style="margin-left:10px;color:red">
            Excluir
          </button>
        </li>`;
      });

      html += "</ul>";
    });

    listaAgendamentos.innerHTML = html;
  }



  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, s => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[s]);
  }

  renderizarPainel("");
  protegerPainel();
  setInterval(protegerPainel, 30000); // verifica a cada 30 segundos

});
/* ==================================================
   PARALLAX LEVE NO HERO
================================================== */
const hero = document.querySelector(".hero");

window.addEventListener("scroll", () => {
  if (!hero) return;

  const scrollTop = window.pageYOffset;
  const parallaxSpeed = 0.4;

  hero.style.backgroundPosition = `center ${scrollTop * parallaxSpeed}px`;
});
