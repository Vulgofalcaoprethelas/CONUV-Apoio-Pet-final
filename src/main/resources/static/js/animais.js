
const API_URL = "/api/animais";

// Elementos da página
const listaAnimais = document.getElementById("lista-animais");
const quantidadeAnimais = document.getElementById("quantidade-animais");

const filtroEspecie = document.getElementById("filtro-especie");
const filtroPorte = document.getElementById("filtro-porte");
const filtroSexo = document.getElementById("filtro-sexo");

// Armazena os animais recebidos da API
let animaisCadastrados = [];

// Imagem padrão
const FOTO_PADRAO =
    "https://placehold.co/600x400?text=Foto+indisponivel";

// Busca os animais na API
async function carregarAnimais() {

    try {

        listaAnimais.innerHTML = `
            <p class="mensagem-carregamento">
                Carregando animais...
            </p>
        `;

        const resposta = await fetch(API_URL, {
            cache: "no-store"
        });

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os animais.");
        }

        animaisCadastrados = await resposta.json();

        aplicarFiltros();

    } catch (erro) {

        console.error("Erro ao carregar animais:", erro);

        listaAnimais.innerHTML = `
            <p class="mensagem-carregamento">
                Não foi possível carregar os animais.
                Tente novamente mais tarde.
            </p>
        `;

        quantidadeAnimais.textContent = "";
    }
}

// Valida a URL da foto
function obterFotoSegura(foto) {

    if (!foto || typeof foto !== "string") {
        return FOTO_PADRAO;
    }

    try {

        const url = new URL(foto, window.location.origin);

        if (url.protocol === "http:" || url.protocol === "https:") {
            return escaparHTML(url.href);
        }

        return FOTO_PADRAO;

    } catch (erro) {

        return FOTO_PADRAO;
    }
}

// Aplica os filtros selecionados
function aplicarFiltros() {

    const especieSelecionada = filtroEspecie.value;
    const porteSelecionado = filtroPorte.value;
    const sexoSelecionado = filtroSexo.value;

    const animaisFiltrados = animaisCadastrados.filter(animal => {

        const correspondeEspecie =
            !especieSelecionada ||
            animal.especie?.toLowerCase() === especieSelecionada.toLowerCase();

        const correspondePorte =
            !porteSelecionado ||
            animal.porte?.toLowerCase() === porteSelecionado.toLowerCase();

        const correspondeSexo =
            !sexoSelecionado ||
            animal.sexo?.toLowerCase() === sexoSelecionado.toLowerCase();

        return correspondeEspecie &&
            correspondePorte &&
            correspondeSexo;
    });

    exibirAnimais(animaisFiltrados);
}

// Exibe os animais na página
function exibirAnimais(animais) {

    quantidadeAnimais.textContent =
        `${animais.length} ${animais.length === 1
            ? "animal encontrado"
            : "animais encontrados"}`;

    if (animais.length === 0) {

        listaAnimais.innerHTML = `
            <p class="mensagem-carregamento">
                Nenhum animal encontrado com esses filtros.
            </p>
        `;

        return;
    }

    listaAnimais.innerHTML = animais.map(animal => {

        const foto = obterFotoSegura(animal.foto);

        const id = escaparHTML(animal.idAnimal);
        const nome = escaparHTML(animal.nome || "Animal sem nome");
        const especie = escaparHTML(animal.especie || "Não informado");
        const raca = escaparHTML(animal.raca || "Sem raça definida");
        const porte = escaparHTML(animal.porte || "Não informado");
        const sexo = escaparHTML(animal.sexo || "Não informado");

        return `
            <article class="card-animal">

                <img
                    src="${foto}"
                    alt="${especie}"
                    class="foto-animal"
                    loading="lazy"
                >

                <div class="informacoes-animal">
                        <h3>${nome}</h3>
                        <p>Espécie: ${especie}</p>

                        <p>Raça: ${raca}</p>

                    

                    <p>Porte: ${porte}</p>

                    <p>Sexo: ${sexo}</p>

                    <a href="/animais/${id}">
                        Conhecer animal →
                    </a>

                </div>

            </article>
        `;

    }).join("");
}

// Protege os textos inseridos no HTML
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

// Eventos dos filtros
filtroEspecie.addEventListener("change", aplicarFiltros);
filtroPorte.addEventListener("change", aplicarFiltros);
filtroSexo.addEventListener("change", aplicarFiltros);

// Inicia o catálogo
carregarAnimais();
