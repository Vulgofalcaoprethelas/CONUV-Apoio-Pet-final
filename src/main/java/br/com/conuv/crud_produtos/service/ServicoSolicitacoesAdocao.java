
package br.com.conuv.crud_produtos.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import br.com.conuv.crud_produtos.entity.Animal;
import br.com.conuv.crud_produtos.entity.SolicitacaoAdocao;
import br.com.conuv.crud_produtos.entity.Usuario;
import br.com.conuv.crud_produtos.repository.RepositorioAnimais;
import br.com.conuv.crud_produtos.repository.RepositorioSolicitacoesAdocao;
import br.com.conuv.crud_produtos.repository.RepositorioUsuarios;

@Service
public class ServicoSolicitacoesAdocao {

        private final RepositorioSolicitacoesAdocao repositorio;
        private final RepositorioUsuarios repositorioUsuarios;
        private final RepositorioAnimais repositorioAnimais;

        public ServicoSolicitacoesAdocao(
                        RepositorioSolicitacoesAdocao repositorio,
                        RepositorioUsuarios repositorioUsuarios,
                        RepositorioAnimais repositorioAnimais) {

                this.repositorio = repositorio;
                this.repositorioUsuarios = repositorioUsuarios;
                this.repositorioAnimais = repositorioAnimais;
        }

