
package br.com.conuv.crud_produtos.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import br.com.conuv.crud_produtos.entity.Usuario;

public interface RepositorioUsuarios extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByEmail(String email);
}
