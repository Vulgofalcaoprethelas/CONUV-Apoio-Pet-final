
package br.com.conuv.crud_produtos.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import br.com.conuv.crud_produtos.entity.Voluntariado;

public interface RepositorioVoluntariados extends JpaRepository<Voluntariado, Long> {

    List<Voluntariado> findAllByUsuario_IdUsuario(Long usuarioId);

}
