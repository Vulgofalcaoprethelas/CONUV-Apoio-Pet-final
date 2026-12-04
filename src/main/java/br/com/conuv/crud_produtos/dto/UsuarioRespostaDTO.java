package br.com.conuv.crud_produtos.dto;

public class UsuarioRespostaDTO {

    private Long idUsuario;
    private String nome;
    private String email;
    private String telefone;

    public UsuarioRespostaDTO() {
    }

    public UsuarioRespostaDTO(
            Long idUsuario,
            String nome,
            String email,
            String telefone) {

        this.idUsuario = idUsuario;
        this.nome = nome;
        this.email = email;
        this.telefone = telefone;
    }

    public Long getIdUsuario() {
        return idUsuario;
    }

    public void setIdUsuario(Long idUsuario) {
        this.idUsuario = idUsuario;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getTelefone() {
        return telefone;
    }

    public void setTelefone(String telefone) {
        this.telefone = telefone;
    }
}