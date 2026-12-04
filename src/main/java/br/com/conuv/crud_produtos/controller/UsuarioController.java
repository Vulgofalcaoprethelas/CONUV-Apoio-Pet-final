
package br.com.conuv.crud_produtos.controller;

import java.util.Map;

import jakarta.servlet.http.HttpSession;
import jakarta.servlet.http.HttpServletRequest;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.conuv.crud_produtos.dto.AtualizarUsuarioDTO;
import br.com.conuv.crud_produtos.dto.CadastroUsuarioDTO;
import br.com.conuv.crud_produtos.dto.LoginUsuarioDTO;
import br.com.conuv.crud_produtos.dto.UsuarioRespostaDTO;
import br.com.conuv.crud_produtos.security.VerificadorSessao;
import br.com.conuv.crud_produtos.service.ServicoUsuarios;
import br.com.conuv.crud_produtos.dto.RecuperarSenhaDTO;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final ServicoUsuarios servico;
    private final VerificadorSessao verificadorSessao;

    public UsuarioController(
            ServicoUsuarios servico,
            VerificadorSessao verificadorSessao) {

        this.servico = servico;
        this.verificadorSessao = verificadorSessao;
    }

    // Cadastrar usuário
    @PostMapping
    public UsuarioRespostaDTO cadastrar(
            @RequestBody CadastroUsuarioDTO dados) {

        return servico.cadastrar(dados);
    }

    // Realizar login
    @PostMapping("/login")
    public UsuarioRespostaDTO login(
            @RequestBody LoginUsuarioDTO dados,
            HttpSession sessao,
            HttpServletRequest requisicao) {

        UsuarioRespostaDTO usuario = servico.login(dados);

        requisicao.changeSessionId();

        sessao.setAttribute("usuarioId", usuario.getIdUsuario());

        return usuario;
    }

    // Recuperar senha sem envio de e-mail
    @PostMapping("/recuperar-senha")
    public Map<String, String> recuperarSenha(
            @RequestBody RecuperarSenhaDTO dados) {

        servico.recuperarSenha(
                dados.getEmail(),
                dados.getNovaSenha());

        return Map.of(
                "mensagem",
                "Senha alterada com sucesso!");
    }

    // Realizar logout
    @PostMapping("/logout")
    public Map<String, String> logout(HttpSession sessao) {

        sessao.invalidate();

        return Map.of("mensagem", "Logout realizado com sucesso.");
    }

    // Verificar se existe um usuário conectado
    @GetMapping("/sessao")
    public Map<String, Object> verificarSessao(HttpSession sessao) {

        Long usuarioId = (Long) sessao.getAttribute("usuarioId");

        if (usuarioId == null) {
            return Map.of("autenticado", false);
        }

        try {
            verificadorSessao.obterUsuarioId(sessao);

            return Map.of(
                    "autenticado", true,
                    "usuarioId", usuarioId);

        } catch (ResponseStatusException erro) {
            return Map.of("autenticado", false);
        }
    }

    // Consultar os próprios dados
    @GetMapping("/{id}")
    public UsuarioRespostaDTO buscarPorId(
            @PathVariable Long id,
            HttpSession sessao) {

        verificarProprietario(id, sessao);

        return servico.buscarPorId(id);
    }

    // Atualizar os próprios dados
    @PutMapping("/{id}")
    public UsuarioRespostaDTO atualizar(
            @PathVariable Long id,
            @RequestBody AtualizarUsuarioDTO dados,
            HttpSession sessao) {

        verificarProprietario(id, sessao);

        return servico.atualizar(id, dados);
    }

    // Desativar a própria conta
    @DeleteMapping("/{id}")
    public Map<String, String> excluir(
            @PathVariable Long id,
            HttpSession sessao) {

        verificarProprietario(id, sessao);

        servico.excluir(id);

        sessao.invalidate();

        return Map.of(
                "mensagem",
                "Conta desativada com sucesso.");
    }

    // Verificar se o usuário conectado é o proprietário
    private void verificarProprietario(Long id, HttpSession sessao) {

        Long usuarioId = verificadorSessao.obterUsuarioId(sessao);

        if (!usuarioId.equals(id)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Você não tem permissão para acessar esta conta.");
        }
    }
}
