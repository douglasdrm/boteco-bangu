# Atualização do Happy Hour e da agenda

O horário e as ofertas do Happy Hour ficam em `index.html`, na seção de ID `happy-hour`. Ao mudar um horário, atualize o conteúdo visível e o atributo `datetime` do mesmo elemento. Os dois horários devem estar em ordem dentro do mesmo dia.

A programação semanal fica na lista de ID `agenda-list` em `index.html`. Cada apresentação tem identificador `data-show`, dia da semana em `data-weekday` (domingo é 0) e horário em `datetime`. Uma arte publicada pode ser indicada em `data-art` no item da lista.

Use `data/agenda.json` para alterações por data no horário de Brasília. O campo `id` identifica a recorrência a substituir ou cancelar. Para adicionar uma apresentação avulsa, dê a ela um identificador próprio e preencha título, artista e horário. Use uma entrada por combinação de data e identificador. Exemplos de formato, com datas ilustrativas:

```json
{
  "exceptions": [
    { "date": "2027-01-08", "id": "sexta-no-boteco", "artist": "Nome do substituto", "time": "20:00" },
    { "date": "2027-01-10", "id": "domingou-no-bangu", "cancelled": true },
    { "date": "2027-01-13", "id": "show-extra", "title": "Apresentação especial", "artist": "Nome do artista", "time": "19:00", "art": "/assets/img/agenda/show-extra.webp" }
  ]
}
```

As novas artes devem ser publicadas em `assets/img/`, com nome sem espaços. Ao trocar o artista sem informar uma nova arte, a arte da recorrência fica oculta naquela data.
