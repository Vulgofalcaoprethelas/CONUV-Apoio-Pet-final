
package br.com.conuv.crud_produtos.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class PaginaController {

    // CATÁLOGO DE ANIMAIS
    @GetMapping("/animais")
    public String animais() {
        return "forward:/pages/animais.html";
    }

    // DETALHES DE UM ANIMAL
    @GetMapping("/animais/{id}")
    public String detalhesAnimal() {
        return "forward:/pages/animal-detalhes.html";
    }

    // PUBLICAR UM ANIMAL
    @GetMapping("/animais/novo")
    public String publicarAnimal() {
        return "forward:/pages/publicar-animal.html";
    }

    // CENTRAL EDUCATIVA
    @GetMapping("/educativo")
    public String educativo() {
        return "forward:/pages/educativo.html";
    }

    // VOLUNTARIADO
    @GetMapping("/voluntariado")
    public String voluntariado() {
        return "forward:/pages/voluntariado.html";
    }

    // LOGIN E CADASTRO
    @GetMapping({ "/entrar", "/cadastro" })
    public String entrar() {
        return "forward:/pages/entrar.html";
    }

    // RECUPERAÇÃO DE SENHA
    @GetMapping("/recuperar-senha")
    public String recuperarSenha() {
        return "forward:/pages/recuperar-senha.html";
    }

    // ÁREA DO USUÁRIO
    @GetMapping("/minha-conta")
    public String minhaConta() {
        return "forward:/pages/minha-conta.html";
    }

    // NOTIFICAÇÕES DE ADOÇÃO
    @GetMapping("/notificacoes")
    public String notificacoes() {
        return "forward:/pages/notificacoes.html";
    }

    // PÁGINA DE DETALHES DA SOLICITAÇÃO DE ADOÇÃO
    @GetMapping("/solicitacao-adocao")
    public String solicitacaoAdocao() {
        return "forward:/pages/solicitacao-adocao.html";
    }
}
