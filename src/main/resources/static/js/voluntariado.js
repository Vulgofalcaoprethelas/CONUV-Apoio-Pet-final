
const API_EVENTOS = "/data/eventos-voluntariado.json";
const API_VOLUNTARIADOS = "/api/voluntariados";

// ELEMENTOS DA PÁGINA
const listaEventos = document.getElementById("lista-eventos");
const filtrosEventos = document.getElementById("filtros-eventos");
const quantidadeEventos = document.getElementById("quantidade-eventos");
const mensagemEventos = document.getElementById("mensagem-eventos");

const listaProximosEventos = document.getElementById("lista-proximos-eventos");
const listaHistoricoInscricoes = document.getElementById("lista-historico-inscricoes");

const contadorProximos = document.getElementById("contador-proximos");
const contadorHistorico = document.getElementById("contador-historico");
const mensagemInscricoes = document.getElementById("mensagem-inscricoes");
const secaoMinhasInscricoes = document.getElementById("secao-minhas-inscricoes");

// ELEMENTOS DO MODAL
const modalEvento = document.getElementById("modal-evento");
const fecharModalEvento = document.getElementById("fechar-modal-evento");

const modalImagem = document.getElementById("modal-evento-imagem");
const modalCategoria = document.getElementById("modal-evento-categoria");
const modalTitulo = document.getElementById("modal-evento-titulo");
const modalDescricao = document.getElementById("modal-evento-descricao");
const modalData = document.getElementById("modal-evento-data");
const modalHorario = document.getElementById("modal-evento-horario");
const modalLocal = document.getElementById("modal-evento-local");
const modalDetalhes = document.getElementById("modal-evento-detalhes");

const botaoInscrever = document.getElementById("botao-inscrever-evento");
const mensagemModal = document.getElementById("mensagem-modal-evento");

// DADOS
let eventos = [];
let eventosDisponiveis = [];
let inscricoes = [];

let categoriaSelecionada = "Todos";
let eventoSelecionado = null;
let usuarioAutenticado = false;


// FORMATAÇÃO DE DATA
function formatarData(data) {

    const dataLocal = new Date(`${data}T12:00:00`);

    return dataLocal.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });

}


function formatarDataCurta(data) {

    const dataLocal = new Date(`${data}T12:00:00`);

    return dataLocal.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "short"
    });

}


function obterDataHoje() {

    const hoje = new Date();

    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;

}


// VERIFICAR EVENTOS FUTUROS
function eventoAindaVaiAcontecer(evento) {

    return evento.data >= obterDataHoje();

}


// VERIFICAR SE O EVENTO AINDA PERMITE INSCRIÇÃO
function eventoPermiteInscricao(evento) {

    return evento.data > obterDataHoje();

}


// LOCALIZAR EVENTO PELO ID
function encontrarEvento(idEvento) {

    return eventos.find(evento =>
        Number(evento.id) === Number(idEvento)
    );

}


// LOCALIZAR INSCRIÇÃO ATIVA DE UM EVENTO
function encontrarInscricaoAtiva(idEvento) {

    return inscricoes.find(inscricao =>
        Number(inscricao.idEvento) === Number(idEvento) &&
        inscricao.ativo === true
    );

}


// OBTER MENSAGEM DE ERRO DA API
async function obterMensagemErro(resposta) {

    try {

        const texto = await resposta.text();

        if (!texto) {
            return "Não foi possível realizar a operação.";
        }

        try {

            const dados = JSON.parse(texto);

            return dados.detail ||
                dados.message ||
                dados.mensagem ||
                dados.error ||
                texto;

        } catch {

            return texto;

        }

    } catch {

        return "Não foi possível realizar a operação.";

    }

}


