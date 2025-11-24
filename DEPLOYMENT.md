# Guia de Deploy - Teste de Rorschach

Este guia cobre as melhores práticas para fazer deploy da aplicação em produção.

## 📋 Checklist Pré-Deploy

- [ ] Alterar `SECRET_KEY` no backend para uma chave segura
- [ ] Configurar banco de dados de produção (PostgreSQL recomendado)
- [ ] Configurar CORS adequadamente
- [ ] Instalar e configurar Ollama no servidor
- [ ] Configurar SSL/HTTPS
- [ ] Configurar variáveis de ambiente
- [ ] Testar a aplicação localmente

## 🔐 Segurança

### 1. Gerar SECRET_KEY Segura

```python
import secrets
print(secrets.token_urlsafe(32))
```

Adicione no arquivo `.env`:
```
SECRET_KEY=sua-chave-gerada-aqui
```

### 2. Configurar CORS

Em `backend/main.py`, configure apenas as origens permitidas:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://seu-dominio.com",
        "https://www.seu-dominio.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## 🗄️ Banco de Dados

### PostgreSQL (Recomendado para Produção)

1. Instale o driver PostgreSQL:
```bash
pip install psycopg2-binary
```

2. Atualize `backend/database.py`:
```python
SQLALCHEMY_DATABASE_URL = "postgresql://user:password@localhost/rorschach"
```

3. Crie o banco de dados:
```sql
CREATE DATABASE rorschach;
```

## 🚀 Deploy com Docker

### 1. Criar Dockerfile do Backend

```dockerfile
# backend/Dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### 2. Criar Dockerfile do Frontend

```dockerfile
# frontend/Dockerfile
FROM node:18-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### 3. Docker Compose

```yaml
# docker-compose.yml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://user:password@db:5432/rorschach
      - SECRET_KEY=${SECRET_KEY}
      - OLLAMA_API_URL=http://ollama:11434/api/generate
    depends_on:
      - db
      - ollama

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend

  db:
    image: postgres:15
    environment:
      - POSTGRES_DB=rorschach
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data

  ollama:
    image: ollama/ollama
    volumes:
      - ollama_data:/root/.ollama
    ports:
      - "11434:11434"

volumes:
  postgres_data:
  ollama_data:
```

### 4. Executar

```bash
docker-compose up -d
```

## ☁️ Deploy em Cloud Providers

### Heroku

**Backend:**
```bash
# Criar Procfile
echo "web: uvicorn main:app --host=0.0.0.0 --port=${PORT}" > backend/Procfile

# Deploy
cd backend
heroku create seu-app-backend
git push heroku main
```

**Frontend:**
```bash
# Build estático e deploy no Netlify ou Vercel
cd frontend
npm run build
# Upload da pasta dist/
```

### AWS (EC2)

1. Lance uma instância EC2 (Ubuntu recomendado)
2. Configure Security Groups (portas 80, 443, 8000)
3. Instale dependências:
```bash
sudo apt update
sudo apt install python3-pip nodejs npm nginx
```
4. Clone o repositório e configure
5. Use PM2 ou systemd para manter os processos rodando

### DigitalOcean

Similar ao AWS EC2. Use DigitalOcean App Platform para deploy mais simples.

## 🔧 Nginx Configuration

```nginx
# /etc/nginx/sites-available/rorschach
server {
    listen 80;
    server_name seu-dominio.com;

    # Frontend
    location / {
        root /var/www/rorschach/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## 🔒 SSL/HTTPS com Let's Encrypt

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d seu-dominio.com -d www.seu-dominio.com
```

## 📊 Monitoramento

### Logs

**Backend:**
```bash
# Usando systemd
sudo journalctl -u rorschach-backend -f
```

**Frontend:**
```bash
# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### Métricas

Considere usar:
- **Prometheus** + **Grafana** para métricas
- **Sentry** para rastreamento de erros
- **New Relic** para APM

## 🔄 CI/CD

### GitHub Actions

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2

      - name: Deploy Backend
        run: |
          # Seus comandos de deploy

      - name: Deploy Frontend
        run: |
          cd frontend
          npm ci
          npm run build
          # Deploy para S3, Netlify, etc.
```

## 🧪 Testes Antes do Deploy

```bash
# Backend
cd backend
pytest

# Frontend
cd frontend
npm test
npm run build  # Testar build
```

## 📝 Variáveis de Ambiente em Produção

Nunca commite arquivos `.env` no git. Use:

- **Heroku:** Config Vars
- **AWS:** Parameter Store ou Secrets Manager
- **Docker:** docker-compose.yml ou secrets do Swarm/Kubernetes

## 🔧 Manutenção

### Backup do Banco de Dados

```bash
# PostgreSQL
pg_dump -U user rorschach > backup_$(date +%Y%m%d).sql
```

### Atualização da Aplicação

```bash
git pull origin main
cd backend && pip install -r requirements.txt
cd ../frontend && npm install && npm run build
sudo systemctl restart rorschach-backend
sudo systemctl reload nginx
```

## 📞 Suporte

Para problemas de deploy, consulte:
- Logs da aplicação
- Documentação do provedor de cloud
- Issues no GitHub do projeto

---

**Lembre-se:** Sempre teste o deploy em um ambiente de staging antes de ir para produção!
