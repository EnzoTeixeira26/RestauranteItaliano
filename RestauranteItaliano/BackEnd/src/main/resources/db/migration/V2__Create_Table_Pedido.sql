CREATE TABLE IF NOT EXISTS pedido(
    id SERIAL PRIMARY KEY,
    id_usuario INTEGER NOT NULL,
    descricao VARCHAR(250) NOT NULL,
    estado VARCHAR(50) NOT NULL,
    data_hora TIMESTAMP NOT NULL,
    valor DECIMAL(10,2),
    FOREIGN KEY (id_usuario) REFERENCES usuario(id) ON DELETE CASCADE
)