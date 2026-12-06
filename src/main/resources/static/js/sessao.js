
const API_SESSAO_USUARIOS = "/api/usuarios";
const API_CONTAGEM_NOTIFICACOES =
    "/api/solicitacoes-adocao/nao-visualizadas/quantidade";

async function configurarCabecalho() {

    const botaoEntrar = document.querySelector(".botao-login");

    if (!botaoEntrar) return;

    try {

        const respostaSessao = await fetch(`${API_SESSAO_USUARIOS}/sessao`, {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store"
        });

        if (!respostaSessao.ok) return;

        const sessao = await respostaSessao.json();

        if (!sessao.autenticado) return;

        const respostaUsuario = await fetch(
            `${API_SESSAO_USUARIOS}/${sessao.usuarioId}`,
            {
                method: "GET",
                credentials: "same-origin"
            }
        );

        if (!respostaUsuario.ok) return;

        const usuario = await respostaUsuario.json();

        // Área do usuário
        const areaUsuario = document.createElement("div");
        areaUsuario.className = "area-usuario";

        const botaoUsuario = document.createElement("button");
        botaoUsuario.type = "button";
        botaoUsuario.className = "botao-usuario";
        botaoUsuario.setAttribute("aria-expanded", "false");

        const nomeUsuario = document.createElement("span");
        nomeUsuario.textContent = `Olá, ${usuario.nome}`;

        const seta = document.createElement("span");
        seta.className = "seta-menu";
        seta.textContent = "▾";

        botaoUsuario.append(nomeUsuario, seta);

        // Menu suspenso
        const menu = document.createElement("div");
        menu.className = "menu-usuario oculto";

        const linkMinhaConta = document.createElement("a");
        linkMinhaConta.href = "/minha-conta";
        linkMinhaConta.textContent = "Minha conta";

        const linkPublicar = document.createElement("a");
        linkPublicar.href = "/animais/novo";
        linkPublicar.textContent = "Publicar animal";

        // Opção de notificações
        const linkNotificacoes = document.createElement("a");
        linkNotificacoes.href = "/notificacoes";
        linkNotificacoes.className = "link-notificacoes";

        const textoNotificacoes = document.createElement("span");
        textoNotificacoes.textContent = "Notificações";

        const indicadorNotificacoes = document.createElement("span");
        indicadorNotificacoes.className = "indicador-notificacao";
        indicadorNotificacoes.setAttribute("aria-label", "Novas notificações");

        linkNotificacoes.append(
            textoNotificacoes,
            indicadorNotificacoes
        );

        const botaoSair = document.createElement("button");
        botaoSair.type = "button";
        botaoSair.textContent = "Sair da conta";

        const botaoDesativar = document.createElement("button");
        botaoDesativar.type = "button";
        botaoDesativar.className = "opcao-perigo";
        botaoDesativar.textContent = "Desativar minha conta";

        menu.append(
            linkMinhaConta,
            linkPublicar,
            linkNotificacoes,
            botaoSair,
            botaoDesativar
        );

        areaUsuario.append(botaoUsuario, menu);

        botaoEntrar.replaceWith(areaUsuario);

        // Consultar quantidade de notificações não visualizadas
        window.atualizarIndicadorNotificacoes = async function () {

            try {

                const resposta = await fetch(
                    API_CONTAGEM_NOTIFICACOES,
                    {
                        method: "GET",
                        credentials: "same-origin",
                        cache: "no-store"
                    }
                );

                if (!resposta.ok) return;

                const quantidade = await resposta.json();

                indicadorNotificacoes.classList.toggle(
                    "ativo",
                    Number(quantidade) > 0
                );

            } catch (erro) {

                console.error(
                    "Erro ao consultar notificações:",
                    erro
                );
            }
        };

        // Primeira consulta
        window.atualizarIndicadorNotificacoes();

        // Consultar novamente a cada 15 segundos
        const intervaloNotificacoes = setInterval(() => {
            window.atualizarIndicadorNotificacoes();
        }, 15000);

        // Abrir e fechar menu
        botaoUsuario.addEventListener("click", () => {

            const estaAberto = !menu.classList.contains("oculto");

            menu.classList.toggle("oculto");

            botaoUsuario.setAttribute(
                "aria-expanded",
                String(!estaAberto)
            );
        });

        // Fechar menu ao clicar fora
        document.addEventListener("click", (evento) => {

            if (!areaUsuario.contains(evento.target)) {

                menu.classList.add("oculto");

                botaoUsuario.setAttribute("aria-expanded", "false");
            }
        });

        // Sair da conta
        botaoSair.addEventListener("click", async () => {

            try {

                const resposta = await fetch(
                    `${API_SESSAO_USUARIOS}/logout`,
                    {
                        method: "POST",
                        credentials: "same-origin"
                    }
                );

                if (!resposta.ok) {
                    alert("Não foi possível sair da conta.");
                    return;
                }

                clearInterval(intervaloNotificacoes);
                window.location.href = "/";

            } catch (erro) {

                alert("Erro ao tentar sair da conta.");
                console.error(erro);
            }
        });

        // Desativar conta
        botaoDesativar.addEventListener("click", async () => {

            const confirmou = confirm(
                "Tem certeza de que deseja desativar sua conta?\n\n" +
                "Você perderá o acesso à sua conta, mas seus registros " +
                "serão preservados no Apoio Pet."
            );

            if (!confirmou) return;

            try {

                const resposta = await fetch(
                    `${API_SESSAO_USUARIOS}/${usuario.idUsuario}`,
                    {
                        method: "DELETE",
                        credentials: "same-origin"
                    }
                );

                if (!resposta.ok) {
                    alert("Não foi possível desativar sua conta.");
                    return;
                }

                clearInterval(intervaloNotificacoes);

                alert("Sua conta foi desativada com sucesso.");

                window.location.href = "/";

            } catch (erro) {

                alert("Erro ao tentar desativar sua conta.");
                console.error(erro);
            }
        });

    } catch (erro) {

        console.error("Erro ao verificar a sessão:", erro);
    }
}

document.addEventListener("DOMContentLoaded", configurarCabecalho);
