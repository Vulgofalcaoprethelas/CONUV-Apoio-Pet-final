
const API_SOLICITACOES = "/api/solicitacoes-adocao";

// Elementos da página
const carregamento = document.getElementById("carregamento-solicitacao");
const conteudo = document.getElementById("conteudo-solicitacao");
const erro = document.getElementById("erro-solicitacao");

const statusSolicitacao = document.getElementById("status-solicitacao");
const dataSolicitacao = document.getElementById("data-solicitacao");

const fotoAnimal = document.getElementById("foto-animal-solicitacao");
const nomeAnimal = document.getElementById("nome-animal-solicitacao");
const especieAnimal = document.getElementById("especie-animal-solicitacao");
const racaAnimal = document.getElementById("raca-animal-solicitacao");
const idadeAnimal = document.getElementById("idade-animal-solicitacao");
const porteAnimal = document.getElementById("porte-animal-solicitacao");

const nomeInteressado = document.getElementById("nome-interessado");
const emailInteressado = document.getElementById("email-interessado");
const telefoneInteressado = document.getElementById("telefone-interessado");

const mensagemInteressado = document.getElementById("mensagem-interessado");

const acoesSolicitacao = document.getElementById("acoes-solicitacao");
const botaoAceitar = document.getElementById("botao-aceitar-solicitacao");
const botaoRecusar = document.getElementById("botao-recusar-solicitacao");
const mensagemAcao = document.getElementById("mensagem-acao-solicitacao");

let solicitacaoAtual = null;


// Identificar o ID presente na URL
const parametros = new URLSearchParams(window.location.search);
const solicitacaoId = parametros.get("id");


// Carregar detalhes
async function carregarSolicitacao() {

    if (!solicitacaoId || !/^\d+$/.test(solicitacaoId)) {
        mostrarErro("Solicitação inválida.");
        return;
    }

    try {

        const resposta = await fetch(
            `${API_SOLICITACOES}/${solicitacaoId}`,
            {
                method: "GET",
                credentials: "same-origin",
                cache: "no-store"
            }
        );

        if (resposta.status === 401 || resposta.status === 403) {
            window.location.href =
                `/entrar?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`;
            return;
        }

        if (!resposta.ok) {
            throw new Error("Não foi possível encontrar esta solicitação.");
        }

        solicitacaoAtual = await resposta.json();

        preencherDados(solicitacaoAtual);

        carregamento.hidden = true;
        conteudo.hidden = false;

    } catch (erroCarregamento) {

        console.error("Erro ao carregar solicitação:", erroCarregamento);

        mostrarErro(
            erroCarregamento.message ||
            "Ocorreu um erro ao carregar a solicitação."
        );

    }

}


// Preencher os dados na página
function preencherDados(solicitacao) {

    const animal = solicitacao.animal || {};
    const interessado = solicitacao.usuario || {};

    statusSolicitacao.textContent =
        solicitacao.status || "Pendente";

    statusSolicitacao.className =
        "solicitacao-status status-" +
        (solicitacao.status || "Pendente").toLowerCase();

    dataSolicitacao.textContent =
        solicitacao.dataSolicitacao
            ? new Date(solicitacao.dataSolicitacao).toLocaleString("pt-BR")
            : "Data não informada";

    // Dados do animal
    nomeAnimal.textContent =
        animal.nome || animal.raca || animal.especie || "Animal";

    especieAnimal.textContent =
        animal.especie || "Não informada";

    racaAnimal.textContent =
        animal.raca || "Não informada";

    idadeAnimal.textContent =
        animal.idade || "Não informada";

    porteAnimal.textContent =
        animal.porte || "Não informado";

    fotoAnimal.src =
        animal.foto || "/images/animal-placeholder.png";

    fotoAnimal.alt = nomeAnimal.textContent;

    fotoAnimal.onerror = () => {
        fotoAnimal.src = "/images/animal-placeholder.png";
    };

    // Dados da pessoa interessada
    nomeInteressado.textContent =
        interessado.nome || "Não informado";

    emailInteressado.textContent =
        interessado.email || "Não informado";

    telefoneInteressado.textContent =
        interessado.telefone || "Não informado";

    // Mensagem enviada
    mensagemInteressado.textContent =
        solicitacao.observacao || "Nenhuma observação enviada.";

    // Exibir ações somente quando a solicitação estiver pendente
    const estaPendente = solicitacao.status === "Pendente";

    acoesSolicitacao.hidden = !estaPendente;

}


// Aceitar solicitação
botaoAceitar.addEventListener("click", () => {
    responderSolicitacao("Aceita");
});


// Recusar solicitação
botaoRecusar.addEventListener("click", () => {
    responderSolicitacao("Recusada");
});


// Enviar resposta para o backend
async function responderSolicitacao(novoStatus) {

    const confirmacao = novoStatus === "Aceita"
        ? "Deseja realmente aceitar esta solicitação de adoção?"
        : "Deseja realmente recusar esta solicitação? O animal voltará ao catálogo.";

    if (!window.confirm(confirmacao)) {
        return;
    }

    try {

        botaoAceitar.disabled = true;
        botaoRecusar.disabled = true;

        mensagemAcao.hidden = false;
        mensagemAcao.textContent = "Salvando sua resposta...";
        mensagemAcao.className = "";

        const resposta = await fetch(
            `${API_SOLICITACOES}/${solicitacaoId}/responder`,
            {
                method: "PUT",
                credentials: "same-origin",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    status: novoStatus
                })
            }
        );

        if (resposta.status === 401 || resposta.status === 403) {
            window.location.href =
                `/entrar?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`;
            return;
        }

        if (!resposta.ok) {

            const mensagem = await resposta.text();

            throw new Error(
                mensagem || "Não foi possível responder à solicitação."
            );

        }

        const solicitacaoAtualizada = await resposta.json();

        solicitacaoAtual = solicitacaoAtualizada;

        preencherDados(solicitacaoAtualizada);

        mensagemAcao.textContent =
            novoStatus === "Aceita"
                ? "Solicitação aceita com sucesso!"
                : "Solicitação recusada. O animal voltou ao catálogo!";

        mensagemAcao.className = "sucesso";

    } catch (erroResposta) {

        console.error("Erro ao responder solicitação:", erroResposta);

        mensagemAcao.textContent =
            erroResposta.message || "Ocorreu um erro. Tente novamente.";

        mensagemAcao.className = "erro";

        botaoAceitar.disabled = false;
        botaoRecusar.disabled = false;

    }

}


// Mostrar erro na página
function mostrarErro(mensagem) {

    carregamento.hidden = true;
    conteudo.hidden = true;
    erro.hidden = false;

    erro.textContent = mensagem;

}


// Iniciar
carregarSolicitacao();