// CARREGAR EVENTOS E INSCRIÇÕES
async function carregarEventos() {

    try {

        mensagemEventos.textContent = "Carregando eventos...";

        const resposta = await fetch(API_EVENTOS);

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os eventos.");
        }

        const dados = await resposta.json();

        // Mantém todos os eventos para consultar o histórico
        eventos = dados;

        // Separa apenas os eventos futuros para exibição
        eventosDisponiveis = eventos
            .filter(eventoAindaVaiAcontecer)
            .sort((a, b) => a.data.localeCompare(b.data));

        criarFiltros();
        renderizarEventos();

        await carregarMinhasInscricoes();

    } catch (erro) {

        console.error("Erro ao carregar eventos:", erro);

        mensagemEventos.textContent =
            "Não foi possível carregar os eventos. Tente novamente mais tarde.";

    }

}

// CARREGAR INSCRIÇÕES DO USUÁRIO
async function carregarMinhasInscricoes() {

    try {

        const resposta = await fetch(API_VOLUNTARIADOS, {
            method:"GET",
            credentials: "same-origin",
            cache: "no-store"
        });

        // Usuário não está logado
        if (resposta.status === 401 || resposta.status === 403) {

            usuarioAutenticado = false;
            inscricoes = [];

            secaoMinhasInscricoes.hidden = true;

            mensagemInscricoes.textContent = "";

            return;
        }

        if (!resposta.ok) {
            throw new Error(await obterMensagemErro(resposta));
        }

        // Login confirmado
        inscricoes = await resposta.json();

        usuarioAutenticado = true;

        secaoMinhasInscricoes.hidden = false;

        renderizarEventos();
        renderizarMinhasInscricoes();

        if (eventoSelecionado) {
            atualizarBotaoInscricao();
        }

    } catch (erro) {

        console.error("Erro ao carregar inscrições:", erro);

        usuarioAutenticado = false;
        secaoMinhasInscricoes.hidden = true;

    }

}

// CRIAR FILTROS
function criarFiltros() {

    filtrosEventos.innerHTML = "";

    const categorias = [
        "Todos",
        ...new Set(eventosDisponiveis.map(evento => evento.categoria))
    ];

    categorias.forEach(categoria => {

        const botao = document.createElement("button");

        botao.type = "button";
        botao.classList.add("voluntariado-filtro");

        botao.dataset.categoria = categoria;

        if (categoria === categoriaSelecionada) {
            botao.classList.add("ativo");
        }

        botao.textContent = categoria;

        botao.addEventListener("click", () => {

            categoriaSelecionada = categoria;

            criarFiltros();
            renderizarEventos();

        });

        filtrosEventos.appendChild(botao);

    });

}


// RENDERIZAR EVENTOS DISPONÍVEIS
function renderizarEventos() {

    listaEventos.innerHTML = "";

    const eventosFiltrados = categoriaSelecionada === "Todos"
        ? eventosDisponiveis
        : eventosDisponiveis.filter(evento =>
            evento.categoria === categoriaSelecionada
        );

    quantidadeEventos.textContent =
        `${eventosFiltrados.length} ${eventosFiltrados.length === 1 ? "evento" : "eventos"}`;

    if (eventosFiltrados.length === 0) {

        mensagemEventos.textContent =
            "Não encontramos eventos nesta categoria.";

        return;

    }

    mensagemEventos.textContent = "";

    eventosFiltrados.forEach(evento => {

        const card = document.createElement("article");
        card.classList.add("card-evento");

        const imagem = document.createElement("img");
        imagem.classList.add("card-evento-imagem");

        imagem.src = evento.imagem;
        imagem.alt = evento.titulo;
        imagem.loading = "lazy";

        imagem.addEventListener("error", () => {
            imagem.style.display = "none";
        });

        const conteudo = document.createElement("div");
        conteudo.classList.add("card-evento-conteudo");

        const categoria = document.createElement("span");
        categoria.classList.add("card-evento-categoria");
        categoria.textContent = evento.categoria;

        const data = document.createElement("span");
        data.classList.add("card-evento-data");
        data.textContent = formatarDataCurta(evento.data);

        const titulo = document.createElement("h3");
        titulo.textContent = evento.titulo;

        const chamada = document.createElement("p");
        chamada.textContent = evento.chamada;

        const informacoes = document.createElement("div");
        informacoes.classList.add("card-evento-informacoes");

        const horario = document.createElement("span");
        horario.textContent = `Horário: ${evento.horario}`;

        const local = document.createElement("span");
        local.textContent = `Local: ${evento.local}`;

        const botao = document.createElement("button");

        botao.type = "button";
        botao.classList.add("botao-ver-evento");
        botao.textContent = "Conhecer evento";

        botao.addEventListener("click", () => {
            abrirModalEvento(evento);
        });

        const inscricao = encontrarInscricaoAtiva(evento.id);

        if (inscricao) {

            const etiqueta = document.createElement("span");

            etiqueta.classList.add("evento-inscrito");
            etiqueta.textContent = "Você está inscrito";

            conteudo.appendChild(etiqueta);

        }

        informacoes.append(horario, local);

        conteudo.append(
            categoria,
            data,
            titulo,
            chamada,
            informacoes,
            botao
        );

        card.append(imagem, conteudo);

        listaEventos.appendChild(card);

    });

}


