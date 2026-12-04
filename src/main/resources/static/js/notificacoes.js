
const API_NOTIFICACOES = "/api/solicitacoes-adocao/recebidas";
const API_MINHAS_SOLICITACOES = "/api/solicitacoes-adocao/minhas";
const API_MARCAR_VISUALIZADAS = "/api/solicitacoes-adocao/visualizadas";

// Elementos das solicitações recebidas
const listaNotificacoes = document.getElementById("lista-notificacoes");
const quantidadeSolicitacoes = document.getElementById("quantidade-solicitacoes");
const mensagemNotificacoes = document.getElementById("mensagem-notificacoes");

// Elementos das minhas solicitações
const listaMinhasSolicitacoes = document.getElementById("lista-minhas-solicitacoes");
const quantidadeMinhasSolicitacoes = document.getElementById("quantidade-minhas-solicitacoes");
const mensagemMinhasSolicitacoes = document.getElementById("mensagem-minhas-solicitacoes");

function classeStatus(status) {
    const normalizado = String(status || "").toLowerCase();

    if (normalizado === "aceita") {
        return "status-aceita";
    }

    if (normalizado === "recusada") {
        return "status-recusada";
    }

    return "status-pendente";
}

// CARREGAR SOLICITAÇÕES RECEBIDAS
async function carregarNotificacoes() {

    try {

        const resposta = await fetch(API_NOTIFICACOES, {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store"
        });

        verificarSessao(resposta);

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar as solicitações recebidas.");
        }

        const solicitacoes = await resposta.json();

        // Marcar como visualizadas
        const respostaVisualizacao = await fetch(API_MARCAR_VISUALIZADAS, {
            method: "PUT",
            credentials: "same-origin"
        });

        if (!respostaVisualizacao.ok) {
            console.error("Não foi possível marcar as notificações como visualizadas.");
        }

        if (typeof window.atualizarIndicadorNotificacoes === "function") {
            window.atualizarIndicadorNotificacoes();
        }

        quantidadeSolicitacoes.textContent =
            `${solicitacoes.length} solicitação(ões) recebida(s)`;

        listaNotificacoes.innerHTML = "";
        mensagemNotificacoes.textContent = "";
        mensagemNotificacoes.classList.remove("erro");

        if (solicitacoes.length === 0) {

            listaNotificacoes.innerHTML = `
                <div class="notificacoes-vazias">
                    <span>🐾</span>
                    <h3>Nenhuma solicitação por enquanto</h3>
                    <p>
                        Você ainda não recebeu solicitações de adoção.
                        Quando alguém demonstrar interesse em um dos seus
                        animais, a solicitação aparecerá aqui!
                    </p>
                </div>
            `;

            return;
        }

        solicitacoes.sort((a, b) =>
            new Date(b.dataSolicitacao) - new Date(a.dataSolicitacao)
        );

        solicitacoes.forEach(solicitacao => {

            const animal = solicitacao.animal || {};
            const interessado = solicitacao.usuario || {};

            const nomeAnimal =
                animal.nome || animal.raca || animal.especie || "Animal";

            const nomeInteressado = interessado.nome || "Usuário";

            const fotoAnimal =
                animal.foto || "/images/animal-placeholder.png";

            const data = solicitacao.dataSolicitacao
                ? new Date(solicitacao.dataSolicitacao).toLocaleString("pt-BR")
                : "Data não informada";

            const observacao =
                solicitacao.observacao || "Nenhuma observação enviada.";

            const cartao = document.createElement("article");
            cartao.classList.add("item-notificacao");

            cartao.innerHTML = `
                <img
                    src="${escaparHTML(fotoAnimal)}"
                    alt="${escaparHTML(nomeAnimal)}"
                    class="foto-notificacao"
                >

                <div class="notificacao-conteudo">

                    <div class="notificacao-topo">
                        <h3>${escaparHTML(nomeAnimal)}</h3>

                        <span class="notificacao-status ${classeStatus(solicitacao.status)}">
                            ${escaparHTML(solicitacao.status || "Pendente")}
                        </span>
                    </div>

                    <p>
                        <strong>Interessado:</strong>
                        ${escaparHTML(nomeInteressado)}
                    </p>

                    <p>
                        <strong>Mensagem:</strong>
                        ${escaparHTML(observacao)}
                    </p>

                    <p class="notificacao-data">
                        <strong>Data da solicitação:</strong>
                        ${escaparHTML(data)}
                    </p>

                    <button
                        type="button"
                        class="botao-notificacao"
                        data-id="${Number(solicitacao.idSolicitacaoAdocao)}"
                    >
                        Visualizar solicitação
                    </button>

                </div>
            `;

            configurarImagem(cartao);

            cartao.querySelector(".botao-notificacao")
                .addEventListener("click", () => {
                    visualizarSolicitacao(solicitacao.idSolicitacaoAdocao);
                });

            listaNotificacoes.appendChild(cartao);
        });

    } catch (erro) {

        if (erro.message === "SESSAO_EXPIRADA") return;

        console.error("Erro ao carregar notificações:", erro);

        quantidadeSolicitacoes.textContent = "Não foi possível carregar";

        mensagemNotificacoes.textContent =
            "Ocorreu um erro ao carregar suas solicitações recebidas. Tente novamente.";

        mensagemNotificacoes.classList.add("erro");
    }
}


