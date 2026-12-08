# Grimório da Floresta — Ficha de Personagem RPG

Aplicação web imersiva de ficha de personagem de RPG com estética **Floresta Medieval Encantada**, autenticação (Jogador e Mestre de Jogo), Medalhão de Retrato serverless, recurso secundário flexível (**Mana** ou **Pontos de Habilidade**), **Tela do Mestre (`/gm`)** e sincronização em tempo real via SWR.

## Stack
- **Next.js 15 (App Router)** + **TypeScript (`strict: true`)**
- **Tailwind CSS** + Google Fonts (`Cinzel`, `Crimson Text`, `Inter`)
- **Prisma ORM** + **PostgreSQL** (pronto para Neon / Netlify DB / Supabase)
- **Autenticação** via JWT em cookie `HttpOnly` (`jose`) + `bcryptjs`
- **Sincronização em Tempo Real** serverless via `SWR` (polling inteligente com checagem de `updatedAt` e pausa durante edição)

---

## Deploy na Netlify

1. Suba esta pasta para um repositório Git (GitHub/GitLab/Bitbucket) e importe o projeto na Netlify — o arquivo `netlify.toml` já está configurado com `@netlify/plugin-nextjs` e Node 22.
   > **Atenção:** Projetos Next.js SSR com API Routes e Prisma devem ser publicados conectando o repositório Git (ou via `netlify deploy --build --prod` na CLI) para que a Netlify execute `npm install` (`postinstall: prisma generate`) e `npm run build`.
2. Configure as seguintes **Variáveis de Ambiente** em *Site configuration → Environment variables* (escopos **Builds** e **Functions**):
   - `DATABASE_URL`: String de conexão PostgreSQL do **Neon (Netlify DB)** ou **Supabase** (ex.: `postgresql://usuario:senha@host.neon.tech/neondb?sslmode=require&pgbouncer=true`)
   - `AUTH_SECRET`: Chave secreta longa e aleatória para assinatura da sessão JWT
   - `NEXTAUTH_URL`: URL pública do seu site na Netlify (ex.: `https://seu-grimorio.netlify.app`)
3. Aplique as migrações e o seed inicial no banco PostgreSQL remoto (uma única vez):
   ```bash
   npx prisma migrate deploy
   npx prisma db seed
   ```
4. Faça o deploy/redeploy na Netlify.

---

## Contas Semeadas (`prisma/seed.ts`)
- **Mestre de Jogo (GM):** `mestre@grimorio.rpg` / `mestre123`
- **Jogador (Eldarin — Mana):** `eldarin@grimorio.rpg` / `floresta123`
- **Jogador (Bram — Pontos de Habilidade):** `bram@grimorio.rpg` / `floresta123`

## Desenvolvimento Local
```bash
npm install
npx prisma dev -n grimorio   # inicia PostgreSQL local embutido (ou configure seu DATABASE_URL no .env)
npx prisma migrate dev
npx prisma db seed
npm run dev
```
