# Ativar publicações do Instagram na Vercel

O link para o Instagram permanece disponível quando a integração está desligada ou indisponível.

## Instagram

Crie ou use um app da Meta com Instagram API with Instagram Login. Autorize a conta profissional @boteco.bangu para leitura de mídia com a permissão `instagram_business_basic`. Nas variáveis de ambiente do projeto da Vercel, em Production, cadastre:

- `INSTAGRAM_USER_ID` — ID da conta profissional autorizada.
- `INSTAGRAM_ACCESS_TOKEN` — token de acesso da conta, como variável sensível.
- `INSTAGRAM_API_VERSION` — opcional. A integração usa `v27.0` por padrão.

Faça um novo deploy depois de configurar as variáveis. A home carrega até seis publicações quando a seção se aproxima da área visível. Cada miniatura leva ao post original. O token precisa ser renovado conforme a data de expiração emitida pela Meta.


[Documentação oficial da Meta](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/)
