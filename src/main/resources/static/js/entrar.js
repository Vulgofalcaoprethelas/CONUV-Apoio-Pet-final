
const API_USUARIOS = "/api/usuarios";

// Abas
const abaEntrar = document.getElementById("aba-entrar");
const abaCadastro = document.getElementById("aba-cadastro");

// Formulários
const formLogin = document.getElementById("form-login");
const formCadastro = document.getElementById("form-cadastro");

// Mensagens
const mensagemLogin = document.getElementById("mensagem-login");
const mensagemCadastro = document.getElementById("mensagem-cadastro");

// Botões
const botaoLogin = formLogin.querySelector('button[type="submit"]');
const botaoCadastro = formCadastro.querySelector('button[type="submit"]');

// Destino após autenticação: continuar a publicação
const PAGINA_APOS_LOGIN = "/";

function mostrarLogin() {
    formLogin.classList.remove("oculto");
    formCadastro.classList.add("oculto");

    abaEntrar.classList.add("ativa");
    abaCadastro.classList.remove("ativa");
}

function mostrarCadastro() {
    formCadastro.classList.remove("oculto");
    formLogin.classList.add("oculto");

    abaCadastro.classList.add("ativa");
    abaEntrar.classList.remove("ativa");
}

abaEntrar.addEventListener("click", mostrarLogin);
abaCadastro.addEventListener("click", mostrarCadastro);

// Exibe mensagens
function exibirMensagem(elemento, mensagem, tipo) {
    elemento.textContent = mensagem;
    elemento.className = `mensagem-formulario ${tipo}`;
}

// Extrai mensagens de erro do Spring Boot
async function obterErro(resposta) {
    try {
        const dados = await resposta.json();

        return dados.detail || dados.message || dados.title ||
            "Não foi possível concluir a operação.";
    } catch {
        return "Não foi possível concluir a operação.";
    }
}

// Realiza login
async function realizarLogin(email, senha) {
    const resposta = await fetch(`${API_USUARIOS}/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "same-origin",
        body: JSON.stringify({ email, senha })
    });

    if (!resposta.ok) {
        throw new Error(await obterErro(resposta));
    }

    return await resposta.json();
}

// Formulário de login
formLogin.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    mensagemLogin.textContent = "";
    botaoLogin.disabled = true;
    botaoLogin.textContent = "Entrando...";

    const email = document.getElementById("email-login").value.trim();
    const senha = document.getElementById("senha-login").value;

    try {
        await realizarLogin(email, senha);

        exibirMensagem(
            mensagemLogin,
            "Login realizado com sucesso! Redirecionando...",
            "sucesso"
        );

        window.location.href = PAGINA_APOS_LOGIN;

    } catch (erro) {
        exibirMensagem(mensagemLogin, erro.message, "erro");

    } finally {
        botaoLogin.disabled = false;
        botaoLogin.textContent = "Entrar na minha conta";
    }
});

// Formulário de cadastro
formCadastro.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    mensagemCadastro.textContent = "";
    botaoCadastro.disabled = true;
    botaoCadastro.textContent = "Criando conta...";

    const dadosUsuario = {
        nome: document.getElementById("nome-cadastro").value.trim(),
        email: document.getElementById("email-cadastro").value.trim(),
        telefone: document.getElementById("telefone-cadastro").value.trim(),
        senha: document.getElementById("senha-cadastro").value
    };

    try {
        // Primeiro, cadastra o usuário
        const respostaCadastro = await fetch(API_USUARIOS, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "same-origin",
            body: JSON.stringify(dadosUsuario)
        });

        if (!respostaCadastro.ok) {
            throw new Error(await obterErro(respostaCadastro));
        }

        // Depois, realiza o login automaticamente
        await realizarLogin(dadosUsuario.email, dadosUsuario.senha);

        exibirMensagem(
            mensagemCadastro,
            "Conta criada com sucesso! Redirecionando...",
            "sucesso"
        );

        formCadastro.reset();

        window.location.href = PAGINA_APOS_LOGIN;

    } catch (erro) {
        exibirMensagem(mensagemCadastro, erro.message, "erro");

    } finally {
        botaoCadastro.disabled = false;
        botaoCadastro.textContent = "Criar minha conta";
    }
});
