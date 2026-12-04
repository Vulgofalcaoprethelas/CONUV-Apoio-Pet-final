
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

import br.com.conuv.crud_produtos.entity.Animal;
import br.com.conuv.crud_produtos.security.VerificadorSessao;
import br.com.conuv.crud_produtos.service.ServicoAnimais;

@RestController
@RequestMapping("/api/animais")
public class AnimalController {

    private final ServicoAnimais servico;
    private final VerificadorSessao verificadorSessao;

    public AnimalController(
            ServicoAnimais servico,
            VerificadorSessao verificadorSessao) {

        this.servico = servico;
        this.verificadorSessao = verificadorSessao;
    }

    // Cadastrar animal: exige usuário conectado
    @PostMapping
    public Animal cadastrar(
            @RequestBody Animal animal,
            HttpSession sessao) {

        Long usuarioId = verificadorSessao.obterUsuarioId(sessao);

        return servico.cadastrar(animal, usuarioId);
    }

    // Listar animais: acesso público
    @GetMapping
    public List<Animal> listar() {
        return servico.listar();
    }

    // Consultar animal: acesso público
    @GetMapping("/{id}")
    public Animal buscarPorId(@PathVariable Long id) {
        return servico.buscarPorId(id);
    }

    // Atualizar animal: exige que o usuário seja o responsável
    @PutMapping("/{id}")
    public Animal atualizar(
            @PathVariable Long id,
            @RequestBody Animal animal,
            HttpSession sessao) {

        Long usuarioId = verificadorSessao.obterUsuarioId(sessao);

        return servico.atualizar(id, animal, usuarioId);
    }

    // Excluir animal: exige que o usuário seja o responsável
    @DeleteMapping("/{id}")
    public void excluir(
            @PathVariable Long id,
            HttpSession sessao) {

        Long usuarioId = verificadorSessao.obterUsuarioId(sessao);

        servico.excluir(id, usuarioId);
    }
}
