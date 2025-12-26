package com.restaurante.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.restaurante.modelosBD.Pedido;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {
    
    @Query("SELECT p FROM Pedido p WHERE p.id_usuario = :idUsuario")
    List<Pedido> findByIdUsuario(@Param("idUsuario") int idUsuario);
    
    List<Pedido> findByEstado(String estado);
}