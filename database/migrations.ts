import { database } from "./index";

export function runMigrations() {
    database.execSync(`
        CREATE TABLE IF NOT EXISTS usuarios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            senha TEXT NOT NULL,
            criado_em TEXT NOT NULL,
            atualizado_em TEXT
        );

        CREATE TABLE IF NOT EXISTS clientes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            email TEXT,
            celular TEXT,
            whatsapp TEXT,
            limite NUMERIC,
            debito NUMERIC,
            ultima_compra TEXT,
            criado_em TEXT NOT NULL,
            atualizado_em TEXT
        );

        CREATE TABLE IF NOT EXISTS produtos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            descricao TEXT,
            estoque INTEGER,
            estoque_minimo INTEGER,
            controla_estoque INTEGER,
            valor_unitario NUMERIC NOT NULL,
            custo_mercadoria NUMERIC,
            preco_sugerido NUMERIC,
            criado_em TEXT NOT NULL,
            atualizado_em TEXT
        );

        CREATE TABLE IF NOT EXISTS pedidos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            usuario INTEGER NOT NULL,
            cliente INTEGER NOT NULL,
            mes TEXT NOT NULL,
            situacao INTEGER,
            subtotal NUMERIC,
            desconto NUMERIC,
            total NUMERIC,
            criado_em TEXT NOT NULL,
            atualizado_em TEXT,
            CONSTRAINT fk_pedido_cliente FOREIGN KEY(cliente) REFERENCES clientes(id),
            CONSTRAINT fk_pedido_usuario FOREIGN KEY(usuario) REFERENCES usuarios(id)
        );

        CREATE TABLE IF NOT EXISTS pedido_itens (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            pedido INTEGER NOT NULL,
            produto INTEGER NOT NULL,
            quantidade INTEGER NOT NULL,
            unitario NUMERIC NOT NULL,
            total NUMERIC NOT NULL,
            CONSTRAINT fk_item_pedido FOREIGN KEY(pedido) REFERENCES pedidos(id),
            CONSTRAINT fk_item_produto FOREIGN KEY(produto) REFERENCES produtos(id)
        );

        CREATE TABLE IF NOT EXISTS pagamentos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            usuario INTEGER NOT NULL,
            cliente INTEGER NOT NULL,
            mes TEXT NOT NULL,
            subtotal NUMERIC NOT NULL,
            desconto REAL,
            total NUMERIC NOT NULL,
            criado_em TEXT NOT NULL,
            atualizado_em INTEGER,
            CONSTRAINT fk_pagamento_cliente FOREIGN KEY(cliente) REFERENCES clientes(id),
            CONSTRAINT fk_pagamento_usuario FOREIGN KEY(usuario) REFERENCES usuarios(id)
        );
    `);
}