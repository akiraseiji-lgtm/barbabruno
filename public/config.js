/* ============================================================
   CONFIGURAÇÃO DA BARBEARIA  —  edite só este arquivo
   ------------------------------------------------------------
   • Itens marcados com  ⚠ PLACEHOLDER  são exemplos: troque
     pelos dados reais antes de divulgar o site.
   • Dias da semana: 0 = domingo, 1 = segunda ... 6 = sábado.
     null = fechado.  ["09:00", "19:00"] = abre 09h, fecha 19h.
   • Depois de editar, publique de novo no Netlify.
   ============================================================ */
var BARBEARIA_CONFIG = {
  nome: "Barbearia Bruno",

  // WhatsApp com DDI + DDD + número, só dígitos. Ex.: (11) 96350-9004 -> 5511963509004
  whatsapp: "5511963509004",

  // Aparece no site, na parte de contato
  endereco: "Rua Vicente Listo, 16 — Jardim Princesa",
  instagram: "vilelabruno1989", // sem @. Vazio = não mostra.

  // "online"   = agenda com horários reais (precisa do Netlify Functions)
  // "whatsapp" = só envia o pedido pelo WhatsApp (sem servidor)
  modo: "online",

  fusoHorario: "America/Sao_Paulo",
  intervaloMinutos: 30,        // tamanho de cada horário
  antecedenciaMinutos: 60,     // não aceita agendar em cima da hora
  diasAFrente: 30,             // até quantos dias à frente pode agendar
  agendamentosPorTelefonePorDia: 1,

  horarios: {
    0: null,                   // domingo — fechado
    1: null,                   // segunda — fechado
    2: ["09:00", "19:00"],     // terça
    3: ["09:00", "19:00"],     // quarta
    4: ["09:00", "19:00"],     // quinta
    5: ["09:00", "21:00"],     // sexta
    6: ["08:00", "19:00"]      // sábado
  },

  // Pausas fixas (ex.: almoço). Ex.: [["12:00", "13:00"]]. Vazio = sem pausa.
  pausas: [],

  // Datas fechadas (feriados, folgas). Formato AAAA-MM-DD.
  feriados: ["2026-12-25", "2027-01-01"],

  // Serviços. duracao em minutos (múltiplo do intervalo). ⚠ PREÇOS PLACEHOLDER
  servicos: [
    { id: "corte", nome: { pt: "Corte", en: "Haircut" },
      descricao: { pt: "Corte masculino com acabamento na navalha", en: "Men's cut with straight-razor finish" },
      duracao: 30, preco: 40 },
    { id: "barba", nome: { pt: "Barba", en: "Beard" },
      descricao: { pt: "Barba", en: "Beard" },
      duracao: 30, preco: 30 },
    { id: "combo", nome: { pt: "Corte + Barba", en: "Haircut + Beard" },
      descricao: { pt: "O pacote completo", en: "The full package, discounted" },
      duracao: 60, preco: 65 }
  ],
  precosSaoExemplo: false // true = mostra o aviso "preços de exemplo". Mude para false com os preços reais.
};

if (typeof module !== "undefined" && module.exports) module.exports = BARBEARIA_CONFIG;
