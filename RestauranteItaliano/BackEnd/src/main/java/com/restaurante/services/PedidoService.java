package com.restaurante.services;
import java.util.List;
import java.util.logging.Logger;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.restaurante.exceptions.ResourceNotFoundException;
import com.restaurante.modelosBD.Pedido;
import com.restaurante.repositories.PedidoRepository;

@Service
public class PedidoService {

    @Autowired
    PedidoRepository PedidoRepository;

    private Logger logger = Logger.getLogger(PedidoService.class.getName());

    public List<Pedido> findAll(){
        logger.info("Method findALL started");
        return PedidoRepository.findAll();
    }
    @SuppressWarnings("null")
    public Pedido findById(Long id){
        logger.info("Method findById started");

        return PedidoRepository.findById(id).orElseThrow(
            () -> new ResourceNotFoundException(String.format("Pedido not found for id %s", id)));
    }
    public List<Pedido> findByUsuarioId(int idUsuario){
        return PedidoRepository.findByIdUsuario(idUsuario);
    }

    @SuppressWarnings("null")
    public Pedido create(Pedido Pedido){
        logger.info("Method create started");
        return PedidoRepository.save(Pedido);
    }

    @SuppressWarnings("null")
    public Pedido update(Long id,Pedido Pedido){
        logger.info("Method update started");
        PedidoRepository.findById(id).orElseThrow(
        () ->new ResourceNotFoundException(String.format("Pedido not found for id %s", id)));
        
        Pedido.setId(id);
        
        return PedidoRepository.save(Pedido);
    }

    @SuppressWarnings("null")
    public void delete(Long id){
        logger.info("Method delete started");

        
        Pedido entity = PedidoRepository.findById(id).orElseThrow(
        () -> new ResourceNotFoundException(String.format("Pedido not found for id %s", id)));

        PedidoRepository.delete(entity);
    }

}
