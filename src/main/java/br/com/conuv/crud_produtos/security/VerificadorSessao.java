
package br.com.conuv.crud_produtos.security;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import jakarta.servlet.http.HttpSession;

import br.com.conuv.crud_produtos.entity.Usuario;
import br.com.conuv.crud_produtos.repository.RepositorioUsuarios;

@Component
public class VerificadorSessao {

    private final RepositorioUsuarios repositorioUsuarios;

    public VerificadorSessao(RepositorioUsuarios repositorioUsuarios) {
        this.repositorioUsuarios = repositorioUsuarios;
    }

    // Obter o ID do usuário conectado e verificar sua conta
    public Long obterUsuarioId(HttpSession sessao) {

        Long usuarioId = (Long) sessao.getAttribute("usuarioId");

        // Verificar se existe uma sessão autenticada
        if (usuarioId == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Você precisa estar conectado para realizar esta ação."
            );
        }

        // Buscar o usuário no banco de dados
        Usuario usuario = repositorioUsuarios.findById(usuarioId)
                .orElse(null);

        // Verificar se a conta existe e está ativa
        if (usuario == null || !Boolean.TRUE.equals(usuario.getAtivo())) {

            sessao.invalidate();

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Sua conta está desativada ou não existe mais."
            );
        }

        return usuarioId;
    }
}
