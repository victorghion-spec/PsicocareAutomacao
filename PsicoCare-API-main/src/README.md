## Banco de Dados

Arquivo de inicialização sugerido (execute no MySQL): `schema.sql`

Configure `.env` com:

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=senha
DB_NAME=psicocare
JWT_SECRET=supersecret
JWT_EXPIRES_IN=1d
PORT=3333
CHAVE_PIX=victor.ghion2@gmail.com
NODE_ENV=development
```

**Importante:** A chave PIX configurada é `victor.ghion2@gmail.com`. Em produção, certifique-se de que esta chave está corretamente configurada no seu arquivo `.env`.







