-- Conta de demonstracao com role ADMIN, para facilitar testes e avaliacao
-- (senha: polinizamap123, mesma das demais contas demo)

INSERT INTO usuarios (nome, email, senha, role)
VALUES
    ('Admin Demo', 'admin.demo@polinizamap.com', '$2a$10$falgjICi2HcCkrAw.CQTxeTAHHlXT92ntuLBRLp0gFRXrmI4z7nXm', 'ADMIN')
    ON CONFLICT (email) DO NOTHING;