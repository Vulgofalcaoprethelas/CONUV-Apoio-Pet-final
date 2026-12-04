
const API_URL = "/api/animais";
const API_SESSAO = "/api/usuarios/sessao";
const API_ADOCAO = "/api/solicitacoes-adocao";

const conteudoAnimal = document.getElementById("conteudo-animal");

const FOTO_PADRAO = "https://placehold.co/800x700?text=Foto+indisponivel";

let animalAtual = null;
let usuarioAutenticado = false;

// IDENTIFICAR O ANIMAL PELA URL
function obterIdAnimal() {
    const partesUrl = window.location.pathname.split("/");
    return partesUrl[partesUrl.length - 1];
}

// VERIFICAR SE O USUÁRIO ESTÁ LOGADO
async function verificarSessao() {
    try {
        const resposta = await fetch(API_SESSAO, {
            credentials: "same-origin"
        });

        if (!resposta.ok) {
            return false;
        }

        const dados = await resposta.json();
        return dados.autenticado === true;

    } catch (erro) {
        console.error("Erro ao verificar sessão:", erro);
        return false;
    }
}

// CARREGAR DETALHES DO ANIMAL
async function carregarDetalhesAnimal() {
    const idAnimal = obterIdAnimal();

    if (!idAnimal || !/^\d+$/.test(idAnimal)) {
        exibirErro("Não conseguimos identificar este animal.");
        return;
    }

    try {
        const resposta = await fetch(`${API_URL}/${idAnimal}`);

        if (resposta.status === 404) {
            exibirErro("Não encontramos esse animal. Ele pode não estar mais disponível.");
            return;
        }

        if (!resposta.ok) {
            throw new Error("Erro ao buscar os dados do animal.");
        }

        animalAtual = await resposta.json();

        usuarioAutenticado = await verificarSessao();

        exibirDetalhes(animalAtual);

    } catch (erro) {
        console.error("Erro ao carregar detalhes:", erro);
        exibirErro("Não foi possível carregar as informações. Tente novamente mais tarde.");
    }
}