        // Registrar solicitação e retirar o animal do catálogo
        @Transactional
        public SolicitacaoAdocao cadastrar(
                        SolicitacaoAdocao solicitacao,
                        Long usuarioId) {

                Usuario usuario = repositorioUsuarios.findById(usuarioId)
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "Usuário não encontrado."));

                if (!Boolean.TRUE.equals(usuario.getAtivo())) {
                        throw new ResponseStatusException(
                                        HttpStatus.UNAUTHORIZED,
                                        "Sua conta está desativada.");
                }

                if (solicitacao.getAnimal() == null
                                || solicitacao.getAnimal().getIdAnimal() == null) {

                        throw new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        "É necessário informar o animal.");
                }

                Long animalId = solicitacao.getAnimal().getIdAnimal();

                Animal animal = repositorioAnimais.findById(animalId)
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "Animal não encontrado."));

                if (!Boolean.TRUE.equals(animal.getAtivo())) {
                        throw new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Este animal não está mais disponível para adoção.");
                }

                if (animal.getUsuario() == null
                                || animal.getUsuario().getIdUsuario() == null) {

                        throw new ResponseStatusException(
                                        HttpStatus.CONFLICT,
                                        "Não foi possível identificar o responsável pelo animal.");
                }

                Long responsavelId = animal.getUsuario().getIdUsuario();

                if (responsavelId.equals(usuarioId)) {
                        throw new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        "Você não pode solicitar a adoção de um animal cadastrado por você.");
                }

                solicitacao.setUsuario(usuario);
                solicitacao.setAnimal(animal);
                solicitacao.setStatus("Pendente");
                solicitacao.setAtivo(true);
                solicitacao.setVisualizada(false);

                // Primeiro registra a solicitação
                SolicitacaoAdocao solicitacaoSalva = repositorio.save(solicitacao);

                // Depois desativa a publicação, retirando o animal do catálogo
                animal.setAtivo(false);
                repositorioAnimais.save(animal);

                return solicitacaoSalva;
        }

        // Listar solicitações das quais o usuário participa
        public List<SolicitacaoAdocao> listar(Long usuarioId) {

                return repositorio
                                .findAllByUsuario_IdUsuarioOrAnimal_Usuario_IdUsuario(
                                                usuarioId,
                                                usuarioId)
                                .stream()
                                .filter(solicitacao -> Boolean.TRUE.equals(solicitacao.getAtivo()))
                                .toList();
        }

        // Listar somente solicitações recebidas pelo responsável
        public List<SolicitacaoAdocao> listarRecebidas(Long usuarioId) {

                return repositorio
                                .findAllByUsuario_IdUsuarioOrAnimal_Usuario_IdUsuario(
                                                usuarioId,
                                                usuarioId)
                                .stream()
                                .filter(solicitacao -> Boolean.TRUE.equals(solicitacao.getAtivo()))
                                .filter(solicitacao -> solicitacao.getAnimal() != null
                                                && solicitacao.getAnimal().getUsuario() != null
                                                && usuarioId.equals(
                                                                solicitacao.getAnimal().getUsuario().getIdUsuario()))
                                .filter(solicitacao -> solicitacao.getUsuario() != null
                                                && !usuarioId.equals(
                                                                solicitacao.getUsuario().getIdUsuario()))
                                .toList();
        }

        // Listar solicitações feitas pelo próprio usuário
        public List<SolicitacaoAdocao> listarMinhasSolicitacoes(Long usuarioId) {

                return repositorio
                                .findAllByUsuario_IdUsuarioOrAnimal_Usuario_IdUsuario(
                                                usuarioId,
                                                usuarioId)
                                .stream()
                                .filter(solicitacao -> Boolean.TRUE.equals(solicitacao.getAtivo()))
                                .filter(solicitacao -> solicitacao.getUsuario() != null
                                                && usuarioId.equals(
                                                                solicitacao.getUsuario().getIdUsuario()))
                                .toList();
        }

        // Contar solicitações recebidas que ainda não foram visualizadas
        public long contarNaoVisualizadas(Long usuarioId) {

                return listarRecebidas(usuarioId)
                                .stream()
                                .filter(solicitacao -> !Boolean.TRUE.equals(solicitacao.getVisualizada()))
                                .count();
        }

        // Marcar solicitações recebidas como visualizadas
        @Transactional
        public void marcarComoVisualizadas(Long usuarioId) {

                List<SolicitacaoAdocao> solicitacoes = listarRecebidas(usuarioId);

                solicitacoes.forEach(solicitacao -> solicitacao.setVisualizada(true));

                repositorio.saveAll(solicitacoes);
        }

        // Consultar solicitação: permitido ao solicitante e ao responsável
        public SolicitacaoAdocao buscarPorId(Long id, Long usuarioId) {

                SolicitacaoAdocao solicitacao = repositorio.findById(id)
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "Solicitação não encontrada."));

                if (!Boolean.TRUE.equals(solicitacao.getAtivo())) {
                        throw new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Solicitação não encontrada.");
                }

                Long solicitanteId = solicitacao.getUsuario().getIdUsuario();
                Long responsavelId = solicitacao.getAnimal()
                                .getUsuario()
                                .getIdUsuario();

                boolean ehSolicitante = solicitanteId.equals(usuarioId);
                boolean ehResponsavel = responsavelId.equals(usuarioId);

                if (!ehSolicitante && !ehResponsavel) {
                        throw new ResponseStatusException(
                                        HttpStatus.FORBIDDEN,
                                        "Você não tem permissão para acessar esta solicitação.");
                }

                return solicitacao;
        }

        // Atualizar observação: somente quem solicitou pode alterar
        public SolicitacaoAdocao atualizar(
                        Long id,
                        SolicitacaoAdocao solicitacao,
                        Long usuarioId) {

                SolicitacaoAdocao solicitacaoExistente = buscarPorId(id, usuarioId);

                verificarSolicitante(solicitacaoExistente, usuarioId);

                solicitacaoExistente.setObservacao(solicitacao.getObservacao());

                return repositorio.save(solicitacaoExistente);
        }

        // Aceitar ou recusar solicitação: somente o responsável pelo animal
        @Transactional
        public SolicitacaoAdocao responderSolicitacao(
                        Long id,
                        String novoStatus,
                        Long usuarioId) {

                SolicitacaoAdocao solicitacao = buscarPorId(id, usuarioId);

                Long responsavelId = solicitacao.getAnimal()
                                .getUsuario()
                                .getIdUsuario();

                if (!responsavelId.equals(usuarioId)) {
                        throw new ResponseStatusException(
                                        HttpStatus.FORBIDDEN,
                                        "Somente o responsável pelo animal pode responder à solicitação.");
                }

                if (!"Pendente".equals(solicitacao.getStatus())) {
                        throw new ResponseStatusException(
                                        HttpStatus.CONFLICT,
                                        "Esta solicitação já foi respondida.");
                }

                if (!"Aceita".equals(novoStatus)
                                && !"Recusada".equals(novoStatus)) {
                        throw new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        "O status informado é inválido.");
                }

                solicitacao.setStatus(novoStatus);

                // Se a solicitação for recusada, o animal volta ao catálogo
                if ("Recusada".equals(novoStatus)) {
                        Animal animal = solicitacao.getAnimal();
                        animal.setAtivo(true);
                        repositorioAnimais.save(animal);
                }

                return repositorio.save(solicitacao);
        }

        // Desativar solicitação: somente quem solicitou pode fazer isso
        public void excluir(Long id, Long usuarioId) {

                SolicitacaoAdocao solicitacao = buscarPorId(id, usuarioId);

                verificarSolicitante(solicitacao, usuarioId);

                solicitacao.setAtivo(false);

                repositorio.save(solicitacao);
        }

        // Verificar se o usuário é quem fez a solicitação
        private void verificarSolicitante(
                        SolicitacaoAdocao solicitacao,
                        Long usuarioId) {

                if (solicitacao.getUsuario() == null
                                || !usuarioId.equals(
                                                solicitacao.getUsuario().getIdUsuario())) {

                        throw new ResponseStatusException(
                                        HttpStatus.FORBIDDEN,
                                        "Somente quem solicitou a adoção pode realizar esta ação.");
                }
        }
}
