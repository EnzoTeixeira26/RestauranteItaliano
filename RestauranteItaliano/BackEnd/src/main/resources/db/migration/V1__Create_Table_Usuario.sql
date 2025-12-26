CREATE TABLE IF NOT EXISTS usuario(
    id SERIAL PRIMARY KEY,
    nome VARCHAR(60),
    cpf VARCHAR(11),
    email VARCHAR(30),
    telefone VARCHAR(11),
    endereco VARCHAR(100),
    senha VARCHAR(255)
)