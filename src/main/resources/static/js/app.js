
/* ========================================
   1. CONFIGURAÇÕES DA APLICAÇÃO
======================================== */

const API_URL = "/api";


/* ========================================
   2. CARREGAR ANIMAIS EM DESTAQUE
======================================== */

async function carregarAnimais() {

    const listaAnimais = document.getElementById("lista-animais");

    if (!listaAnimais) {
        return;
    }

    try {

        const resposta = await fetch(`${API_URL}/animais`);

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os animais.");
        }

        const animais = await resposta.json();

        exibirAnimais(animais.slice(0, 3));

    } catch (erro) {

        console.error("Erro ao carregar animais:", erro);

        listaAnimais.innerHTML = `
            <p class="mensagem-carregamento">
                Não foi possível carregar os animais no momento.
            </p>
        `;

    }

}


/* ========================================
   3. EXIBIR ANIMAIS NA PÁGINA
======================================== */

function exibirAnimais(animais) {

    const listaAnimais = document.getElementById("lista-animais");

    if (!listaAnimais) {
        return;
    }

    if (animais.length === 0) {

        listaAnimais.innerHTML = `
            <p class="mensagem-carregamento">
                Ainda não temos animais cadastrados.
                Volte em breve!
            </p>
        `;

        return;

    }

    listaAnimais.innerHTML = animais.map(animal => {

        const foto = animal.foto
            ? escaparHTML(animal.foto)
            : "https://placehold.co/600x400?text=Foto+indisponivel";

        const especie = escaparHTML(animal.especie || "Animal");
        const raca = escaparHTML(animal.raca || "Sem raça definida");
        const porte = escaparHTML(animal.porte || "Não informado");
        const status = escaparHTML(animal.status || "Disponível");

        return `

            <article class="card-animal">

                <img
                    src="${foto}"
                    alt="${especie}"
                    class="foto-animal"
                >

                <div class="informacoes-animal">

                    <span class="status-animal">
                        ${status}
                    </span>

                    <h3>${especie}</h3>

                    <p>${raca}</p>

                    <p>Porte: ${porte}</p>

                    <a href="/animais/${animal.idAnimal}">
                        Conhecer animal →
                    </a>

                </div>

            </article>

        `;

    }).join("");

}


/* ========================================
   4. PROTEÇÃO DE TEXTO HTML
======================================== */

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


/* ========================================
   5. INICIALIZAÇÃO
======================================== */

document.addEventListener("DOMContentLoaded", () => {

    carregarAnimais();

});
