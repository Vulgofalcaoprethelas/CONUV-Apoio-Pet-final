
const API_USUARIOS = "/api/usuarios";

let usuarioAtual = null;

const formulario = document.getElementById("form-minha-conta");
const mensagem = document.getElementById("mensagem-conta");
const botaoSalvar = document.getElementById("botao-salvar-conta");

function exibirMensagem(texto, tipo) {
    mensagem.textContent = texto;
    mensagem.className = `mensagem-formulario ${tipo}`;
}

async function obterErro(resposta) {
    try {
        const dados = await resposta.json();

        return dados.detail || dados.message || dados.title ||
            "Não foi possível concluir a operação.";
    } catch {
        return "Não foi possível concluir a operação.";
    }
}

// Busca os dados da sessão e do usuário
async function carregarMinhaConta() {
    try {
        const respostaSessao = await fetch(`${API_USUARIOS}/sessao`, {
            credentials: "same-origin"
        });

        if (!respostaSessao.ok) {
            window.location.href = "/entrar";
            return;
        }

        const sessao = await respostaSessao.json();

        if (!sessao.autenticado) {
            window.location.href = "/entrar";
            return;
        }

        const respostaUsuario = await fetch(
            `${API_USUARIOS}/${sessao.usuarioId}`,
            {
                credentials: "same-origin"
            }
        );

        if (!respostaUsuario.ok) {
            throw new Error(await obterErro(respostaUsuario));
        }

        usuarioAtual = await respostaUsuario.json();

        document.getElementById("nome-exibido").textContent =
            usuarioAtual.nome;

        document.getElementById("nome").value =
            usuarioAtual.nome || "";

        document.getElementById("email").value =
            usuarioAtual.email || "";

        document.getElementById("telefone").value =
            usuarioAtual.telefone || "";

    } catch (erro) {
        exibirMensagem(erro.message, "erro");
        console.error("Erro ao carregar conta:", erro);
    }
}

// Salva as alterações
formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    if (!usuarioAtual) return;

    mensagem.textContent = "";

    const nome = document.getElementById("nome").value.trim();
    const email = document.getElementById("email").value.trim();
    const telefone = document.getElementById("telefone").value.trim();

    const senha = document.getElementById("senha").value;
    const confirmarSenha =
        document.getElementById("confirmar-senha").value;

    if (senha || confirmarSenha) {
        if (senha !== confirmarSenha) {
            exibirMensagem("As senhas não coincidem.", "erro");
            return;
        }

        if (senha.length < 6) {
            exibirMensagem(
                "A nova senha deve ter pelo menos 6 caracteres.",
                "erro"
            );
            return;
        }
    }

    const dadosAtualizados = {
        nome,
        email,
        telefone,
        senha: senha || null
    };

    botaoSalvar.disabled = true;
    botaoSalvar.textContent = "Salvando...";

    try {
        const resposta = await fetch(
            `${API_USUARIOS}/${usuarioAtual.idUsuario}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "same-origin",
                body: JSON.stringify(dadosAtualizados)
            }
        );

        if (!resposta.ok) {
            throw new Error(await obterErro(resposta));
        }

        usuarioAtual = await resposta.json();

        document.getElementById("nome-exibido").textContent =
            usuarioAtual.nome;

        document.getElementById("nome").value =
            usuarioAtual.nome || "";

        document.getElementById("email").value =
            usuarioAtual.email || "";

        document.getElementById("telefone").value =
            usuarioAtual.telefone || "";

        document.getElementById("senha").value = "";
        document.getElementById("confirmar-senha").value = "";

        exibirMensagem(
            "Seus dados foram atualizados com sucesso!",
            "sucesso"
        );

    } catch (erro) {
        exibirMensagem(erro.message, "erro");
        console.error("Erro ao atualizar conta:", erro);

    } finally {
        botaoSalvar.disabled = false;
        botaoSalvar.textContent = "Salvar alterações";
    }
});

document.addEventListener("DOMContentLoaded", carregarMinhaConta);
