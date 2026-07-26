# SEMAC — Repositório de Artigos

MVP para submissão, persistência, consulta, visualização e download de artigos
acadêmicos em PDF da Semana Acadêmica da Universidade Estadual da Paraíba
(UEPB).

O fluxo implementado é:

```text
PDF multipart/form-data
→ validação no servidor
→ metadados + bytes em uma linha PostgreSQL
→ listagem server-side sem o binário
→ visualização/download por ID
```

Este é um MVP técnico. Ele **não está pronto para produção** sem as medidas
descritas em [Limitações e próximos passos](#limitações-e-próximos-passos).

## Stack

- Next.js 16 com App Router e runtime Node.js;
- React 19 e TypeScript estrito;
- Tailwind CSS 4 e componentes no padrão shadcn/ui;
- PostgreSQL no Neon com `pg`;
- Drizzle ORM e migrações versionadas;
- Zod para validação;
- Vitest para testes unitários e de integração.

## Pré-requisitos

- Node.js 20.9 ou superior (Node.js 22 recomendado);
- npm;
- projeto PostgreSQL no Neon;
- URL de conexão **pooled** do Neon.

## Instalação

```bash
npm install
cp .env.example .env.local
```

Edite `.env.local`:

```env
DATABASE_URL=postgresql://usuario:senha@host-pooler.neon.tech/banco?sslmode=require
MAX_PDF_SIZE_BYTES=2097152
NEXT_PUBLIC_MAX_PDF_SIZE_BYTES=2097152
```

`DATABASE_URL` é lida apenas no servidor. Nunca use `NEXT_PUBLIC_` para essa
variável. A variável pública de tamanho é opcional; atualmente a página recebe o
limite da configuração server-side, e o servidor continua sendo a fonte de
verdade.

## Configuração do Neon

Você pode conectar/criar o projeto e instalar as ferramentas auxiliares oficiais
com:

```bash
npx neon@latest init
```

Conclua o login solicitado pela CLI, escolha o projeto e copie a URL pooled para
`.env.local`. Alternativamente, crie o projeto no painel do Neon e copie a
connection string pooled manualmente.

Neste ambiente de implementação não havia `DATABASE_URL` nem sessão autenticada
do Neon. Por isso, nenhuma credencial foi inventada e a migração remota não foi
executada.

## Banco e migrações

A tabela `articles` guarda:

- UUID, título e nome seguro do arquivo;
- MIME, tamanho, SHA-256 e datas;
- PDF no campo PostgreSQL nativo `BYTEA`.

Para gerar uma nova migração após alterar o schema:

```bash
npm run db:generate
```

Para aplicar as migrações, exporte a mesma URL usada pela aplicação:

```bash
export DATABASE_URL='postgresql://...'
npm run db:migrate
```

O projeto já contém a migração inicial em
`drizzle/0000_typical_blazing_skull.sql`. `db:generate` produz arquivos
rastreáveis a partir do schema; `db:migrate` aplica somente as migrações ainda
pendentes. `drizzle-kit push` não é usado porque altera o banco diretamente sem
criar esse histórico.

Opcionalmente, inspecione o banco:

```bash
export DATABASE_URL='postgresql://...'
npm run db:studio
```

## Execução

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

Build de produção:

```bash
npm run build
npm start
```

## Estratégia de armazenamento

O MVP salva o `Buffer` recebido diretamente em `BYTEA`. O código da aplicação
não converte o PDF para Base64, Data URL, arquivo local ou estado em memória.
Metadados e bytes pertencem à mesma linha, portanto a inserção é atômica.

A listagem usa uma projeção explícita que não contém `pdf_data`. O binário é
consultado somente pelas rotas individuais:

- `POST /api/articles` — recebe título e arquivo;
- `GET /api/articles/:id/file` — responde PDF inline;
- `GET /api/articles/:id/download` — responde PDF como anexo.

O contrato `ArticleFileStorage` separa a aplicação da implementação
`PostgresArticleFileStorage`. Uma migração futura para Neon Object Storage ou S3
poderá preservar as rotas e a interface pública. Antes disso, será necessário
confirmar disponibilidade, região, limites e preços atuais do Neon; o Object
Storage não é usado neste MVP.

## Organização

```text
app/                         página e Route Handlers
components/articles/         formulário e listagem
components/ui/               componentes locais no padrão shadcn/ui
lib/articles/                tipos, schemas, serviço e repositório
lib/db/                      cliente e schema Drizzle
lib/files/                   validação PDF e headers seguros
lib/storage/                 contrato e adaptador BYTEA
drizzle/                     migrações SQL versionadas
tests/unit/                  regras puras
tests/integration/           round-trip real do BYTEA
```

Os papéis futuros estão modelados como `admin`, `advisor` e `student` em
`lib/articles/article.types.ts`. Isso é somente preparação de domínio. Não há
autenticação nem autorização falsa no cliente; a autorização futura deverá ser
validada no servidor a partir de uma sessão autenticada.

## Validação e testes

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Os testes unitários cobrem limite exato, excesso de um byte, arquivo vazio, MIME,
magic bytes `%PDF-`, título, nome seguro, `Content-Disposition` e formatação de
tamanho.

O teste de integração é ignorado automaticamente quando `DATABASE_URL` não está
no ambiente. Depois de aplicar a migração, execute:

```bash
export DATABASE_URL='postgresql://...'
npm run test:integration
```

Ele cria somente seu próprio registro, confirma que a projeção da listagem não
contém o binário, recupera o `BYTEA`, compara tamanho e SHA-256 e remove esse
mesmo registro ao final.

### Checklist manual

1. Inicie com `npm run dev` e abra a página.
2. Envie um PDF válido de até 2 MiB e confira a mensagem de sucesso.
3. Atualize com F5 e confirme que o artigo continua listado.
4. Clique em **Visualizar** e confirme a abertura do PDF em nova aba.
5. Clique em **Baixar** e abra o arquivo baixado.
6. Envie um arquivo não PDF renomeado para `.pdf`; ele deve ser rejeitado.
7. Tente um PDF maior que 2 MiB; ele deve ser rejeitado.

## Limite e capacidade

O padrão é `2 * 1024 * 1024` bytes (2 MiB) por PDF e pode ser reduzido por
configuração. Cem arquivos no limite representam aproximadamente 200 MiB apenas
em bytes brutos. O consumo real também inclui linhas, TOAST, índices, WAL,
manutenção e características do plano.

Monitore o uso no painel do Neon. Crescimento sustentado deve motivar a migração
para armazenamento de objetos. Confirme planos, limites e disponibilidade na
documentação atual antes de publicar. Não há recompressão manual dos PDFs.

## Limitações e próximos passos

Antes de produção, ainda são necessários:

- autenticação e autorização server-side por papel;
- rate limiting e proteção contra abuso;
- antivírus/análise de malware;
- trilha de auditoria;
- política de retenção;
- backup e restauração;
- adequação à LGPD e termos de submissão;
- validação dos limites reais do plano Neon;
- política de cache apropriada para documentos privados.

Pareceres, comentários, notificações, aprovação/rejeição, múltiplas versões e
painéis específicos dos três perfis estão deliberadamente fora deste MVP.
