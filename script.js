// ============================================================
// DADOS (as perguntas ficam em perguntas.js)
// E = Extroversão   I = Introversão
// T = Pensamento    F = Sentimento
// S = Sensação      N = Intuição
// ============================================================

const FUNCOES = {
  T: { nome: "Pensamento", oposta: "F", feminino: false },
  F: { nome: "Sentimento", oposta: "T", feminino: false },
  S: { nome: "Sensação", oposta: "N", feminino: true },
  N: { nome: "Intuição", oposta: "S", feminino: true },
};

// A chave é a atitude (E ou I) seguida da função dominante
const DESCRICOES = {
  ET: "Organiza o mundo externo por meio de lógica, regras e critérios objetivos.",
  IT: "Busca clareza nas próprias ideias e constrói teorias com independência.",
  EF: "Sintoniza-se com as pessoas e com os valores compartilhados, favorecendo a harmonia.",
  IF: "Guia-se por valores profundos e reservados, sentidos com intensidade.",
  ES: "Vive o concreto e o presente, com senso prático e atenção ao real.",
  IS: "Registra as experiências de forma rica e pessoal, atento às impressões que deixam.",
  EN: "Fareja possibilidades no mundo e se entusiasma com o novo.",
  IN: "Volta-se a imagens e padrões internos, com visão de longo alcance.",
};

const NOTAS_DA_ESCALA = [1, 2, 3, 4, 5];

// ============================================================
// ELEMENTOS DA PÁGINA
// ============================================================

const formulario = document.getElementById("formulario");
const areaPerguntas = document.getElementById("perguntas");
const aviso = document.getElementById("aviso");
const areaResultado = document.getElementById("resultado");

// ============================================================
// PERGUNTAS
// ============================================================

function criarOpcao(indice, nota) {
  return `
    <label>
      <input type="radio" name="pergunta${indice}" value="${nota}">
      <span>${nota}</span>
    </label>`;
}

function criarPergunta(pergunta, indice) {
  const opcoes = NOTAS_DA_ESCALA.map((nota) => criarOpcao(indice, nota)).join("");

  return `
    <fieldset>
      <legend>${indice + 1}. ${pergunta.texto}</legend>
      <div class="escala">${opcoes}</div>
    </fieldset>`;
}

// ============================================================
// CÁLCULO
// ============================================================

// Soma as respostas de cada dimensão
function somarPontos(respostas) {
  const pontos = { E: 0, I: 0, T: 0, F: 0, S: 0, N: 0 };

  PERGUNTAS.forEach((pergunta, indice) => {
    pontos[pergunta.dimensao] += Number(respostas.get(`pergunta${indice}`));
  });

  return pontos;
}


function contarPerguntas(dimensao) {
  return PERGUNTAS.filter((p) => p.dimensao === dimensao).lenght;

}

function calcularExtroversao(pontos) {
  const quantidadeI = contarPerguntas("I");
  const quantidade = contarPerguntas("E") + quantidadeI;
  const total = pontos.E + (6 * quantidadeI - pontos.I);
  return Math.round(((total - quantidade) / (4 * quantidade)) * 100);
}

function ordenarFuncoes(pontos) {
  return Object.keys(FUNCOES)
    .map((letra) => {
      const quantidade = contarPerguntas(letra);
      const porcentagem =Math.round(((pontos[letra] - quantidade) / (4 * quantidade)) * 100);
      return {letra, porcentagem};
    })
    .sort((a, b) => b.porcentagem - a.porcentagem);
}

function calcularResultado(respostas) {
  const pontos = somarPontos(respostas);
  const extroversao = calcularExtroversao(pontos);
  const funcoes = ordenarFuncoes(pontos);

  const atitude = extroversao >= 50 ? "E" : "I";
  const dominante = funcoes[0].letra;
  const inferior = FUNCOES[dominante].oposta;

  // A auxiliar é a mais forte entre as que não são a dominante nem a oposta dela
  const auxiliar = funcoes.find(
    ({ letra }) => letra !== dominante && letra !== inferior
  ).letra;

  return { extroversao, funcoes, atitude, dominante, auxiliar, inferior };
}

// ============================================================
// EXIBIÇÃO DO RESULTADO
// ============================================================

function criarTitulo({ atitude, dominante }) {
  const { nome, feminino } = FUNCOES[dominante];
  const raiz = atitude === "E" ? "extrovertid" : "introvertid";
  const terminacao = feminino ? "a" : "o";

  return `${nome} ${raiz}${terminacao}`;
}

// Alertas para empates ou resultados equilibrados
function criarNotas({ funcoes, extroversao }) {
  const notas = [];
  const empatadas = funcoes
    .filter((funcao) => funcao.porcentagem === funcoes[0].porcentagem)
    .map((funcao) => FUNCOES[funcao.letra].nome);

  if (empatadas.length > 1) {
    notas.push(`Houve empate no topo (${empatadas.join(", ")}), então leia a função dominante com cautela.`);
  }

  if (extroversao >= 40 && extroversao <= 60) {
    notas.push("Sua extroversão e introversão estão quase equilibradas.");
  }

  return notas.map((nota) => `<p class="texto-suave">${nota}</p>`).join("");
}

function criarBarra(nome, porcentagem) {
  return `
    <div>${nome}: ${porcentagem}%</div>
    <div class="barra">
      <span class="barra-preenchida" style="width: ${porcentagem}%"></span>
    </div>`;
}

function mostrarResultado(resultado) {
  const { atitude, dominante, auxiliar, inferior, extroversao, funcoes } = resultado;

  const barrasDasFuncoes = funcoes
    .map((funcao) => criarBarra(FUNCOES[funcao.letra].nome, funcao.porcentagem))
    .join("");

  areaResultado.innerHTML = `
    <h2>${criarTitulo(resultado)}</h2>
    <p>${DESCRICOES[atitude + dominante]}</p>
    <p>
      Função auxiliar: <b>${FUNCOES[auxiliar].nome}</b><br>
      Função inferior (menos consciente, em teoria): <b>${FUNCOES[inferior].nome}</b>
    </p>
    ${criarNotas(resultado)}
    ${criarBarra("Extroversão", extroversao)}
    ${criarBarra("Introversão", 100 - extroversao)}
    ${barrasDasFuncoes}
    <p class="texto-suave">Este é um teste informal, para autoconhecimento e diversão. Não foi validado cientificamente.</p>
    <button type="button" id="refazer">Refazer o teste</button>`;

  document.getElementById("refazer").addEventListener("click", refazerTeste);
  areaResultado.focus();
  areaResultado.scrollIntoView();
}

// ============================================================
// AÇÕES
// ============================================================

function enviarRespostas(evento) {
  evento.preventDefault();

  const respostas = new FormData(formulario);
  const semResposta = PERGUNTAS.findIndex(
    (_, indice) => !respostas.has(`pergunta${indice}`)
  );

  if (semResposta !== -1) {
    aviso.textContent = `Falta responder a afirmação ${semResposta + 1}.`;
    formulario.querySelector(`[name="pergunta${semResposta}"]`).focus();
    return;
  }

  aviso.textContent = "";
  mostrarResultado(calcularResultado(respostas));
}

function refazerTeste() {
  formulario.reset();
  areaResultado.innerHTML = "";
  window.scrollTo(0, 0);
}

// ============================================================
// INÍCIO
// ============================================================

areaPerguntas.innerHTML = PERGUNTAS.map(criarPergunta).join("");
formulario.addEventListener("submit", enviarRespostas);
