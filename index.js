// index.js

// Importa as dependências que instalamos
const express = require('express');
const bodyParser = require('body-parser');
const axios = require('axios');

// --- INÍCIO DA ÁREA DE CONFIGURAÇÃO ---

// Seu Token de Acesso Temporário da Meta
const WHATSAPP_TOKEN = 'EAAP9TPdgi2cBPtggOa6YRlfbz4HlB8G9zXZAqIY6bkzQIUd77FMZCCbzkZBHkCuGFFSrWZBXsvAF4PGUM6djAVmSSZAQLBKzHCiZAOOEPl3oRTKXV11kHh69UqoYzyr26v1CWlP0jgvMOW9F1a7r7jTkq0lqZBZCkVRRAqEalZBHbpvLEs0DFIIkSYODRy7EViybZB7YQ4PhJQ7cTOMDAGZBAm0Bi5aGEqJE4jS4pAA5E4UKIwEZClAZD'; 

// Seu ID do Número de Telefone
const PHONE_NUMBER_ID = '776060135591334'; 

// Sua senha secreta para o Webhook. Lembre-se dela!
const VERIFY_TOKEN = 'senha-super-secreta-do-meu-bot-123'; 

// --- FIM DA ÁREA DE CONFIGURAÇÃO ---


// Inicializa o servidor Express
const app = express();
app.use(bodyParser.json());

// Endpoint para a verificação do Webhook (usado apenas na configuração da Meta)
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode && token === VERIFY_TOKEN) {
    console.log('Webhook verificado com sucesso!');
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// Endpoint principal para receber as mensagens do WhatsApp
app.post('/webhook', (req, res) => {
  const body = req.body;

  if (body.object) {
    if (
      body.entry &&
      body.entry[0].changes &&
      body.entry[0].changes[0] &&
      body.entry[0].changes[0].value.messages &&
      body.entry[0].changes[0].value.messages[0]
    ) {
      const message = body.entry[0].changes[0].value.messages[0];
      
      // Verifica se a mensagem é do tipo texto
      if (message.type === 'text') {
        const from = message.from; // Número de telefone do remetente
        const msg_body = message.text.body; // O texto da mensagem

        console.log(`Mensagem de ${from}: ${msg_body}`); // Mostra no terminal a mensagem recebida

        // Envia uma resposta usando a API do WhatsApp
        axios({
          method: 'POST',
          url: `https://graph.facebook.com/v19.0/${PHONE_NUMBER_ID}/messages`, // API v19.0
          data: {
            messaging_product: 'whatsapp',
            to: from,
            text: { body: `Olá! Recebi sua mensagem: "${msg_body}"` },
          },
          headers: {
            'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
            'Content-Type': 'application/json',
          },
        });
      }
    }
    res.sendStatus(200);
  } else {
    // Retorna um 404 se o evento não for da API do WhatsApp
    res.sendStatus(404);
  }
});

// Rota inicial para testar se o servidor está funcionando
app.get('/', (req, res) => {
  res.send('Servidor do Chatbot está no ar!');
});

// Inicia o servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor está rodando na porta ${PORT}`);
});