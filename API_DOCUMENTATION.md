# API Documentation - Teste de Rorschach

Base URL: `http://localhost:8000`

## Autenticação

Todos os endpoints (exceto `/register` e `/token`) requerem autenticação via Bearer Token.

**Header:**
```
Authorization: Bearer <seu-token-jwt>
```

---

## Endpoints

### 1. Registro de Usuário

**POST** `/register`

Cria uma nova conta de usuário.

**Request Body:**
```json
{
  "email": "usuario@email.com",
  "password": "senha123"
}
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "email": "usuario@email.com",
  "profile": null
}
```

---

### 2. Login

**POST** `/token`

Autentica um usuário e retorna um token JWT.

**Request Body (form-data):**
```
username: usuario@email.com
password: senha123
```

**Response:** `200 OK`
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

---

### 3. Obter Usuário Atual

**GET** `/users/me`

Retorna informações do usuário autenticado.

**Response:** `200 OK`
```json
{
  "id": 1,
  "email": "usuario@email.com",
  "profile": {
    "id": 1,
    "name": "João Silva",
    "age": 25,
    "gender": "masculino",
    "education_level": "superior-completo",
    "occupation": "Desenvolvedor",
    "previous_therapy": false
  }
}
```

---

### 4. Criar/Atualizar Perfil

**POST** `/profile`

Cria ou atualiza o perfil do usuário.

**Request Body:**
```json
{
  "name": "João Silva",
  "age": 25,
  "gender": "masculino",
  "education_level": "superior-completo",
  "occupation": "Desenvolvedor",
  "previous_therapy": false
}
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "name": "João Silva",
  "age": 25,
  "gender": "masculino",
  "education_level": "superior-completo",
  "occupation": "Desenvolvedor",
  "previous_therapy": false
}
```

---

### 5. Obter Perfil

**GET** `/profile`

Retorna o perfil do usuário autenticado.

**Response:** `200 OK`
```json
{
  "id": 1,
  "name": "João Silva",
  "age": 25,
  "gender": "masculino",
  "education_level": "superior-completo",
  "occupation": "Desenvolvedor",
  "previous_therapy": false
}
```

---

### 6. Iniciar Teste

**POST** `/test/start`

Cria uma nova sessão de teste.

**Response:** `200 OK`
```json
{
  "id": 1,
  "created_at": "2024-01-15T10:30:00",
  "completed": false,
  "responses": []
}
```

---

### 7. Submeter Resposta

**POST** `/test/{session_id}/response`

Submete uma resposta para uma prancha do teste.

**Request Body:**
```json
{
  "card_number": 1,
  "response_text": "Vejo uma borboleta simétrica com asas grandes",
  "response_time": 45
}
```

**Response:** `200 OK`
```json
{
  "message": "Response submitted successfully",
  "response_id": 1
}
```

---

### 8. Completar Teste

**POST** `/test/{session_id}/complete`

Finaliza o teste e gera a análise usando IA.

**Response:** `200 OK`
```json
{
  "message": "Test completed successfully",
  "result_id": 1
}
```

---

### 9. Obter Resultado do Teste

**GET** `/test/{session_id}/result`

Retorna a análise completa do teste.

**Response:** `200 OK`
```json
{
  "id": 1,
  "analysis": "Análise detalhada das respostas...",
  "insights": "Principais insights identificados...",
  "recommendations": "Recomendações para desenvolvimento...",
  "created_at": "2024-01-15T10:45:00"
}
```

---

### 10. Listar Sessões de Teste

**GET** `/test/sessions`

Retorna todas as sessões de teste do usuário.

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "created_at": "2024-01-15T10:30:00",
    "completed": true,
    "responses": [...]
  },
  {
    "id": 2,
    "created_at": "2024-01-16T14:20:00",
    "completed": false,
    "responses": [...]
  }
]
```

---

### 11. Obter Dica da Prancha

**GET** `/card/{card_number}/hint`

Retorna uma dica sobre uma prancha específica (1-10).

**Response:** `200 OK`
```json
{
  "card_number": 1,
  "description": "Prancha I - Mancha simétrica preta no centro com detalhes laterais",
  "hint": "Observe a imagem e descreva o que você vê. Não há respostas certas ou erradas."
}
```

---

## Códigos de Erro

- `400` - Bad Request (dados inválidos)
- `401` - Unauthorized (não autenticado)
- `404` - Not Found (recurso não encontrado)
- `500` - Internal Server Error (erro no servidor)

## Documentação Interativa

A documentação interativa do Swagger está disponível em:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`
