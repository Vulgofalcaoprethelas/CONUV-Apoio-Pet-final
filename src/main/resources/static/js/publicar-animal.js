
const API_URL = "/api/animais";

const formulario = document.getElementById("form-publicar-animal");
const campoFoto = document.getElementById("foto");
const previewFoto = document.getElementById("preview-foto");
const mensagemFormulario = document.getElementById("mensagem-formulario");
const botaoPublicar = document.getElementById("botao-publicar");

const FOTO_PADRAO = "https://placehold.co/700x400?text=Foto+do+animal";

// Exibe mensagens para o usuário
function exibirMensagem(mensagem, tipo) {

    mensagemFormulario.textContent = mensagem;

    mensagemFormulario.className = `mensagem-formulario ${tipo}`;
}

// Converte os campos booleanos
function converterBooleano(valor) {

    if (valor === "") {
        return null;
    }

    return valor === "true";
}

// Atualiza a prévia da foto
function atualizarPreview() {

    const endereco = campoFoto.value.trim();

    if (!endereco) {
        previewFoto.src = FOTO_PADRAO;
        return;
    }

    try {

        const url = new URL(endereco);

        if (url.protocol !== "http:" && url.protocol !== "https:") {
            previewFoto.src = FOTO_PADRAO;
            return;
        }

        previewFoto.src = url.href;

    } catch (erro) {

        previewFoto.src = FOTO_PADRAO;
    }
}

// Caso a imagem não carregue, mostra a imagem padrão
previewFoto.addEventListener("error", () => {
    previewFoto.src = FOTO_PADRAO;
});

// Atualiza a prévia quando o usuário digita
campoFoto.addEventListener("input", atualizarPreview);

// Envia o cadastro para a API
formulario.addEventListener("submit", async (evento) => {

    evento.preventDefault();

    mensagemFormulario.textContent = "";
    mensagemFormulario.className = "mensagem-formulario";

    botaoPublicar.disabled = true;
    botaoPublicar.textContent = "Publicando...";

    const dadosAnimal = {

        nome: document.getElementById("nome").value.trim(),

        especie: document.getElementById("especie").value,

        raca: document.getElementById("raca").value.trim(),

        idade: document.getElementById("idade").value.trim(),

        sexo: document.getElementById("sexo").value,

        porte: document.getElementById("porte").value,

        vacinado: converterBooleano(
            document.getElementById("vacinado").value
        ),

        castrado: converterBooleano(
            document.getElementById("castrado").value
        ),

        foto: campoFoto.value.trim() || null,

        descricao: document.getElementById("descricao").value.trim()

    };

    try {

        const resposta = await fetch(API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "same-origin",

            body: JSON.stringify(dadosAnimal)

        });

        if (resposta.status === 401) {

            exibirMensagem(
                "Você precisa entrar na sua conta para publicar um animal. Redirecionando para a página de entrada...",
                "erro"
            );

            window.location.href = "/entrar";
            return;
        }

        if (!resposta.ok) {

            let mensagemErro = "Não foi possível publicar o animal.";

            try {

                const erro = await resposta.json();

                mensagemErro = erro.detail || erro.message || mensagemErro;

            } catch (erro) {
                // Mantém a mensagem padrão caso a resposta não seja JSON.
            }

            throw new Error(mensagemErro);
        }

        const animalCadastrado = await resposta.json();

        exibirMensagem(
            "Animal publicado com sucesso! Vamos conhecer seu perfil.",
            "sucesso"
        );

        formulario.reset();
        atualizarPreview();

        if (animalCadastrado.idAnimal) {

            window.location.href = `/animais/${animalCadastrado.idAnimal}`;

        } else {

            window.location.href = "/animais";
        }

    } catch (erro) {

        console.error("Erro ao publicar animal:", erro);

        exibirMensagem(
            erro.message || "Ocorreu um erro ao publicar. Tente novamente.",
            "erro"
        );

    } finally {

        botaoPublicar.disabled = false;
        botaoPublicar.innerHTML = 'Publicar animal <span>→</span>';
    }

});
