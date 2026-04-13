const fs = require('fs');
const express = require('express');
const app = express();
const PORT = 3000;
const cors = require('cors');

app.use(cors());
app.use(express.json());

const CAMINHO_ARQUIVO = './agendamentos.json';

// --- ROTA PARA LER ---
app.get('/agendamentos', (req, res) => {
  if (!fs.existsSync(CAMINHO_ARQUIVO)) return res.json([]);
  const data = fs.readFileSync(CAMINHO_ARQUIVO, 'utf8');
  res.json(JSON.parse(data || '[]'));
});

// --- ROTA PARA CRIAR (Agora gera um ID automático) ---
app.post('/agendamentos', (req, res) => {
    const novoAgendamento = req.body;
  
    // ✨ A MÁGICA: Se não veio ID do frontend, o servidor cria um agora!
    // Usamos o Date.now() porque ele gera um número único baseado nos milissegundos atuais.
    if (!novoAgendamento.id) {
      novoAgendamento.id = Date.now().toString();
    }
  
    fs.readFile(CAMINHO_ARQUIVO, 'utf8', (err, data) => {
      const agendamentos = (!err && data) ? JSON.parse(data) : [];
      
      agendamentos.push(novoAgendamento);
  
      fs.writeFile(CAMINHO_ARQUIVO, JSON.stringify(agendamentos, null, 2), (err) => {
        if (err) return res.status(500).send("Erro ao salvar");
        res.status(201).json({ message: "Salvo com sucesso!", id: novoAgendamento.id });
      });
    });
  });
// --- ROTA PARA ATUALIZAR (Onde o desconto acontece) ---
app.put('/agendamentos/:id', (req, res) => {
  const { id } = req.params;
  const agendamentoAtualizado = req.body;

  try {
    if (!fs.existsSync(CAMINHO_ARQUIVO)) return res.status(404).send("Arquivo não encontrado");
    
    const data = fs.readFileSync(CAMINHO_ARQUIVO, 'utf8');
    let agendamentos = JSON.parse(data || '[]');

    // Procura o agendamento pelo ID
    const index = agendamentos.findIndex(item => String(item.id) === String(id));

    if (index !== -1) {
      agendamentos[index] = agendamentoAtualizado;
      fs.writeFileSync(CAMINHO_ARQUIVO, JSON.stringify(agendamentos, null, 2));
      console.log(`✅ Agendamento ${id} atualizado!`);
      res.json({ message: "Atualizado com sucesso!" });
    } else {
      console.log(`❌ ID ${id} não encontrado no arquivo.`);
      res.status(404).json({ message: "Agendamento não encontrado" });
    }
  } catch (error) {
    res.status(500).json({ message: "Erro no servidor" });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT} 🚀`);
});