// CARREGAR SOLICITAÇÕES FEITAS PELO USUÁRIO
async function carregarMinhasSolicitacoes() {

    try {

        const resposta = await fetch(API_MINHAS_SOLICITACOES, {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store"
        });

        verificarSessao(resposta);

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar suas solicitações.");
        }

        const solicitacoes = await resposta.json();

        quantidadeMinhasSolicitacoes.textContent =
            `${solicitacoes.length} solicitação(ões) realizada(s)`;

        listaMinhasSolicitacoes.innerHTML = "";
        mensagemMinhasSolicitacoes.textContent = "";
        mensagemMinhasSolicitacoes.classList.remove("erro");

        if (solicitacoes.length === 0) {

            listaMinhasSolicitacoes.innerHTML = `
                <div class="notificacoes-vazias">
                    <span>💚</span>
                    <h3>Você ainda não solicitou nenhuma adoção</h3>
                    <p>
                        Quando encontrar um animal que deseja adotar,
                        envie uma solicitação. Você poderá acompanhar
                        a resposta do responsável por aqui!
                    </p>

                    <a href="/animais" class="botao-principal">
                        Encontrar um novo amigo
                    </a>
                </div>
            `;

            return;
        }

        solicitacoes.sort((a, b) =>
            new Date(b.dataSolicitacao) - new Date(a.dataSolicitacao)
        );

        solicitacoes.forEach(solicitacao => {

            const animal = solicitacao.animal || {};

            const nomeAnimal =
                animal.nome || animal.raca || animal.especie || "Animal";

            const fotoAnimal =
                animal.foto || "/images/animal-placeholder.png";

            const data = solicitacao.dataSolicitacao
                ? new Date(solicitacao.dataSolicitacao).toLocaleString("pt-BR")
                : "Data não informada";

            const observacao =
                solicitacao.observacao || "Nenhuma observação enviada.";

            const status = solicitacao.status || "Pendente";

            const cartao = document.createElement("article");
            cartao.classList.add("item-notificacao");

            cartao.innerHTML = `
                <img
                    src="${escaparHTML(fotoAnimal)}"
                    alt="${escaparHTML(nomeAnimal)}"
                    class="foto-notificacao"
                >

                <div class="notificacao-conteudo">

                    <div class="notificacao-topo">
                        <h3>${escaparHTML(nomeAnimal)}</h3>

                       <span class="notificacao-status ${classeStatus(solicitacao.status)}">
                            ${escaparHTML(status)}
                        </span>
                    </div>

                    <p>
                        <strong>Espécie:</strong>
                        ${escaparHTML(animal.especie || "Não informada")}
                    </p>

                    <p>
                        <strong>Data da solicitação:</strong>
                        ${escaparHTML(data)}
                    </p>

                    <p>
                        <strong>Sua mensagem:</strong>
                        ${escaparHTML(observacao)}
                    </p>

                    <button
                        type="button"
                        class="botao-notificacao"
                        data-id="${Number(solicitacao.idSolicitacaoAdocao)}"
                    >
                        Acompanhar solicitação
                    </button>

                </div>
            `;

            configurarImagem(cartao);

            cartao.querySelector(".botao-notificacao")
                .addEventListener("click", () => {
                    visualizarSolicitacao(solicitacao.idSolicitacaoAdocao);
                });

            listaMinhasSolicitacoes.appendChild(cartao);
        });

    } catch (erro) {

        if (erro.message === "SESSAO_EXPIRADA") return;

        console.error("Erro ao carregar minhas solicitações:", erro);

        quantidadeMinhasSolicitacoes.textContent =
            "Não foi possível carregar";

        mensagemMinhasSolicitacoes.textContent =
            "Ocorreu um erro ao carregar suas solicitações. Tente novamente.";

        mensagemMinhasSolicitacoes.classList.add("erro");
    }
}


// VERIFICAR SESSÃO
function verificarSessao(resposta) {

    if (resposta.status === 401 || resposta.status === 403) {

        window.location.href = "/entrar?redirect=/notificacoes";

        throw new Error("SESSAO_EXPIRADA");
    }
}


// CONFIGURAR IMAGEM DO ANIMAL
function configurarImagem(cartao) {

    const imagem = cartao.querySelector(".foto-notificacao");

    imagem.addEventListener("error", () => {
        imagem.src = "/images/animal-placeholder.png";
    }, { once: true });
}


// ABRIR DETALHES DA SOLICITAÇÃO
function visualizarSolicitacao(id) {
    window.location.href = `/solicitacao-adocao?id=${id}`;
}


// ESCAPAR HTML
function escaparHTML(valor) {

    return String(valor).replace(/[&<>"']/g, caractere => {

        const entidades = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entidades[caractere];
    });
}


// INICIAR AS DUAS LISTAGENS
carregarNotificacoes();
carregarMinhasSolicitacoes();