// ATUALIZAR BOTÃO DO MODAL
function atualizarBotaoInscricao() {

    if (!eventoSelecionado) {
        return;
    }

    const inscricao = encontrarInscricaoAtiva(eventoSelecionado.id);

    botaoInscrever.disabled = false;

    if (inscricao) {

        botaoInscrever.textContent = "Você já está inscrito";
        botaoInscrever.disabled = true;

        mensagemModal.textContent =
            "Sua inscrição para este evento já foi realizada.";

        return;
    }

    if (!eventoPermiteInscricao(eventoSelecionado)) {

        botaoInscrever.textContent = "Inscrições encerradas";
        botaoInscrever.disabled = true;

        mensagemModal.textContent =
            "Não é mais possível se inscrever neste evento.";

        return;
    }

    botaoInscrever.textContent = "Quero participar";
    mensagemModal.textContent = "";

}


// ABRIR MODAL
function abrirModalEvento(evento) {

    eventoSelecionado = evento;

    modalImagem.src = evento.imagem;
    modalImagem.alt = evento.titulo;

    modalCategoria.textContent = evento.categoria;
    modalTitulo.textContent = evento.titulo;
    modalDescricao.textContent = evento.descricao;

    modalData.textContent = formatarData(evento.data);
    modalHorario.textContent = evento.horario;
    modalLocal.textContent = evento.local;

    modalDetalhes.innerHTML = "";

    evento.detalhes.forEach(detalhe => {

        const item = document.createElement("li");
        item.textContent = detalhe;

        modalDetalhes.appendChild(item);

    });

    atualizarBotaoInscricao();

    modalEvento.classList.add("aberto");
    modalEvento.setAttribute("aria-hidden", "false");

    document.body.classList.add("modal-aberto");

}


// FECHAR MODAL
function fecharModal() {

    modalEvento.classList.remove("aberto");
    modalEvento.setAttribute("aria-hidden", "true");

    document.body.classList.remove("modal-aberto");

    eventoSelecionado = null;

}


fecharModalEvento.addEventListener("click", fecharModal);


modalEvento.addEventListener("click", (evento) => {

    if (evento.target === modalEvento) {
        fecharModal();
    }

});


document.addEventListener("keydown", (evento) => {

    if (
        evento.key === "Escape" &&
        modalEvento.classList.contains("aberto")
    ) {
        fecharModal();
    }

});


