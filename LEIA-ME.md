# Agenda online — Barbearia Bruno

Site onde o cliente agenda corte/barba, vê os horários já ocupados e confirma pelo WhatsApp. O barbeiro tem um painel com senha.

## O que tem nesta pasta

| Arquivo | Para que serve |
|---|---|
| `public/config.js` | WhatsApp, endereço, Instagram, serviços, horários, feriados (os **preços** ficam no painel) |
| `public/index.html` | Site do cliente |
| `public/admin.html` | Painel do barbeiro |
| `netlify/` | Servidor gratuito do Netlify que guarda os agendamentos |
| `netlify.toml`, `package.json`, `package-lock.json` | Configuração do Netlify (não mexer) |
| `barbearia-agenda-netlify.zip` | Tudo junto, para a publicação rápida |

## Preços
Os preços **não ficam no código**. O site começa sem preço nenhum. Para mostrar:
abra `/admin.html` → card **Preços dos serviços** → digite o valor de cada serviço (em branco = não mostra) → marque **Mostrar preços no site** → **Salvar preços**. Muda na hora, sem publicar de novo e sem gastar créditos.

## Publicar no Netlify (grátis) — passo a passo

### Parte 1 — Colocar os arquivos no GitHub (uma vez só)
1. Entre em **github.com** e crie uma conta (grátis).
2. Clique no **+** no canto de cima → **New repository**.
3. Em *Repository name* escreva `barbearia-agenda`, marque **Private** e clique em **Create repository**.
4. Na tela seguinte, clique no link **uploading an existing file**.
5. Abra esta pasta no Windows Explorer, selecione **tudo dentro dela** (as pastas `public` e `netlify` e os arquivos `netlify.toml`, `package.json`, `package-lock.json`, `.gitignore`) e arraste para a página do GitHub.
6. Espere carregar e clique em **Commit changes**.

### Parte 2 — Publicar no Netlify
1. Entre em **app.netlify.com** e clique em **Sign up** → **GitHub** (entra com a conta que você acabou de criar).
2. Clique em **Add new project** → **Import an existing project** → **GitHub**.
3. Autorize o Netlify a ver seus repositórios, escolha `barbearia-agenda`.
4. Não mude nada na tela de configuração (o `netlify.toml` já cuida de tudo) e clique em **Deploy**.
5. Em 1–2 minutos aparece o endereço do site, algo como `https://nome-aleatorio.netlify.app`.
6. (Opcional) Para um nome melhor: **Project configuration → Change project name** → ex.: `barbeariabruno` → o site vira `https://barbeariabruno.netlify.app`.

### Parte 3 — Criar a senha do painel
1. No Netlify, dentro do projeto: **Project configuration → Environment variables → Add a variable → Add a single variable**.
2. **Key:** `ADMIN_PASSWORD`  **Value:** a senha que o barbeiro vai usar (mínimo 8 caracteres; misture letras e números).
3. Clique em **Create variable**.
4. Vá em **Deploys → Trigger deploy → Deploy project** e espere terminar (a senha só vale depois disso).

### Parte 4 — Conferir se está tudo funcionando
1. Abra `https://SEU-SITE.netlify.app/api/health`. Tem que aparecer `{"ok":true,"adminConfigured":true,...}`.
   - `adminConfigured:false` → a senha não foi criada ou tem menos de 8 caracteres (refaça a Parte 3).
   - Página de erro → o servidor não subiu; confira se a pasta `netlify` foi enviada ao GitHub.
2. Faça um agendamento de teste no site e depois cancele.
3. Abra `https://SEU-SITE.netlify.app/admin.html`, entre com a senha e veja o agendamento.

### Mudar alguma coisa depois
No GitHub, abra o arquivo (ex.: `public/config.js`), clique no **lápis**, edite e clique em **Commit changes**. O Netlify publica sozinho em cerca de 1 minuto.

> Atalho (não garantido): logado no Netlify, arrastar o `barbearia-agenda-netlify.zip` em **app.netlify.com/drop**. Se o teste da Parte 4 não der `ok`, use o caminho do GitHub.

## Painel do barbeiro (`/admin.html`)
- **Preços**: definir, mudar ou ocultar os preços do site.
- **Ver a agenda** de 1 ou 7 dias, com nome, serviço, telefone e observação. Botão de WhatsApp para falar com o cliente.
- **Cancelar** um agendamento (clique duas vezes para confirmar).
- **Bloquear horário**: toque num horário livre (ex.: compromisso). Toque de novo para liberar.
- **Marcar manual**: cliente que ligou ou chegou na hora. Escolha horário, serviço, nome e, se quiser, telefone.
- **Limpar o dia**: apaga todos os agendamentos e bloqueios daquele dia (clique duas vezes para confirmar).
- **Fechar o dia / Reabrir**: impede novos agendamentos naquele dia (folga, feriado) sem apagar os que já existem.

## Como funciona para o cliente
- Escolhe serviço → dia → horário livre (os ocupados aparecem riscados) → nome e WhatsApp.
- Na tela final só há duas opções: **Confirmar pelo WhatsApp** (abre a mensagem pronta para o barbeiro) ou **Cancelar** (apaga a reserva e libera o horário).
- Corte + Barba ocupa dois horários seguidos (60 min). Um telefone só pode ter 1 agendamento por dia.
- Nomes e telefones nunca aparecem no site público, só no painel.
- Se o servidor estiver fora do ar, o site envia o pedido direto pelo WhatsApp.
- Abrindo `public/index.html` direto no computador, roda em **modo demonstração** (dados só no seu navegador).

## Limites
- O plano grátis do Netlify tem cota mensal; uma barbearia usa pouco. Acompanhe em **Usage** no Netlify.
- Não há verificação por SMS: alguém pode reservar com número falso. Quem não confirmar no WhatsApp, o barbeiro cancela pelo painel.
