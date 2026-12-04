
package br.com.conuv.crud_produtos.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import br.com.conuv.crud_produtos.entity.Animal;
import br.com.conuv.crud_produtos.entity.Usuario;
import br.com.conuv.crud_produtos.repository.RepositorioAnimais;
import br.com.conuv.crud_produtos.repository.RepositorioUsuarios;

@Service
public class ServicoAnimais {

    private final RepositorioAnimais repositorio;
    private final RepositorioUsuarios repositorioUsuarios;

    public ServicoAnimais(
            RepositorioAnimais repositorio,
            RepositorioUsuarios repositorioUsuarios) {

        this.repositorio = repositorio;
        this.repositorioUsuarios = repositorioUsuarios;
    }

    // Cadastrar animal
    public Animal cadastrar(Animal animal, Long usuarioId) {

        Usuario usuario = repositorioUsuarios.findById(usuarioId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuário não encontrado."
                ));

        if (!Boolean.TRUE.equals(usuario.getAtivo())) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Sua conta está desativada."
            );
        }

        animal.setUsuario(usuario);
        animal.setAtivo(true);

        return repositorio.save(animal);
    }

    // Listar somente animais com publicação ativa
    public List<Animal> listar() {

        return repositorio.findAll()
                .stream()
                .filter(animal -> Boolean.TRUE.equals(animal.getAtivo()))
                .toList();
    }

    // Buscar animal por ID, desde que esteja ativo
    public Animal buscarPorId(Long id) {

        Animal animal = repositorio.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Animal não encontrado."
                ));

        if (!Boolean.TRUE.equals(animal.getAtivo())) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Animal não encontrado."
            );
        }

        return animal;
    }

    // Atualizar animal
    public Animal atualizar(
            Long id,
            Animal animal,
            Long usuarioId) {

        Animal animalExistente = buscarPorId(id);

        verificarProprietario(animalExistente, usuarioId);

        // Informações básicas
        animalExistente.setNome(animal.getNome());
        animalExistente.setEspecie(animal.getEspecie());
        animalExistente.setRaca(animal.getRaca());
        animalExistente.setIdade(animal.getIdade());
        animalExistente.setSexo(animal.getSexo());
        animalExistente.setPorte(animal.getPorte());

        // Informações adicionais
        animalExistente.setDescricao(animal.getDescricao());
        animalExistente.setFoto(animal.getFoto());
        animalExistente.setStatus(animal.getStatus());
        animalExistente.setVacinado(animal.getVacinado());
        animalExistente.setCastrado(animal.getCastrado());

        return repositorio.save(animalExistente);
    }

    // Desativar publicação sem apagar o registro
    public void excluir(Long id, Long usuarioId) {

        Animal animal = buscarPorId(id);

        verificarProprietario(animal, usuarioId);

        animal.setAtivo(false);

        repositorio.save(animal);
    }

    // Verificar se o usuário é o responsável pelo animal
    private void verificarProprietario(
            Animal animal,
            Long usuarioId) {

        if (animal.getUsuario() == null
                || !usuarioId.equals(animal.getUsuario().getIdUsuario())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Você não tem permissão para modificar este animal."
            );
        }
    }
}
