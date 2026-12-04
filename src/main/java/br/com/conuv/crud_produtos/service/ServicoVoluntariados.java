
package br.com.conuv.crud_produtos.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import br.com.conuv.crud_produtos.entity.Usuario;
import br.com.conuv.crud_produtos.entity.Voluntariado;
import br.com.conuv.crud_produtos.repository.RepositorioUsuarios;
import br.com.conuv.crud_produtos.repository.RepositorioVoluntariados;

@Service
public class ServicoVoluntariados {

    private final RepositorioVoluntariados repositorio;
    private final RepositorioUsuarios repositorioUsuarios;

    public ServicoVoluntariados(
            RepositorioVoluntariados repositorio,
            RepositorioUsuarios repositorioUsuarios) {

        this.repositorio = repositorio;
        this.repositorioUsuarios = repositorioUsuarios;
    }

    // Cadastrar inscrição em um evento
    public Voluntariado cadastrar(Voluntariado voluntariado, Long usuarioId) {

        Usuario usuario = repositorioUsuarios.findById(usuarioId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Usuário não encontrado."));

        if (!Boolean.TRUE.equals(usuario.getAtivo())) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Sua conta está desativada.");
        }

        if (voluntariado.getIdEvento() == null
                || voluntariado.getDataEvento() == null
                || voluntariado.getAreaAtuacao() == null
                || voluntariado.getAreaAtuacao().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Os dados do evento são obrigatórios.");
        }

        if (!voluntariado.getDataEvento().isAfter(LocalDate.now())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Não é possível se inscrever em um evento que já começou ou terminou.");
        }

        boolean jaInscrito = repositorio
                .findAllByUsuario_IdUsuario(usuarioId)
                .stream()
                .anyMatch(inscricao ->
                        voluntariado.getIdEvento().equals(inscricao.getIdEvento())
                        && Boolean.TRUE.equals(inscricao.getAtivo()));

        if (jaInscrito) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Você já está inscrito neste evento.");
        }

        voluntariado.setUsuario(usuario);
        voluntariado.setStatus("Pendente");
        voluntariado.setAtivo(true);

        return repositorio.save(voluntariado);
    }

    // Listar inscrições do usuário, incluindo as canceladas
    @Transactional
    public List<Voluntariado> listar(Long usuarioId) {

        List<Voluntariado> inscricoes =
                repositorio.findAllByUsuario_IdUsuario(usuarioId);

        for (Voluntariado inscricao : inscricoes) {

            if (Boolean.TRUE.equals(inscricao.getAtivo())
                    && inscricao.getDataEvento() != null
                    && inscricao.getDataEvento().isBefore(LocalDate.now())) {

                inscricao.setStatus("Concluido");
                repositorio.save(inscricao);
            }
        }

        return inscricoes;
    }

    // Buscar inscrição pelo identificador
    public Voluntariado buscarPorId(Long id, Long usuarioId) {

        Voluntariado voluntariado = repositorio.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Inscrição de voluntariado não encontrada."));

        if (!voluntariado.getUsuario().getIdUsuario().equals(usuarioId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Você não tem permissão para acessar esta inscrição.");
        }

        if (!Boolean.TRUE.equals(voluntariado.getAtivo())) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Inscrição de voluntariado não encontrada.");
        }

        return voluntariado;
    }

    // Atualizar inscrição
    public Voluntariado atualizar(Long id, Voluntariado voluntariado, Long usuarioId) {

        Voluntariado existente = buscarPorId(id, usuarioId);

        if (voluntariado.getIdEvento() == null
                || voluntariado.getDataEvento() == null
                || voluntariado.getAreaAtuacao() == null
                || voluntariado.getAreaAtuacao().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Os dados do evento são obrigatórios.");
        }

        existente.setIdEvento(voluntariado.getIdEvento());
        existente.setDataEvento(voluntariado.getDataEvento());
        existente.setAreaAtuacao(voluntariado.getAreaAtuacao());

        return repositorio.save(existente);
    }

    // Cancelar inscrição
    public void excluir(Long id, Long usuarioId) {

        Voluntariado voluntariado = buscarPorId(id, usuarioId);

        voluntariado.setAtivo(false);

        repositorio.save(voluntariado);
    }
}
