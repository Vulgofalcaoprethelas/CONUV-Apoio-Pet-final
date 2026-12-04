
package br.com.conuv.crud_produtos.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import br.com.conuv.crud_produtos.entity.Animal;

public interface RepositorioAnimais extends JpaRepository<Animal, Long> {

}
