
const formulario = document.getElementById("form-recuperar-senha");

const campoEmail = document.getElementById("email-recuperacao");
const campoNovaSenha = document.getElementById("nova-senha");
const campoConfirmarSenha = document.getElementById("confirmar-senha");
const mensagem = document.getElementById("mensagem-recuperacao");

formulario.addEventListener("submit", async (evento) => {

    evento.preventDefault();

    mensagem.textContent = "";
    mensagem.className = "mensagem-formulario";

    const email = campoEmail.value.trim();
    const novaSenha = campoNovaSenha.value;
    const confirmarSenha = campoConfirmarSenha.value;

    // Verificar se as senhas são iguais
    if (novaSenha !== confirmarSenha) {
        mensagem.textContent = "As senhas não coincidem.";
        mensagem.classList.add("erro");
        return;
    }

    // Verificar tamanho mínimo da senha
    if (novaSenha.length < 6) {
        mensagem.textContent = "A nova senha deve ter pelo menos 6 caracteres.";
        mensagem.classList.add("erro");
        return;
    }

    try {

        const resposta = await fetch("/api/usuarios/recuperar-senha", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                novaSenha: novaSenha
            })
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(
                dados.detail ||
                dados.message ||
                dados.mensagem ||
                "Não foi possível alterar sua senha."
            );
        }

        mensagem.textContent = "Senha alterada com sucesso! Você já pode entrar na sua conta.";
        mensagem.classList.remove("erro");
        mensagem.classList.add("sucesso");

        formulario.reset();

    } catch (erro) {

        mensagem.textContent = erro.message;
        mensagem.classList.add("erro");

    }

});
