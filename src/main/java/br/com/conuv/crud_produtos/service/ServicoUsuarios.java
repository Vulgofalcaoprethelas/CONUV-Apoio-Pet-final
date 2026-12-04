
package br.com.conuv.crud_produtos.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import br.com.conuv.crud_produtos.dto.AtualizarUsuarioDTO;
import br.com.conuv.crud_produtos.dto.CadastroUsuarioDTO;
import br.com.conuv.crud_produtos.dto.LoginUsuarioDTO;
import br.com.conuv.crud_produtos.dto.UsuarioRespostaDTO;
import br.com.conuv.crud_produtos.entity.Usuario;
import br.com.conuv.crud_produtos.repository.RepositorioUsuarios;
import br.com.conuv.crud_produtos.exception.CredenciaisInvalidasException;

@Service
public class ServicoUsuarios {

        private final RepositorioUsuarios repositorio;
        private final BCryptPasswordEncoder passwordEncoder;

        public ServicoUsuarios(
                        RepositorioUsuarios repositorio,
                        BCryptPasswordEncoder passwordEncoder) {

                this.repositorio = repositorio;
                this.passwordEncoder = passwordEncoder;
        }

        // Cadastrar usuário
        public UsuarioRespostaDTO cadastrar(CadastroUsuarioDTO dados) {

                if (repositorio.findByEmail(dados.getEmail()).isPresent()) {
                        throw new ResponseStatusException(
                                        HttpStatus.CONFLICT,
                                        "Este e-mail já está cadastrado.");
                }

                Usuario usuario = new Usuario();

                usuario.setNome(dados.getNome());
                usuario.setEmail(dados.getEmail());
                usuario.setTelefone(dados.getTelefone());

                usuario.setSenhaHash(
                                passwordEncoder.encode(dados.getSenha()));

                usuario.setAtivo(true);

                Usuario usuarioSalvo = repositorio.save(usuario);

                return converterParaDTO(usuarioSalvo);
        }

        // Realizar login
        public UsuarioRespostaDTO login(LoginUsuarioDTO dados) {

                Usuario usuario = repositorio.findByEmail(dados.getEmail())
                                .orElseThrow(() -> new CredenciaisInvalidasException(
                                                "E-mail ou senha inválidos."));

                if (!Boolean.TRUE.equals(usuario.getAtivo())) {
                        throw new CredenciaisInvalidasException(
                                        "E-mail ou senha inválidos.");
                }

                boolean senhaCorreta = passwordEncoder.matches(
                                dados.getSenha(),
                                usuario.getSenhaHash());

                if (!senhaCorreta) {
                        throw new CredenciaisInvalidasException(
                                        "E-mail ou senha inválidos.");
                }

                return converterParaDTO(usuario);
        }

        // Buscar usuário por ID
        public UsuarioRespostaDTO buscarPorId(Long id) {

                Usuario usuario = repositorio.findById(id)
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "Usuário não encontrado."));

                verificarContaAtiva(usuario);

                return converterParaDTO(usuario);
        }

        // Atualizar dados do usuário
        public UsuarioRespostaDTO atualizar(
                        Long id,
                        AtualizarUsuarioDTO dados) {

                Usuario usuarioExistente = repositorio.findById(id)
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "Usuário não encontrado."));

                verificarContaAtiva(usuarioExistente);

                if (!usuarioExistente.getEmail().equals(dados.getEmail())) {

                        if (repositorio.findByEmail(dados.getEmail()).isPresent()) {
                                throw new ResponseStatusException(
                                                HttpStatus.CONFLICT,
                                                "Este e-mail já está cadastrado.");
                        }
                }

                usuarioExistente.setNome(dados.getNome());
                usuarioExistente.setEmail(dados.getEmail());
                usuarioExistente.setTelefone(dados.getTelefone());

                if (dados.getSenha() != null && !dados.getSenha().isBlank()) {

                        usuarioExistente.setSenhaHash(
                                        passwordEncoder.encode(dados.getSenha()));
                }

                Usuario usuarioSalvo = repositorio.save(usuarioExistente);

                return converterParaDTO(usuarioSalvo);
        }

        // Desativar conta do usuário sem apagar seus registros
        public void excluir(Long id) {

                Usuario usuario = repositorio.findById(id)
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "Usuário não encontrado."));

                verificarContaAtiva(usuario);

                usuario.setAtivo(false);

                repositorio.save(usuario);
        }

        // Recuperar senha utilizando o e-mail cadastrado
        public void recuperarSenha(String email, String novaSenha) {

                if (email == null || email.isBlank()) {
                        throw new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        "Informe o e-mail cadastrado.");
                }

                if (novaSenha == null || novaSenha.isBlank()) {
                        throw new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        "Informe a nova senha.");
                }

                Usuario usuario = repositorio.findByEmail(email.trim())
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "Não encontramos uma conta com esse e-mail."));

                verificarContaAtiva(usuario);

                usuario.setSenhaHash(
                                passwordEncoder.encode(novaSenha));

                repositorio.save(usuario);
        }

        // Verificar se a conta está ativa
        private void verificarContaAtiva(Usuario usuario) {

                if (!Boolean.TRUE.equals(usuario.getAtivo())) {
                        throw new ResponseStatusException(
                                        HttpStatus.UNAUTHORIZED,
                                        "Esta conta está desativada.");
                }
        }

        // Converter entidade em DTO de resposta
        private UsuarioRespostaDTO converterParaDTO(Usuario usuario) {

                return new UsuarioRespostaDTO(
                                usuario.getIdUsuario(),
                                usuario.getNome(),
                                usuario.getEmail(),
                                usuario.getTelefone());
        }
}
