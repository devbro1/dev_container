# dev_container
A docker container meant for all development works a developer may need to do.

It includes a developer container that has all the commands a developer may need.

It includes a docker-compose.yml with all the services you mind need.

## Choose your tools

Pick exactly what goes into the container with the interactive configurator (Node 24+):

```bash
npm install
npm run configure                 # or: node scripts/configure.mjs
```

Use ↑/↓ to move, space to toggle (on a group header it toggles the whole group), enter to confirm.
It then asks which cloud providers you use (AWS, Azure, Google Cloud, zero or more), which
docker-compose services to run, and the git identity to bake into the image
(default `Pashmak Meow <pashmak.meow@example.com>`). It writes:

- `docker/dev.Dockerfile` – generated, don't edit by hand (change `scripts/catalog.mjs` instead)
- `.env` – `COMPOSE_PROFILES` (which services start) and `GIT_USER_NAME` / `GIT_USER_EMAIL`
- `dev-container.json` – your selection, used as the starting point next time

Non-interactive options:

```bash
node scripts/configure.mjs --list                      # all tool / cloud / service ids
node scripts/configure.mjs --defaults                  # default selection
node scripts/configure.mjs --all                       # everything
node scripts/configure.mjs --saved                     # regenerate from dev-container.json
node scripts/configure.mjs --tools=node,claude,gh --clouds=aws,gcloud --services=postgresql-db,redis
node scripts/configure.mjs --defaults --clouds=       # no cloud CLIs
node scripts/configure.mjs --dry-run                   # print the Dockerfile only
```

To add a tool, add an entry to `scripts/catalog.mjs` (apt / brew / npm / uv / shell installer).

## Available tools

| Group | Tools (* = default) |
|---|---|
| Languages | Node.js LTS via nvm*, Python 3*, uv*, Go*, Rust*, Java 25 + Maven + Gradle, .NET 10, Ruby, PHP 8.5 + Composer + nginx + Xdebug, Bun, Deno |
| JavaScript | yarn*, nx*, pnpm, TypeScript + tsx |
| AI CLIs | Claude Code*, Codex*, Gemini CLI*, GitHub Copilot CLI*, Cursor Agent, opencode, Qwen Code, Crush, Amp, Aider, llm, Ollama |
| Clouds | AWS* (aws cli, aws-vault, LocalStack cli), Azure* (az), Google Cloud* (gcloud) |
| Infrastructure | Terraform*, Vault*, OpenTofu, kubectl + helm + k9s, Docker CLI |
| Git hosting | gh*, glab* |
| DB clients | psql*, mysql*, redis-cli*, mongosh, sqlite |
| Secrets | sops*, age*, oathtool*, pwgen*, snyk* |
| Misc | yq*, asdf*, mandoc/groff*, Google Chrome*, ripgrep/fd/fzf/bat/htop/tmux |

Always installed: git, curl, wget, build-essential, jq, vim, zip/unzip, lsof, dos2unix, ssh client, …

Base image: Ubuntu 26.04 LTS. Tools installed via brew / nvm / rustup / npm / installers always get
the latest version at build time; rebuild with `--no-cache` to refresh.

## Services (docker-compose)

Service ids: `postgresql-db`*, `redis`*, `mysql-db`, `mongodb`, `rabbitmq`, `elasticsearch`, `localstack`, `metabase`.

PostgreSQL 19*, Redis 8.12*, MySQL 26.10, MongoDB 9.0, RabbitMQ 4.4, Elasticsearch 9.5, LocalStack, Metabase.
Only services listed in `COMPOSE_PROFILES` in `.env` start (the `development` container always does).

## How to start
```bash
npm install
npm run configure
docker compose up -d --build
docker compose exec development bash
```
