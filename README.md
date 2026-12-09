# Amigo Secreto 🎁

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)](https://developer.mozilla.org/pt-BR/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)](https://developer.mozilla.org/pt-BR/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript)
[![Ao vivo](https://img.shields.io/badge/Ao%20vivo-Ver%20o%20app-16a34a?style=for-the-badge)](https://friendsecret-xi.vercel.app/)

Aplicativo de amigo secreto (amigo oculto) para organizar a brincadeira de troca de presentes em família, entre amigos ou no trabalho.

> Projeto de estudo, feito para treinar e testar conhecimentos. Não é um serviço real.

🌐 **Ver o app ao vivo:** https://friendsecret-xi.vercel.app/

## O que o aplicativo faz

- **Login** — a pessoa entra com o nome e o nome do grupo (ex.: Família, Amigos do trabalho). Não precisa de senha.
- **Participantes** — adicionar e remover participantes, com avatar de iniciais. São necessários pelo menos 3 participantes para fazer o sorteio.
- **Sorteio** — sorteia um amigo secreto para cada participante. O sorteio garante que:
  - ninguém tira a si mesmo;
  - ninguém se repete;
  - todos tiram exatamente um amigo.
  
  O resultado é revelado só para cada pessoa: ela toca no próprio nome para ver quem tirou (e pode esconder de novo).
- **Bate-papo ao vivo** — sala de conversa do grupo, no estilo de um chat em tempo real: mensagens com nome, avatar e horário, lista de quem está online, indicador de digitação e painel de emojis.
- **Meu amigo secreto** — cartão com quem você tirou e espaço para anotar ideias de presente, salvas no navegador.

Os dados (grupo, participantes, sorteio, mensagens e ideias de presente) ficam salvos no navegador (`localStorage`).

## Tecnologias

- HTML, CSS e JavaScript puros, sem framework
- Fonte Poppins (Google Fonts)

## Como abrir

É só abrir o arquivo `index.html` no navegador. Não precisa instalar nada nem rodar servidor.

## Estrutura

```
index.html          — telas do aplicativo (login, participantes, sorteio, bate-papo, meu amigo)
assets/style.css    — visual festivo (verde, vermelho e dourado), responsivo
JS/script.js        — login, participantes, sorteio, chat e cartão do amigo secreto
```

## Sobre o bate-papo

O bate-papo é uma **demonstração local**: as mensagens ficam salvas neste navegador e as respostas dos outros participantes são simuladas, para mostrar como a sala funcionaria.

Para que pessoas em lugares diferentes conversem de verdade, seria preciso hospedar um servidor (por exemplo, um servidor Node.js com WebSocket, como o do projeto ChatWeb) e apontar o aplicativo para ele. Hospedagem estática (como a Vercel) serve só a parte visual — o servidor de mensagens não roda lá.

## Autor

**Alberto Silva Magalhães** — Desenvolvedor Front-end

- Portfólio: https://portfolio-nine-pi-waynj794ce.vercel.app/
- GitHub: https://github.com/Alberto2122
- LinkedIn: https://www.linkedin.com/in/alberto-magalhães-699870262
