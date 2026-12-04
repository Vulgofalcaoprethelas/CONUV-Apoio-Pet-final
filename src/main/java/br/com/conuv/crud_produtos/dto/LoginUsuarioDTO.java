package br.com.conuv.crud_produtos.dto;

public class LoginUsuarioDTO {

    private String email;
    private String senha;

    public LoginUsuarioDTO() {
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getSenha() {
        return senha;
    }

    public void setSenha(String senha) {
        this.senha = senha;
    }
}