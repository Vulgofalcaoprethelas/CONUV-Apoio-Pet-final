
package br.com.conuv.crud_produtos.controller;

import java.util.List;
import java.util.Map;

import jakarta.servlet.http.HttpSession;

import br.com.conuv.crud_produtos.security.VerificadorSessao;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.conuv.crud_produtos.entity.SolicitacaoAdocao;
import br.com.conuv.crud_produtos.service.ServicoSolicitacoesAdocao;

@RestController
@RequestMapping("/api/solicitacoes-adocao")
public class SolicitacaoAdocaoController {

    private final ServicoSolicitacoesAdocao servico;
    private final VerificadorSessao verificadorSessao;

    public SolicitacaoAdocaoController(
            ServicoSolicitacoesAdocao servico,
            VerificadorSessao verificadorSessao) {

        this.servico = servico;
        this.verificadorSessao = verificadorSessao;
    }

    @PostMapping
    public SolicitacaoAdocao cadastrar(
            @RequestBody SolicitacaoAdocao solicitacao,
            HttpSession sessao) {

        Long usuarioId = verificadorSessao.obterUsuarioId(sessao);

        return servico.cadastrar(solicitacao, usuarioId);
    }

    @GetMapping
    public List<SolicitacaoAdocao> listar(HttpSession sessao) {

        Long usuarioId = verificadorSessao.obterUsuarioId(sessao);

        return servico.listar(usuarioId);
    }

    // Listar somente solicitações recebidas
    @GetMapping("/recebidas")
    public List<SolicitacaoAdocao> listarRecebidas(HttpSession sessao) {

        Long usuarioId = verificadorSessao.obterUsuarioId(sessao);

        return servico.listarRecebidas(usuarioId);
    }

    // Listar solicitações feitas pelo usuário conectado
    @GetMapping("/minhas")
    public List<SolicitacaoAdocao> listarMinhasSolicitacoes(
            HttpSession sessao) {

        Long usuarioId = verificadorSessao.obterUsuarioId(sessao);

        return servico.listarMinhasSolicitacoes(usuarioId);
    }

    // Consultar quantidade de notificações não visualizadas
    @GetMapping("/nao-visualizadas/quantidade")
    public long contarNaoVisualizadas(HttpSession sessao) {

        Long usuarioId = verificadorSessao.obterUsuarioId(sessao);

        return servico.contarNaoVisualizadas(usuarioId);
    }

    // Marcar notificações recebidas como visualizadas
    @PutMapping("/visualizadas")
    public void marcarComoVisualizadas(HttpSession sessao) {

        Long usuarioId = verificadorSessao.obterUsuarioId(sessao);

        servico.marcarComoVisualizadas(usuarioId);
    }

    // Consultar uma solicitação específica
    @GetMapping("/{id}")
    public SolicitacaoAdocao buscarPorId(
            @PathVariable Long id,
            HttpSession sessao) {

        Long usuarioId = verificadorSessao.obterUsuarioId(sessao);

        return servico.buscarPorId(id, usuarioId);
    }

    // Responsável aceita ou recusa uma solicitação
    @PutMapping("/{id}/responder")
    public SolicitacaoAdocao responderSolicitacao(
            @PathVariable Long id,
            @RequestBody Map<String, String> dados,
            HttpSession sessao) {

        Long usuarioId = verificadorSessao.obterUsuarioId(sessao);

        String novoStatus = dados.get("status");

        return servico.responderSolicitacao(
                id,
                novoStatus,
                usuarioId);
    }

    @PutMapping("/{id}")
    public SolicitacaoAdocao atualizar(
            @PathVariable Long id,
            @RequestBody SolicitacaoAdocao solicitacao,
            HttpSession sessao) {

        Long usuarioId = verificadorSessao.obterUsuarioId(sessao);

        return servico.atualizar(id, solicitacao, usuarioId);
    }

    @DeleteMapping("/{id}")
    public void excluir(
            @PathVariable Long id,
            HttpSession sessao) {

        Long usuarioId = verificadorSessao.obterUsuarioId(sessao);

        servico.excluir(id, usuarioId);
    }
}