// OBTER FOTO SEGURA
function obterFotoSegura(foto) {
    if (!foto) {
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

// EXIBIR DETALHES DO ANIMAL
function exibirDetalhes(animal) {
    const foto = obterFotoSegura(animal.foto);

    const nome = escaparHTML(animal.nome || animal.especie || "Animal");
    const especie = escaparHTML(animal.especie || "Não informada");
    const raca = escaparHTML(animal.raca || "Sem raça definida");
    const idade = escaparHTML(animal.idade || "Não informada");
    const sexo = escaparHTML(animal.sexo || "Não informado");
    const porte = escaparHTML(animal.porte || "Não informado");
    const status = escaparHTML(animal.status || "Não informado");

    const descricao = escaparHTML(
        animal.descricao || "Ainda não temos uma descrição para este animal."
    );

    const estaDisponivel =
        animal.status?.trim().toLowerCase() === "disponível";

    const titulo = `Conheça ${nome}`;

    let botaoAdocao = "";

    if (estaDisponivel) {
        if (usuarioAutenticado) {
            botaoAdocao = `
                <button type="button" id="botao-adocao" class="perfil-botao">
                    Tenho interesse em adotar
                    <span>→</span>
                </button>

                <p id="mensagem-adocao" class="mensagem-formulario"></p>
            `;
        } else {
            const destino = encodeURIComponent(window.location.pathname);

            botaoAdocao = `
                <a href="/entrar?redirect=${destino}" class="perfil-botao">
                    Entrar para demonstrar interesse
                    <span>→</span>
                </a>

                <p class="perfil-aviso">
                    Entre na sua conta para continuar.
                </p>
            `;
        }
    } else {
        botaoAdocao = `
            <div class="perfil-indisponibilidade">
                Este animal não está disponível para adoção no momento.
            </div>
        `;
    }

    conteudoAnimal.innerHTML = `
        <section class="perfil-apresentacao">

            <div class="perfil-foto-container">
                <img
                    src="${foto}"
                    alt="Foto de ${nome}"
                    class="perfil-foto"
                    onerror="this.onerror=null; this.src='${FOTO_PADRAO}'"
                >

                <span class="perfil-selo-foto">
                    🐾 Um novo começo
                </span>
            </div>

            <div class="perfil-informacoes">

                <span class="perfil-status ${estaDisponivel ? "disponivel" : "indisponivel"}">
                    ${estaDisponivel ? "● Disponível para adoção" : status}
                </span>

                <span class="perfil-etiqueta">
                    UM AMIGO ESTÁ ESPERANDO POR VOCÊ
                </span>

                <h1>${titulo}</h1>

                <p class="perfil-descricao">${descricao}</p>

                <div class="perfil-caracteristicas">

                    <div class="perfil-caracteristica">
                        
                        <div>
                            <small>Espécie</small>
                            <strong>${especie}</strong>
                        </div>
                    </div>

                    <div class="perfil-caracteristica">
                        
                        <div>
                            <small>Raça</small>
                            <strong>${raca}</strong>
                        </div>
                    </div>

                    <div class="perfil-caracteristica">
                        
                        <div>
                            <small>Porte</small>
                            <strong>${porte}</strong>
                        </div>
                    </div>

                    <div class="perfil-caracteristica">
                        
                        <div>
                            <small>Idade</small>
                            <strong>${idade}</strong>
                        </div>
                    </div>

                    <div class="perfil-caracteristica">
                       
                        <div>
                            <small>Sexo</small>
                            <strong>${sexo}</strong>
                        </div>
                    </div>

                    <div class="perfil-caracteristica">
                       
                        <div>
                            <small>Vacinado</small>
                            <strong>${animal.vacinado === true ? "Sim" : animal.vacinado === false ? "Não" : "Não informado"}</strong>
                        </div>
                    </div>

                    <div class="perfil-caracteristica">
                       
                        <div>
                            <small>Castrado</small>
                            <strong>${animal.castrado === true ? "Sim" : animal.castrado === false ? "Não" : "Não informado"}</strong>
                        </div>
                    </div>

                </div>

                ${botaoAdocao}

            </div>
        </section>

        <section class="perfil-mensagem">
            <div class="perfil-mensagem-icone">💚</div>

            <div>
                <span class="perfil-etiqueta">ADOÇÃO RESPONSÁVEL</span>
                <h2>Uma amizade é para a vida toda.</h2>

                <p>
                    Adotar um animal é assumir um compromisso de amor,
                    cuidado e responsabilidade. Antes de dar esse passo,
                    pense no espaço, no tempo e na dedicação que ele merece.
                </p>
            </div>
        </section>

        <section class="perfil-etapas">
            <div class="perfil-etapas-titulo">
                <span class="perfil-etiqueta">UM NOVO CAPÍTULO</span>
                <h2>Como começar essa história?</h2>
                <p>Três passos para se preparar para uma adoção consciente.</p>
            </div>

            <div class="perfil-etapas-lista">

                <article class="perfil-etapa">
                    <span>01</span>
                    <h3>Conheça</h3>
                    <p>Descubra as informações do animal e pense se ele combina com sua realidade.</p>
                </article>

                <article class="perfil-etapa">
                    <span>02</span>
                    <h3>Prepare-se</h3>
                    <p>Organize sua casa e sua rotina para receber um novo companheiro.</p>
                </article>

                <article class="perfil-etapa">
                    <span>03</span>
                    <h3>Acolha</h3>
                    <p>Ofereça carinho, respeito, proteção e cuidados por toda a vida.</p>
                </article>

            </div>
        </section>

        <div class="perfil-voltar-final">
            <a href="/animais">← Conhecer outros animais</a>
        </div>
    `;

    const elementoBotaoAdocao = document.getElementById("botao-adocao");

    if (elementoBotaoAdocao) {
        elementoBotaoAdocao.addEventListener("click", abrirModalAdocao);
    }
}

// ABRIR MODAL DE CONFIRMAÇÃO
function abrirModalAdocao() {
    if (!animalAtual) return;

    if (document.getElementById("modal-adocao")) return;

    const modal = document.createElement("div");

    modal.id = "modal-adocao";
    modal.className = "modal-adocao";

    modal.innerHTML = `
        <div class="modal-adocao-conteudo"
             role="dialog"
             aria-modal="true"
             aria-labelledby="titulo-modal-adocao">

            <button type="button"
                    class="modal-adocao-fechar"
                    id="fechar-modal-adocao"
                    aria-label="Fechar modal">
                &times;
            </button>

            

            <span class="perfil-etiqueta">ADOÇÃO RESPONSÁVEL</span>

            <h2 id="titulo-modal-adocao">
                Você deseja demonstrar interesse?
            </h2>

            <p class="modal-adocao-introducao">
                Você está prestes a enviar uma solicitação de adoção para
                <strong>${escaparHTML(animalAtual.nome || animalAtual.especie || "este animal")}</strong>.
                Antes de continuar, confirme seu interesse.
            </p>

            <form id="formulario-modal-adocao">

                <label for="mensagem-solicitacao">
                    Escreva uma mensagem para o responsável
                    <span>(opcional)</span>
                </label>

                <textarea
                    id="mensagem-solicitacao"
                    maxlength="1000"
                    rows="5"
                    placeholder="Conte um pouco sobre você e por que deseja adotar este animal..."
                ></textarea>

                <div class="modal-adocao-termo">

                    <input
                        type="checkbox"
                        id="aceite-termo-adocao"
                        required
                    >

                    <label for="aceite-termo-adocao">
                        Confirmo que tenho interesse em conversar sobre
                        a adoção e estou ciente de que o envio desta
                        solicitação não significa que a adoção já foi
                        aprovada.
                    </label>

                </div>

                <p id="mensagem-erro-modal"
                   class="mensagem-formulario"></p>

                <div class="modal-adocao-acoes">

                    <button type="button"
                            class="botao-secundario"
                            id="cancelar-modal-adocao">
                        Cancelar
                    </button>

                    <button type="submit"
                            class="botao-principal"
                            id="confirmar-adocao">
                        Confirmar e enviar
                    </button>

                </div>

            </form>
        </div>
    `;

    document.body.appendChild(modal);

    document.getElementById("fechar-modal-adocao")
        .addEventListener("click", fecharModalAdocao);

    document.getElementById("cancelar-modal-adocao")
        .addEventListener("click", fecharModalAdocao);

    modal.addEventListener("click", function(evento) {
        if (evento.target === modal) {
            fecharModalAdocao();
        }
    });

    document.getElementById("formulario-modal-adocao")
        .addEventListener("submit", enviarSolicitacaoAdocao);

    document.addEventListener("keydown", tratarTeclaModal);

    document.getElementById("mensagem-solicitacao").focus();
}

// FECHAR MODAL
function fecharModalAdocao() {
    const modal = document.getElementById("modal-adocao");

    if (modal) {
        modal.remove();
    }

    document.removeEventListener("keydown", tratarTeclaModal);
}

// FECHAR COM A TECLA ESC
function tratarTeclaModal(evento) {
    if (evento.key === "Escape") {
        const botaoConfirmar = document.getElementById("confirmar-adocao");

        // Não fecha enquanto o envio está acontecendo
        if (botaoConfirmar && botaoConfirmar.disabled) {
            return;
        }

        fecharModalAdocao();
    }
}

// ENVIAR SOLICITAÇÃO APÓS CONFIRMAÇÃO
async function enviarSolicitacaoAdocao(evento) {
    evento.preventDefault();

    const botao = document.getElementById("confirmar-adocao");
    const mensagemErro = document.getElementById("mensagem-erro-modal");
    const campoMensagem = document.getElementById("mensagem-solicitacao");
    const checkbox = document.getElementById("aceite-termo-adocao");

    if (!checkbox.checked) {
        checkbox.reportValidity();
        return;
    }

    if (!animalAtual || !botao) return;

    const mensagemDigitada = campoMensagem.value.trim();

    const observacao = mensagemDigitada ||
        "Tenho interesse em conversar sobre a adoção deste animal.";

    botao.disabled = true;
    botao.textContent = "Enviando...";

    document.getElementById("fechar-modal-adocao").disabled = true;
    document.getElementById("cancelar-modal-adocao").disabled = true;

    mensagemErro.textContent = "";

    try {
        const resposta = await fetch(API_ADOCAO, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "same-origin",
            body: JSON.stringify({
                observacao: observacao,
                animal: {
                    idAnimal: animalAtual.idAnimal
                }
            })
        });

        if (resposta.status === 401 || resposta.status === 403) {
            const destino = encodeURIComponent(window.location.pathname);
            window.location.href = `/entrar?redirect=${destino}`;
            return;
        }

        if (!resposta.ok) {
            let erro = "Não foi possível enviar sua solicitação.";

            try {
                const dados = await resposta.json();
                erro = dados.detail || dados.message || erro;
            } catch { }

            throw new Error(erro);
        }

        fecharModalAdocao();

        const mensagem = document.getElementById("mensagem-adocao");
        const botaoAdocao = document.getElementById("botao-adocao");

        if (mensagem) {
            mensagem.textContent =
                "Solicitação enviada com sucesso! Obrigado pelo interesse.";

            mensagem.className = "mensagem-formulario sucesso";
        }

        if (botaoAdocao) {
            botaoAdocao.disabled = true;
            botaoAdocao.textContent = "Solicitação enviada";
        }

    } catch (erro) {
        mensagemErro.textContent = erro.message;
        mensagemErro.className = "mensagem-formulario erro";

        botao.disabled = false;
        botao.textContent = "Confirmar e enviar";

        document.getElementById("fechar-modal-adocao").disabled = false;
        document.getElementById("cancelar-modal-adocao").disabled = false;
    }
}

// EXIBIR ERRO
function exibirErro(mensagem) {
    conteudoAnimal.innerHTML = `
        <div class="perfil-erro">
            <span>🐾</span>
            <h2>Ops! Não encontramos esse amiguinho.</h2>
            <p>${escaparHTML(mensagem)}</p>
            <a href="/animais" class="perfil-botao">
                Voltar ao catálogo
            </a>
        </div>
    `;
}

// PROTEGER TEXTO INSERIDO NO HTML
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

// INICIAR PÁGINA
carregarDetalhesAnimal();
