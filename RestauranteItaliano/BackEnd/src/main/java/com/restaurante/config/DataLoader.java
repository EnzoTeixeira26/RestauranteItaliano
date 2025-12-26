/*So descomenta se tu quiser carregar dados automaticamente quando inciia o backend

package com.restaurante.config;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.restaurante.modelosBD.Pedido;
import com.restaurante.modelosBD.Usuario;
import com.restaurante.repositories.PedidoRepository;
import com.restaurante.repositories.UsuarioRepository;

@Component
public class DataLoader implements CommandLineRunner {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PedidoRepository pedidoRepository;

    @Override
    public void run(String... args) throws Exception {
        System.out.println("=== INICIANDO CARREGAMENTO DE DADOS ===");
        
        // Limpar dados existentes (apenas para desenvolvimento)
        pedidoRepository.deleteAll();
        usuarioRepository.deleteAll();
        
        // Criar usuários com senhas
        criarUsuarios();
        criarPedidos();
        
        System.out.println("=== DADOS CARREGADOS COM SUCESSO ===");
        System.out.println("Usuários: " + usuarioRepository.count());
        System.out.println("Pedidos: " + pedidoRepository.count());
    }

    private void criarUsuarios() {
        Usuario usuario1 = new Usuario();
        usuario1.setNome("Carlos Oliveira");
        usuario1.setCpf("11122233344");
        usuario1.setEmail("carlos@email.com");
        usuario1.setTelefone("11977776666");
        usuario1.setEndereco("Rua Augusta, 500 - São Paulo/SP");
        usuario1.setSenha("senha123"); // Nova senha
        usuarioRepository.save(usuario1);

        Usuario usuario2 = new Usuario();
        usuario2.setNome("Ana Costa");
        usuario2.setCpf("55566677788");
        usuario2.setEmail("ana@email.com");
        usuario2.setTelefone("11966665555");
        usuario2.setEndereco("Alameda Santos, 200 - São Paulo/SP");
        usuario2.setSenha("ana456"); // Nova senha
        usuarioRepository.save(usuario2);

        Usuario usuario3 = new Usuario();
        usuario3.setNome("Admin Sistema");
        usuario3.setCpf("99988877766");
        usuario3.setEmail("admin@restaurante.com");
        usuario3.setTelefone("11955554444");
        usuario3.setEndereco("Av. Paulista, 1000 - São Paulo/SP");
        usuario3.setSenha("admin789"); // Nova senha
        usuarioRepository.save(usuario3);

        System.out.println("Usuários criados com sucesso!");
    }

    private void criarPedidos() {
        Pedido pedido1 = new Pedido();
        pedido1.setId_usuario(1);
        pedido1.setEstado("RECEBIDO");
        pedido1.setDescricao("Pizza Margherita + Suco Natural");
        pedido1.setDataPedido(LocalDateTime.now().minusHours(2));
        pedido1.setValor(new BigDecimal("35.50"));
        pedidoRepository.save(pedido1);

        Pedido pedido2 = new Pedido();
        pedido2.setId_usuario(1);
        pedido2.setEstado("PREPARANDO");
        pedido2.setDescricao("Lasanha à Bolonhesa + Vinho");
        pedido2.setDataPedido(LocalDateTime.now().minusHours(1));
        pedido2.setValor(new BigDecimal("78.90"));
        pedidoRepository.save(pedido2);

        Pedido pedido3 = new Pedido();
        pedido3.setId_usuario(2);
        pedido3.setEstado("ENTREGUE");
        pedido3.setDescricao("Risoto de Cogumelos");
        pedido3.setDataPedido(LocalDateTime.now().minusDays(1));
        pedido3.setValor(new BigDecimal("42.00"));
        pedidoRepository.save(pedido3);

        System.out.println("Pedidos criados com sucesso!");
    }
} */