// REALIZAR INSCRIÇÃO
async function inscreverNoEvento() {

    if (!eventoSelecionado) {
        return;
    }

    if (!eventoPermiteInscricao(eventoSelecionado)) {

        mensagemModal.textContent =
            "As inscrições para este evento já foram encerradas.";

        return;
    }

    if (encontrarInscricaoAtiva(eventoSelecionado.id)) {

        mensagemModal.textContent =
            "Você já está inscrito neste evento.";

        return;
    }

    botaoInscrever.disabled = true;
    botaoInscrever.textContent = "Realizando inscrição...";

    mensagemModal.textContent = "";

    try {

        const resposta = await fetch(API_VOLUNTARIADOS, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                idEvento: eventoSelecionado.id,
                areaAtuacao: eventoSelecionado.categoria,
                dataEvento: eventoSelecionado.data
            })

        });

        if (resposta.status === 401 || resposta.status === 403) {

            throw new Error(
                "Você precisa entrar na sua conta para participar de um evento."
            );

        }

        if (resposta.status === 409) {

            throw new Error(
                "Você já possui uma inscrição ativa neste evento."
            );

        }

        if (!resposta.ok) {
            throw new Error(await obterMensagemErro(resposta));
        }

        mensagemModal.textContent =
            "Sua inscrição foi realizada com sucesso! 💚";

        await carregarMinhasInscricoes();

        atualizarBotaoInscricao();

    } catch (erro) {

        console.error("Erro ao realizar inscrição:", erro);

        mensagemModal.textContent = erro.message;

        atualizarBotaoInscricao();

    }

}


botaoInscrever.addEventListener("click", inscreverNoEvento);


// RENDERIZAR MINHAS INSCRIÇÕES E HISTÓRICO
function renderizarMinhasInscricoes() {

    listaProximosEventos.innerHTML = "";
    listaHistoricoInscricoes.innerHTML = "";

    contadorProximos.textContent = "0 eventos";
    contadorHistorico.textContent = "0 registros";

    if (!usuarioAutenticado) {

        mensagemInscricoes.textContent =
            "Entre na sua conta para acompanhar suas inscrições nos eventos.";

        return;
    }

    const inscricoesProximas = inscricoes.filter(inscricao =>
        inscricao.ativo === true &&
        inscricao.dataEvento >= obterDataHoje() &&
        inscricao.status !== "Concluido"
    );

    const inscricoesHistorico = inscricoes.filter(inscricao =>
        inscricao.ativo !== true ||
        inscricao.dataEvento < obterDataHoje() ||
        inscricao.status === "Concluido"
    );

    contadorProximos.textContent =
        `${inscricoesProximas.length} ${inscricoesProximas.length === 1 ? "evento" : "eventos"}`;

    contadorHistorico.textContent =
        `${inscricoesHistorico.length} ${inscricoesHistorico.length === 1 ? "registro" : "registros"}`;

    mensagemInscricoes.textContent = "";

    // PRÓXIMOS EVENTOS
    if (inscricoesProximas.length === 0) {

        const vazio = document.createElement("p");

        vazio.classList.add("voluntariado-inscricoes-vazio");

        vazio.textContent =
            "Você ainda não possui inscrições em próximos eventos. Que tal escolher uma atividade e participar?";

        listaProximosEventos.appendChild(vazio);

    } else {

        inscricoesProximas
            .sort((a, b) => a.dataEvento.localeCompare(b.dataEvento))
            .forEach(inscricao => {

                const evento = encontrarEvento(inscricao.idEvento);

                criarCardInscricao(
                    inscricao,
                    evento,
                    false,
                    listaProximosEventos
                );

            });

    }

    // HISTÓRICO
    if (inscricoesHistorico.length === 0) {

        const vazio = document.createElement("p");

        vazio.classList.add("voluntariado-inscricoes-vazio");

        vazio.textContent =
            "Seus eventos concluídos e cancelamentos aparecerão aqui.";

        listaHistoricoInscricoes.appendChild(vazio);

    } else {

        inscricoesHistorico
            .sort((a, b) => b.dataEvento.localeCompare(a.dataEvento))
            .forEach(inscricao => {

                const evento = encontrarEvento(inscricao.idEvento);

                criarCardInscricao(
                    inscricao,
                    evento,
                    true,
                    listaHistoricoInscricoes
                );

            });

    }

}


