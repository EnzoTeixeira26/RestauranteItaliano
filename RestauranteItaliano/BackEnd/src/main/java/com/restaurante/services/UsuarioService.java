package com.restaurante.services;

import java.util.List;
import java.util.logging.Logger;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.restaurante.exceptions.ResourceNotFoundException;
import com.restaurante.modelosBD.Usuario;
import com.restaurante.repositories.UsuarioRepository;

@Service
public class UsuarioService {
    
    @Autowired
    private UsuarioRepository repository;

    private Logger logger = Logger.getLogger(UsuarioService.class.getName());

    public List<Usuario> findAll() {
        logger.info("Method findAll started");
        return repository.findAll();
    }

    @SuppressWarnings("null")
    public Usuario findById(Long id) {
        logger.info("Method findById started");
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(String.format("Usuário não encontrado para o id %s", id)));
    }

    @SuppressWarnings("null")
    public Usuario create(Usuario usuario) {
        logger.info("Method create started");
        return repository.save(usuario);
    }

    @SuppressWarnings("null")
    public Usuario update(Long id, Usuario usuario) {
        logger.info("Method update started");
        
        repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(String.format("Usuário não encontrado para o id %s", id)));
        
        usuario.setId(id);
        return repository.save(usuario);
    }

    @SuppressWarnings("null")
    public void delete(Long id) {
        logger.info("Method delete started");
        
        @SuppressWarnings("null")
        Usuario entity = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(String.format("Usuário não encontrado para o id %s", id)));
        
        repository.delete(entity);
    }

    public Usuario findByCpf(String cpf) {
        logger.info("Method findByCpf started");
        // Você pode adicionar um método no repository para buscar por CPF
        return repository.findAll().stream()
                .filter(usuario -> cpf.equals(usuario.getCpf()))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException(String.format("Usuário não encontrado para o CPF %s", cpf)));
    }
}