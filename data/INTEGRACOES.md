# Ativar publicações e avaliações na Vercel

Os links para o Instagram e o Perfil da Empresa no Google permanecem disponíveis quando uma integração está desligada ou indisponível.

## Instagram

Crie ou use um app da Meta com Instagram API with Instagram Login. Autorize a conta profissional @boteco.bangu para leitura de mídia com a permissão `instagram_business_basic`. Nas variáveis de ambiente do projeto da Vercel, em Production, cadastre:

- `INSTAGRAM_USER_ID` — ID da conta profissional autorizada.
- `INSTAGRAM_ACCESS_TOKEN` — token de acesso da conta, como variável sensível.
- `INSTAGRAM_API_VERSION` — opcional. A integração usa `v27.0` por padrão.

Faça um novo deploy depois de configurar as variáveis. A home carrega até seis publicações quando a seção se aproxima da área visível. Cada miniatura leva ao post original. O token precisa ser renovado conforme a data de expiração emitida pela Meta.

## Google Maps

No Google Cloud, habilite Places API (New) em um projeto com faturamento. Confirme o Place ID do perfil oficial do Boteco Bangu antes de configurá-lo. Restrinja a chave a Places API (New) e configure limites de uso e alertas de orçamento adequados ao projeto.

Na Vercel, em Production, cadastre:

- `GOOGLE_PLACES_API_KEY` — chave da API, como variável sensível.
- `GOOGLE_PLACES_PLACE_ID` — identificador da ficha oficial do restaurante.

Faça um novo deploy. Com as variáveis, o botão **Mostrar avaliações aqui** fica disponível. A consulta é feita somente ao clicar e usa Place Details (New) com reviews, da faixa Enterprise + Atmosphere. O Google pode fornecer até cinco avaliações. A resposta não é armazenada em cache. Perímetro de custos e limites devem ser configurados no Google Cloud antes da ativação.

Documentação oficial

- https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/
- https://developers.google.com/maps/documentation/places/web-service/place-details
- https://developers.google.com/maps/documentation/places/web-service/policies
- https://developers.google.com/maps/billing-and-pricing/pricing
