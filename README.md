# Teste de Rorschach - WebApp com IA

Uma aplicação web moderna para aplicação do **Teste de Rorschach** com análise automatizada usando IA (modelo Granite via Ollama).

## 📋 Sobre o Projeto

Este projeto implementa uma versão digital do famoso Teste de Rorschach, uma técnica projetiva desenvolvida pelo psiquiatra suíço Hermann Rorschach. A aplicação permite que usuários realizem o teste online e recebam uma análise personalizada gerada por inteligência artificial.

### Funcionalidades

- ✅ Cadastro e autenticação de usuários com JWT
- ✅ Perfil personalizado do usuário
- ✅ Interface em carrossel para as 10 pranchas de Rorschach
- ✅ Análise automática usando IA (Ollama + Granite)
- ✅ Dashboard com histórico de testes
- ✅ Design minimalista e calmo
- ✅ Resultados detalhados com insights e recomendações

## 🛠️ Tecnologias Utilizadas

### Backend
- **FastAPI** - Framework web moderno e rápido
- **SQLAlchemy** - ORM para banco de dados
- **SQLite** - Banco de dados
- **JWT** - Autenticação segura
- **Ollama API** - Integração com modelo Granite para análise

### Frontend
- **React 18** - Biblioteca JavaScript
- **Vite** - Build tool e dev server
- **React Router** - Navegação
- **Tailwind CSS** - Estilização
- **Axios** - Cliente HTTP

## 📦 Pré-requisitos

Antes de começar, você precisa ter instalado:

- **Python 3.8+**
- **Node.js 16+** e **npm**
- **Ollama** com o modelo **Granite**

### Instalando Ollama e Granite

1. Instale o Ollama seguindo as instruções em: https://ollama.ai

2. Baixe o modelo Granite:
```bash
ollama pull granite
```

3. Verifique se o Ollama está rodando:
```bash
ollama list
```

## 🚀 Instalação e Configuração

### 1. Clone o repositório

```bash
git clone <seu-repositorio>
cd Teste_de_Rorschach
```

### 2. Configurar o Backend

```bash
# Entre na pasta do backend
cd backend

# Crie um ambiente virtual
python -m venv venv

# Ative o ambiente virtual
# No Linux/Mac:
source venv/bin/activate
# No Windows:
venv\Scripts\activate

# Instale as dependências
pip install -r requirements.txt
```

### 3. Configurar o Frontend

```bash
# Entre na pasta do frontend (em outro terminal)
cd frontend

# Instale as dependências
npm install
```

## ▶️ Executando o Projeto

### 1. Inicie o Ollama

Certifique-se de que o Ollama está rodando:

```bash
ollama serve
```

### 2. Inicie o Backend

```bash
cd backend
source venv/bin/activate  # ou venv\Scripts\activate no Windows
python main.py
```

O backend estará disponível em: `http://localhost:8000`

### 3. Inicie o Frontend

Em outro terminal:

```bash
cd frontend
npm run dev
```

O frontend estará disponível em: `http://localhost:3000`

## 📖 Como Usar

1. **Cadastro**: Acesse a aplicação e crie uma conta com seu email
2. **Perfil**: Complete seu perfil com informações relevantes
3. **Dashboard**: Visualize seus testes e inicie um novo
4. **Teste**: Navegue pelas 10 pranchas e descreva o que você vê
5. **Resultados**: Receba sua análise personalizada gerada por IA

## 🔐 Segurança

- As senhas são criptografadas usando bcrypt
- Autenticação via JWT com tokens seguros
- Dados pessoais são privados e não compartilhados

## ⚠️ Aviso Importante

Esta aplicação é apenas para fins **educacionais e de autoconhecimento**. A análise gerada por IA **NÃO substitui** uma avaliação psicológica profissional. Se você precisa de suporte psicológico, consulte um profissional qualificado.

## 📚 Referências

- [Teste de Rorschach - Wikipedia](https://pt.wikipedia.org/wiki/Teste_de_Rorschach)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Ollama](https://ollama.ai/)

## 🎨 Design

O design foi inspirado em interfaces calmas e minimalistas, com:
- Gradientes suaves em tons de roxo e rosa
- Animações sutis para melhor UX
- Tipografia clara e legível
- Espaçamento generoso para reduzir fadiga visual

## 🔧 Configurações Avançadas

### Alterando o modelo de IA

Para usar um modelo diferente, edite o arquivo `backend/rorschach.py`:

```python
MODEL_NAME = "seu-modelo-aqui"
```

### Configurando JWT Secret

Em produção, altere a chave secreta em `backend/auth.py`:

```python
SECRET_KEY = "sua-chave-secreta-super-segura"
```

### Banco de Dados

Por padrão, usa SQLite. Para usar PostgreSQL ou MySQL, altere a `SQLALCHEMY_DATABASE_URL` em `backend/database.py`.

## 📝 Estrutura do Projeto

```
Teste_de_Rorschach/
├── backend/
│   ├── main.py              # Aplicação FastAPI principal
│   ├── models.py            # Modelos de dados
│   ├── database.py          # Configuração do banco
│   ├── auth.py              # Autenticação JWT
│   ├── rorschach.py         # Integração com Ollama
│   └── requirements.txt     # Dependências Python
│
├── frontend/
│   ├── src/
│   │   ├── pages/          # Páginas da aplicação
│   │   ├── components/     # Componentes reutilizáveis
│   │   ├── contexts/       # Contextos React
│   │   ├── services/       # Serviços API
│   │   ├── App.jsx         # Componente principal
│   │   ├── main.jsx        # Entry point
│   │   └── index.css       # Estilos globais
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
└── README.md
```

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para abrir issues e pull requests.

## 📄 Licença

Este projeto é para fins educacionais.

---

Desenvolvido com ❤️ usando React, FastAPI e IA