// CRIAR CARD DE INSCRIÇÃO
function criarCardInscricao(inscricao, evento, historico, listaDestino) {

    const card = document.createElement("article");
    card.classList.add("card-minha-inscricao");

    // IMAGEM
    const imagemContainer = document.createElement("div");
    imagemContainer.classList.add("card-minha-inscricao-imagem");

    if (evento && evento.imagem) {

        const imagem = document.createElement("img");

        imagem.src = evento.imagem;
        imagem.alt = evento.titulo;
        imagem.loading = "lazy";

        imagem.addEventListener("error", () => {
            imagemContainer.style.display = "none";
        });

        imagemContainer.appendChild(imagem);

    } else {

        imagemContainer.classList.add("sem-imagem");

        const icone = document.createElement("span");
        icone.textContent = "🐾";

        imagemContainer.appendChild(icone);

    }

    // CONTEÚDO
    const conteudo = document.createElement("div");
    conteudo.classList.add("card-minha-inscricao-conteudo");

    const categoria = document.createElement("span");
    categoria.classList.add("card-minha-inscricao-categoria");

    categoria.textContent = evento
        ? evento.categoria
        : inscricao.areaAtuacao;

    const titulo = document.createElement("h4");

    titulo.textContent = evento
        ? evento.titulo
        : `Evento ${inscricao.idEvento}`;

    const data = document.createElement("p");
    data.textContent = ` ${formatarData(inscricao.dataEvento)}`;

    const informacoes = document.createElement("div");
    informacoes.classList.add("card-minha-inscricao-informacoes");

    if (evento) {

        const horario = document.createElement("p");
        horario.textContent = ` ${evento.horario}`;

        const local = document.createElement("p");
        local.textContent = ` ${evento.local}`;

        informacoes.append(horario, local);

    }

    // STATUS
    const status = document.createElement("span");
    status.classList.add("card-minha-inscricao-status");

    if (inscricao.ativo === false) {

        status.textContent = "Inscrição cancelada";
        status.classList.add("status-inscricao-cancelada");

    } else if (inscricao.status === "Concluido") {

        status.textContent = "Evento concluído";
        status.classList.add("status-inscricao-concluida");

    } else {

        status.textContent = "Inscrição confirmada";
        status.classList.add("status-inscricao-pendente");

    }

    conteudo.append(
        categoria,
        titulo,
        data,
        informacoes,
        status
    );

    // BOTÃO DE CANCELAMENTO
    if (!historico && inscricao.ativo === true) {

        const botaoCancelar = document.createElement("button");

        botaoCancelar.type = "button";
        botaoCancelar.classList.add("botao-cancelar-inscricao");

        botaoCancelar.textContent = "Cancelar inscrição";

        botaoCancelar.addEventListener("click", () => {
            cancelarInscricao(inscricao);
        });

        conteudo.appendChild(botaoCancelar);

    }

    card.append(imagemContainer, conteudo);

    listaDestino.appendChild(card);

}


// CANCELAR INSCRIÇÃO
async function cancelarInscricao(inscricao) {

    const confirmacao = confirm(
        "Tem certeza de que deseja cancelar sua inscrição neste evento?"
    );

    if (!confirmacao) {
        return;
    }

    try {

        const resposta = await fetch(
            `${API_VOLUNTARIADOS}/${inscricao.idVoluntariado}`,
            {
                method: "DELETE"
            }
        );

        if (resposta.status === 401 || resposta.status === 403) {

            throw new Error(
                "Sua sessão expirou. Entre novamente na sua conta."
            );

        }

        if (!resposta.ok) {
            throw new Error(await obterMensagemErro(resposta));
        }

        await carregarMinhasInscricoes();

        mensagemInscricoes.textContent =
            "Sua inscrição foi cancelada. Ela continua disponível no histórico.";

    } catch (erro) {

        console.error("Erro ao cancelar inscrição:", erro);

        alert(erro.message);

    }

}


// INICIAR PÁGINA
carregarEventos();
