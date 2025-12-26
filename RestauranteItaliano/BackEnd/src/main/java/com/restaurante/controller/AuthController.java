package com.restaurante.controller;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.restaurante.modelosBD.Usuario;
import com.restaurante.repositories.UsuarioRepository;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        Optional<Usuario> usuarioOpt = usuarioRepository.findByEmail(loginRequest.getEmail());
        
        if (usuarioOpt.isPresent()) {
            Usuario usuario = usuarioOpt.get();
            
            if (usuario.getSenha().equals(loginRequest.getSenha())) {
                Map<String, Object> response = new HashMap<>();
                response.put("message", "Login realizado com sucesso");
                response.put("usuario", usuario);
                usuario.setSenha(null);
                return ResponseEntity.ok(response);
            }
        }
        
        Map<String, String> errorResponse = new HashMap<>();
        errorResponse.put("error", "Email ou senha inválidos");
        return ResponseEntity.status(401).body(errorResponse);
    }

    public static class LoginRequest {
        private String email;
        private String senha;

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
}