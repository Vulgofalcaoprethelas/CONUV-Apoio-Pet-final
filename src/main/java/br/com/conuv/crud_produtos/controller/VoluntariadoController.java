
package br.com.conuv.crud_produtos.controller;

import java.util.List;

import jakarta.servlet.http.HttpSession;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.conuv.crud_produtos.entity.Voluntariado;
import br.com.conuv.crud_produtos.security.VerificadorSessao;
import br.com.conuv.crud_produtos.service.ServicoVoluntariados;

@RestController
@RequestMapping("/api/voluntariados")
public class VoluntariadoController {

    private final ServicoVoluntariados servico;
    private final VerificadorSessao verificadorSessao;

    public VoluntariadoController(
            ServicoVoluntariados servico,
            VerificadorSessao verificadorSessao) {

        this.servico = servico;
        this.verificadorSessao = verificadorSessao;
    }

    // Cadastrar inscrição
    @PostMapping
    public Voluntariado cadastrar(
            @RequestBody Voluntariado voluntariado,
            HttpSession sessao) {

        Long usuarioId = verificadorSessao.obterUsuarioId(sessao);

        return servico.cadastrar(voluntariado, usuarioId);
    }

    // Listar inscrições do usuário
    @GetMapping
    public List<Voluntariado> listar(HttpSession sessao) {

        Long usuarioId = verificadorSessao.obterUsuarioId(sessao);

        return servico.listar(usuarioId);
    }

    // Buscar inscrição específica
    @GetMapping("/{id}")
    public Voluntariado buscarPorId(
            @PathVariable Long id,
            HttpSession sessao) {

        Long usuarioId = verificadorSessao.obterUsuarioId(sessao);

        return servico.buscarPorId(id, usuarioId);
    }

    // Atualizar inscrição
    @PutMapping("/{id}")
    public Voluntariado atualizar(
            @PathVariable Long id,
            @RequestBody Voluntariado voluntariado,
            HttpSession sessao) {

        Long usuarioId = verificadorSessao.obterUsuarioId(sessao);

        return servico.atualizar(id, voluntariado, usuarioId);
    }

    // Cancelar inscrição
    @DeleteMapping("/{id}")
    public void cancelar(
            @PathVariable Long id,
            HttpSession sessao) {

        Long usuarioId = verificadorSessao.obterUsuarioId(sessao);

        servico.excluir(id, usuarioId);
    }
}
