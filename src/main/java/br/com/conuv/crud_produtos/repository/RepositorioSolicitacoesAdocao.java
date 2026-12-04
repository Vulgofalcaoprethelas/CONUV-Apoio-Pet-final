
package br.com.conuv.crud_produtos.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.conuv.crud_produtos.entity.SolicitacaoAdocao;

public interface RepositorioSolicitacoesAdocao
        extends JpaRepository<SolicitacaoAdocao, Long> {

    // Solicitações em que o usuário é quem deseja adotar
    List<SolicitacaoAdocao> findAllByUsuario_IdUsuario(Long usuarioId);

    // Solicitações em que o usuário é o solicitante OU quem cadastrou o animal
    List<SolicitacaoAdocao> findAllByUsuario_IdUsuarioOrAnimal_Usuario_IdUsuario(
            Long usuarioSolicitanteId,
            Long usuarioResponsavelId
    );
}
