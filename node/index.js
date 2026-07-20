const express = require('express');
const mysql = require('mysql2');

const app = express();
const port = 3000;

const db = mysql.createConnection({
    host: process.env.DB_HOST || 'db',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'fullcycle',
    port: process.env.DB_PORT || 3306
});

db.connect((err) => {
    if (err) {
        console.error('Erro ao conectar ao MySQL:', err);
        setTimeout(() => {
            console.log('Tentando reconectar...');
            db.connect();
        }, 5000);
        return;
    }
    console.log('Conectado ao MySQL!');

    const createTable = `
        CREATE TABLE IF NOT EXISTS people (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `;
    db.query(createTable, (err) => {
        if (err) {
            console.error('Erro ao criar tabela:', err);
        } else {
            console.log('Tabela people pronta!');
        }
    });
});

app.get('/', (req, res) => {
    const names = ['Wesckley', 'Luiz', 'Maria', 'João', 'Ana', 'Carlos'];
    const randomName = names[Math.floor(Math.random() * names.length)];

    db.query('INSERT INTO people (name) VALUES (?)', [randomName], (err) => {
        if (err) {
            console.error('Erro ao inserir nome:', err);
        }
    });

    db.query('SELECT name FROM people ORDER BY id DESC', (err, results) => {
        let html = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Full Cycle Rocks!</title>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        max-width: 800px;
                        margin: 50px auto;
                        padding: 20px;
                        background-color: #f0f0f0;
                    }
                    h1 {
                        color: #ff6b6b;
                        text-align: center;
                        font-size: 2.5em;
                    }
                    .container {
                        background: white;
                        padding: 30px;
                        border-radius: 10px;
                        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                    }
                    ul {
                        list-style: none;
                        padding: 0;
                    }
                    li {
                        padding: 10px;
                        background: #f8f9fa;
                        margin: 5px 0;
                        border-radius: 5px;
                        border-left: 4px solid #ff6b6b;
                    }
                    .count {
                        text-align: center;
                        color: #666;
                        margin-top: 20px;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <h1>Full Cycle Rocks!</h1>
                    <ul>
        `;

        if (results && results.length > 0) {
            results.forEach(row => {
                html += `<li>${row.name}</li>`;
            });
        } else {
            html += `<li style="color: #999;">Nenhum nome cadastrado ainda</li>`;
        }

        html += `
                    </ul>
                    <div class="count">
                        Total: ${results ? results.length : 0} nomes cadastrados
                    </div>
                </div>
            </body>
            </html>
        `;

        res.send(html);
    });
});

app.listen(port, () => {
    console.log(`Node.js rodando na porta ${port}`);
});