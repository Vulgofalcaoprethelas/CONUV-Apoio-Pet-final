
const API_CONTEUDOS = "/data/conteudos-educativos.json";

// Elementos da página
const listaConteudos = document.getElementById("lista-conteudos");
const filtrosCategorias = document.getElementById("filtros-categorias");
const quantidadeConteudos = document.getElementById("quantidade-conteudos");
const mensagemEducativo = document.getElementById("mensagem-educativo");

// Elementos do modal
const modalEducativo = document.getElementById("modal-educativo");
const fecharModal = document.getElementById("fechar-modal-educativo");
const modalImagem = document.getElementById("modal-imagem");
const modalCategoria = document.getElementById("modal-categoria");
const modalTitulo = document.getElementById("modal-titulo");
const modalSubtitulo = document.getElementById("modal-subtitulo");
const modalTexto = document.getElementById("modal-conteudo-texto");

let conteudosEducativos = [];
let categoriaSelecionada = "Todos";


// CARREGAR CONTEÚDOS DO JSON
async function carregarConteudos() {

    try {

        const resposta = await fetch(API_CONTEUDOS);

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os conteúdos.");
        }

        conteudosEducativos = await resposta.json();

        criarFiltros();
        exibirConteudos();

        quantidadeConteudos.textContent =
            `${conteudosEducativos.length} conteúdos disponíveis`;

    } catch (erro) {

        console.error("Erro ao carregar conteúdos:", erro);

        mensagemEducativo.textContent =
            "Não foi possível carregar os conteúdos. Tente novamente mais tarde.";

        quantidadeConteudos.textContent = "Conteúdos indisponíveis";

    }

}


// CRIAR FILTROS DE CATEGORIA
function criarFiltros() {

    filtrosCategorias.innerHTML = "";

    const categorias = [
        "Todos",
        ...new Set(conteudosEducativos.map(conteudo => conteudo.categoria))
    ];

    categorias.forEach(categoria => {

        const botao = document.createElement("button");

        botao.type = "button";
        botao.className = "educativo-filtro";
        botao.textContent = categoria;
        botao.dataset.categoria = categoria;

        if (categoria === categoriaSelecionada) {
            botao.classList.add("ativo");
        }

        botao.addEventListener("click", () => {

            categoriaSelecionada = categoria;

            document.querySelectorAll(".educativo-filtro").forEach(filtro => {
                filtro.classList.remove("ativo");
            });

            botao.classList.add("ativo");

            exibirConteudos();

        });

        filtrosCategorias.appendChild(botao);

    });

}


// EXIBIR CARDS
function exibirConteudos() {

    listaConteudos.innerHTML = "";
    mensagemEducativo.textContent = "";

    const conteudosFiltrados = categoriaSelecionada === "Todos"
        ? conteudosEducativos
        : conteudosEducativos.filter(conteudo =>
            conteudo.categoria === categoriaSelecionada
        );

    quantidadeConteudos.textContent =
        `${conteudosFiltrados.length} conteúdos disponíveis`;

    if (conteudosFiltrados.length === 0) {

        mensagemEducativo.textContent =
            "Nenhum conteúdo encontrado nesta categoria.";

        return;

    }

    conteudosFiltrados.forEach((conteudo, indice) => {

        const card = document.createElement("article");

        card.className = "educativo-card";

        // Imagem
        const imagem = document.createElement("img");

        imagem.src = conteudo.imagem;
        imagem.alt = conteudo.titulo;
        imagem.loading = "lazy";

        // Categoria
        const categoria = document.createElement("span");

        categoria.className = "educativo-card-categoria";
        categoria.textContent = conteudo.categoria;

        // Título
        const titulo = document.createElement("h3");

        titulo.textContent = conteudo.titulo;

        // Chamada
        const chamada = document.createElement("p");

        chamada.textContent = conteudo.chamada;

        // Link de leitura
        const link = document.createElement("button");

        link.type = "button";
        link.className = "educativo-card-link";
        link.textContent = "Ler conteúdo →";

        link.addEventListener("click", () => {
            abrirModal(conteudo);
        });

        // Montagem do card
        card.appendChild(imagem);
        card.appendChild(categoria);
        card.appendChild(titulo);
        card.appendChild(chamada);
        card.appendChild(link);

        // Também permite clicar no card
        card.addEventListener("click", (evento) => {

            if (evento.target.closest("button")) {
                return;
            }

            abrirModal(conteudo);

        });

        card.setAttribute("tabindex", "0");
        card.setAttribute("role", "button");
        card.setAttribute("aria-label", `Ler: ${conteudo.titulo}`);

        card.addEventListener("keydown", (evento) => {

            if (evento.key === "Enter" || evento.key === " ") {

                evento.preventDefault();
                abrirModal(conteudo);

            }

        });

        listaConteudos.appendChild(card);

    });

}


// ABRIR MODAL
function abrirModal(conteudo) {

    modalImagem.src = conteudo.imagem;
    modalImagem.alt = conteudo.titulo;

    modalCategoria.textContent = conteudo.categoria;
    modalTitulo.textContent = conteudo.titulo;
    modalSubtitulo.textContent = conteudo.subtitulo;

    modalTexto.innerHTML = "";

    conteudo.conteudo.forEach(paragrafo => {

        const elemento = document.createElement("p");

        elemento.textContent = paragrafo;

        modalTexto.appendChild(elemento);

    });

    modalEducativo.classList.add("aberto");
    modalEducativo.setAttribute("aria-hidden", "false");

    document.body.classList.add("modal-aberto");

    fecharModal.focus();

}


// FECHAR MODAL
function fecharModalEducativo() {

    modalEducativo.classList.remove("aberto");
    modalEducativo.setAttribute("aria-hidden", "true");

    document.body.classList.remove("modal-aberto");

}


// EVENTO DO BOTÃO FECHAR
fecharModal.addEventListener("click", fecharModalEducativo);


// FECHAR CLICANDO FORA DO CONTEÚDO
modalEducativo.addEventListener("click", (evento) => {

    if (evento.target === modalEducativo) {
        fecharModalEducativo();
    }

});


// FECHAR COM ESC
document.addEventListener("keydown", (evento) => {

    if (evento.key === "Escape" &&
        modalEducativo.classList.contains("aberto")) {

        fecharModalEducativo();

    }

});


// INICIAR PÁGINA
carregarConteudos();
