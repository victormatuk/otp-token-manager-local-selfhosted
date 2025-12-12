# 🐳 Executando com Docker

## Opção 1: Docker Compose (Recomendado)

### Iniciar a aplicação
```bash
docker-compose up -d
```

### Ver logs
```bash
docker-compose logs -f
```

### Parar a aplicação
```bash
docker-compose down
```

### Parar e remover dados
```bash
docker-compose down -v
```

## Opção 2: Docker Run Manual

```bash
docker run -d \
  --name otp-manager \
  -p 5000:5000 \
  -v $(pwd):/app \
  -v otp-data:/app/data \
  -e DB_PATH=/app/data/otp_tokens.db \
  python:3.11-slim \
  bash -c "apt-get update && apt-get install -y libsqlcipher0 libsqlcipher-dev gcc python3-dev && pip install -r /app/requirements.txt && cd /app && python app.py"
```

## 📦 Volumes

- **Volume de dados**: `otp-data` armazena o banco criptografado
- **Volume de código**: `.:/app` monta o código da aplicação

## 🔐 Persistência de Dados

O banco de dados é salvo no volume `otp-data`, garantindo que seus tokens persistam mesmo após reiniciar o container.

## 🌐 Acesso

Após iniciar, acesse: **http://localhost:5000**

## 🔍 Comandos Úteis

```bash
# Ver status
docker-compose ps

# Reiniciar
docker-compose restart

# Ver logs em tempo real
docker-compose logs -f otp-manager

# Acessar shell do container
docker-compose exec otp-manager bash

# Fazer backup do banco
docker cp otp-manager:/app/data/otp_tokens.db ./backup.db
```

## 🛠️ Troubleshooting

### Porta já em uso
```bash
# Alterar porta no docker-compose.yml
ports:
  - "8080:5000"  # Usar porta 8080 em vez de 5000
```

### Permissões de volume
```bash
# Se houver erro de permissão
sudo chown -R $USER:$USER .
```

### Reinstalar dependências
```bash
docker-compose down
docker-compose up -d --force-recreate
```
