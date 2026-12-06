// Catalog of everything the dev container can install.
//
// Each tool may contribute to one or more install "buckets":
//   apt      - Ubuntu packages (installed in a single apt-get call)
//   aptSetup - shell lines run before apt install (extra repos / keys)
//   brew     - Homebrew formulae
//   npm      - global npm packages (installed with the nvm-managed Node LTS)
//   uv       - Python CLI tools installed with `uv tool install`
//   run      - shell lines run as their own RUN step (curl installers etc.)
//   copy     - [src, dest] pairs copied into the image
// `requires` pulls in other tool ids automatically.
// `default: true` marks tools selected when no saved config exists.

export const BASE_IMAGE = 'ubuntu:resolute-20261123'; // Ubuntu 26.04 LTS

// Always installed: the bare minimum for a usable shell.
export const CORE_APT = [
  'tzdata', 'git', 'curl', 'wget', 'ca-certificates', 'gnupg', 'apt-transport-https',
  'software-properties-common', 'bash-completion', 'build-essential', 'pkg-config',
  'unzip', 'zip', 'tar', 'xz-utils', 'jq', 'vim', 'less', 'procps', 'lsof', 'file',
  'dos2unix', 'openssh-client', 'locales', 'sudo',
];

// Cloud providers: their tools are chosen by the cloud question, not the tool list.
export const CLOUDS = [
  { id: 'aws', name: 'AWS', default: true, hint: 'aws cli, aws-vault, localstack cli' },
  { id: 'azure', name: 'Azure', default: true, hint: 'az cli' },
  { id: 'gcloud', name: 'Google Cloud', default: true, hint: 'gcloud cli' },
];

export const CATEGORIES = [
  { id: 'lang', name: 'Languages & runtimes' },
  { id: 'js', name: 'JavaScript tooling' },
  { id: 'ai', name: 'AI CLI tools' },
  { id: 'cloud', name: 'Infrastructure' },
  { id: 'vcs', name: 'Git hosting CLIs' },
  { id: 'db', name: 'Database clients' },
  { id: 'sec', name: 'Secrets & security' },
  { id: 'misc', name: 'Misc utilities' },
];

export const TOOLS = [
  // ---------------------------------------------------------------- internal
  {
    id: 'brew', name: 'Homebrew', category: null, hidden: true,
    run: [
      'touch /.dockerenv && NONINTERACTIVE=1 HAVE_SUDO_ACCESS=1 /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"',
    ],
    env: { PATH: '/home/linuxbrew/.linuxbrew/bin:/home/linuxbrew/.linuxbrew/sbin:${PATH}', HOMEBREW_NO_AUTO_UPDATE: '1' },
  },

  // --------------------------------------------------------------- languages
  {
    id: 'node', name: 'Node.js (latest LTS via nvm)', category: 'lang', default: true,
    run: [
      'curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/master/install.sh | PROFILE=/dev/null bash',
      'source $NVM_DIR/nvm.sh && nvm install --lts && nvm alias default "lts/*" && npm install -g npm@latest',
    ],
    env: { NVM_DIR: '/root/.nvm' },
  },
  { id: 'python', name: 'Python 3 + pip + venv', category: 'lang', default: true, apt: ['python3', 'python3-pip', 'python3-venv', 'python3-dev', 'pipx'] },
  {
    id: 'uv', name: 'uv (fast Python package/project manager)', category: 'lang', default: true,
    run: ['curl -LsSf https://astral.sh/uv/install.sh | sh'],
  },
  { id: 'go', name: 'Go (latest)', category: 'lang', default: true, requires: ['brew'], brew: ['go'] },
  {
    id: 'rust', name: 'Rust (rustup, stable)', category: 'lang', default: true,
    run: ['curl --proto "=https" --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y --profile default'],
  },
  { id: 'java', name: 'Java (OpenJDK 25) + Maven + Gradle', category: 'lang', apt: ['openjdk-25-jdk'], requires: ['brew'], brew: ['maven', 'gradle'] },
  { id: 'dotnet', name: '.NET SDK 10', category: 'lang', apt: ['dotnet-sdk-10.0'] },
  { id: 'ruby', name: 'Ruby', category: 'lang', apt: ['ruby-full'] },
  {
    id: 'php', name: 'PHP 8.5 + Composer + nginx + Xdebug', category: 'lang',
    apt: ['php', 'php-cli', 'php-fpm', 'php-common', 'php-pgsql', 'php-mysql', 'php-mbstring', 'php-xml',
      'php-bcmath', 'php-opcache', 'php-gd', 'php-soap', 'php-intl', 'php-curl', 'php-zip', 'php-xdebug', 'nginx', 'xdg-utils'],
    run: ['curl -fsSL https://getcomposer.org/installer | php -- --install-dir=/usr/local/bin --filename=composer'],
    copy: [['docker/php.d/20-xdebug.ini', '/etc/php/8.5/cli/conf.d/20-xdebug.ini'], ['docker/nginx.conf', '/etc/nginx/nginx.conf']],
  },
  { id: 'bun', name: 'Bun', category: 'lang', run: ['curl -fsSL https://bun.sh/install | bash'] },
  { id: 'deno', name: 'Deno', category: 'lang', run: ['curl -fsSL https://deno.land/install.sh | sh -s -- -y --no-modify-path'] },

  // ------------------------------------------------------------- JS tooling
  { id: 'yarn', name: 'Yarn', category: 'js', default: true, requires: ['node'], npm: ['yarn'] },
  { id: 'pnpm', name: 'pnpm', category: 'js', requires: ['node'], npm: ['pnpm'] },
  { id: 'nx', name: 'Nx', category: 'js', default: true, requires: ['node'], npm: ['nx'] },
  { id: 'typescript', name: 'TypeScript + tsx', category: 'js', requires: ['node'], npm: ['typescript', 'tsx'] },

  // ----------------------------------------------------------------- AI CLIs
  {
    id: 'claude', name: 'Claude Code (Anthropic)', category: 'ai', default: true,
    run: ['curl -fsSL https://claude.ai/install.sh | bash'],
  },
  { id: 'codex', name: 'Codex CLI (OpenAI)', category: 'ai', default: true, requires: ['node'], npm: ['@openai/codex'] },
  { id: 'gemini', name: 'Gemini CLI (Google)', category: 'ai', default: true, requires: ['node'], npm: ['@google/gemini-cli'] },
  { id: 'copilot', name: 'GitHub Copilot CLI', category: 'ai', default: true, requires: ['node'], npm: ['@github/copilot'] },
  { id: 'cursor', name: 'Cursor Agent CLI', category: 'ai', run: ['curl -fsS https://cursor.com/install | bash'] },
  { id: 'opencode', name: 'opencode', category: 'ai', requires: ['node'], npm: ['opencode-ai'] },
  { id: 'qwen', name: 'Qwen Code', category: 'ai', requires: ['node'], npm: ['@qwen-code/qwen-code'] },
  { id: 'crush', name: 'Crush (Charm)', category: 'ai', requires: ['node'], npm: ['@charmland/crush'] },
  { id: 'amp', name: 'Amp (Sourcegraph)', category: 'ai', requires: ['node'], npm: ['@sourcegraph/amp'] },
  { id: 'aider', name: 'Aider', category: 'ai', requires: ['uv'], uv: ['--python 3.12 aider-chat'] },
  { id: 'llm', name: 'llm (Simon Willison)', category: 'ai', requires: ['uv'], uv: ['llm'] },
  { id: 'ollama', name: 'Ollama (local models)', category: 'ai', run: ['curl -fsSL https://ollama.com/install.sh | sh'] },

  // ------------------------------------------------------------------- cloud
  { id: 'awscli', cloud: 'aws', name: 'AWS CLI', category: 'cloud', default: true, requires: ['brew'], brew: ['awscli'] },
  { id: 'aws-vault', cloud: 'aws', name: 'aws-vault', category: 'cloud', default: true, requires: ['brew'], brew: ['aws-vault'] },
  { id: 'localstack', cloud: 'aws', name: 'LocalStack CLI', category: 'cloud', default: true, requires: ['brew'], brew: ['localstack'] },
  {
    id: 'gcloud', cloud: 'gcloud', name: 'Google Cloud CLI', category: 'cloud', default: true, apt: ['google-cloud-cli'],
    aptSetup: [
      'curl -fsSL https://packages.cloud.google.com/apt/doc/apt-key.gpg | gpg --dearmor -o /usr/share/keyrings/cloud.google.gpg',
      'echo "deb [signed-by=/usr/share/keyrings/cloud.google.gpg] https://packages.cloud.google.com/apt cloud-sdk main" > /etc/apt/sources.list.d/google-cloud-sdk.list',
    ],
  },
  { id: 'az', cloud: 'azure', name: 'Azure CLI', category: 'cloud', default: true, requires: ['brew'], brew: ['azure-cli'] },
  { id: 'terraform', name: 'Terraform', category: 'cloud', default: true, requires: ['brew'], brew: ['hashicorp/tap/terraform'] },
  { id: 'opentofu', name: 'OpenTofu', category: 'cloud', requires: ['brew'], brew: ['opentofu'] },
  { id: 'vault', name: 'HashiCorp Vault', category: 'cloud', default: true, requires: ['brew'], brew: ['hashicorp/tap/vault'] },
  { id: 'kubernetes', name: 'kubectl + helm + k9s', category: 'cloud', requires: ['brew'], brew: ['kubernetes-cli', 'helm', 'k9s'] },
  { id: 'docker-cli', name: 'Docker CLI + compose (talk to host docker)', category: 'cloud', apt: ['docker.io', 'docker-compose-v2', 'docker-buildx'] },

  // --------------------------------------------------------------------- vcs
  { id: 'gh', name: 'GitHub CLI (gh)', category: 'vcs', default: true, requires: ['brew'], brew: ['gh'] },
  { id: 'glab', name: 'GitLab CLI (glab)', category: 'vcs', default: true, requires: ['brew'], brew: ['glab'] },

  // ---------------------------------------------------------------------- db
  { id: 'psql', name: 'PostgreSQL client', category: 'db', default: true, apt: ['postgresql-client'] },
  { id: 'mysql', name: 'MySQL client', category: 'db', default: true, apt: ['mysql-client'] },
  { id: 'redis-cli', name: 'redis-cli', category: 'db', default: true, apt: ['redis-tools'] },
  { id: 'mongosh', name: 'MongoDB shell (mongosh)', category: 'db', requires: ['brew'], brew: ['mongosh'] },
  { id: 'sqlite', name: 'SQLite', category: 'db', apt: ['sqlite3'] },

  // --------------------------------------------------------------------- sec
  { id: 'sops', name: 'sops', category: 'sec', default: true, requires: ['brew'], brew: ['sops'] },
  { id: 'age', name: 'age', category: 'sec', default: true, apt: ['age'] },
  { id: 'oathtool', name: 'oathtool (OTP codes)', category: 'sec', default: true, apt: ['oathtool'] },
  { id: 'pwgen', name: 'pwgen', category: 'sec', default: true, apt: ['pwgen'] },
  { id: 'snyk', name: 'Snyk CLI', category: 'sec', default: true, requires: ['node'], npm: ['snyk'] },

  // -------------------------------------------------------------------- misc
  { id: 'yq', name: 'yq (mikefarah)', category: 'misc', default: true, requires: ['brew'], brew: ['yq'] },
  { id: 'asdf', name: 'asdf version manager', category: 'misc', default: true, requires: ['brew'], brew: ['asdf'] },
  { id: 'man', name: 'man pages tooling (mandoc, groff)', category: 'misc', default: true, apt: ['mandoc', 'groff'] },
  {
    id: 'chrome', name: 'Google Chrome (headless browser testing)', category: 'misc', default: true,
    apt: ['google-chrome-stable'],
    aptSetup: [
      'curl -fsSL https://dl.google.com/linux/linux_signing_key.pub | gpg --dearmor -o /usr/share/keyrings/google-chrome.gpg',
      'echo "deb [arch=amd64 signed-by=/usr/share/keyrings/google-chrome.gpg] https://dl.google.com/linux/chrome/deb/ stable main" > /etc/apt/sources.list.d/google-chrome.list',
    ],
  },
  { id: 'modern-cli', name: 'ripgrep, fd, fzf, bat, htop, tmux', category: 'misc', apt: ['ripgrep', 'fd-find', 'fzf', 'bat', 'htop', 'tmux'] },
];

// docker-compose services the user can enable (via COMPOSE_PROFILES).
export const SERVICES = [
  { id: 'postgresql-db', name: 'PostgreSQL 19', default: true },
  { id: 'mysql-db', name: 'MySQL 26.10', default: false },
  { id: 'mongodb', name: 'MongoDB 9.0', default: false },
  { id: 'redis', name: 'Redis 8.12', default: true },
  { id: 'rabbitmq', name: 'RabbitMQ 4.4 (management)', default: false },
  { id: 'elasticsearch', name: 'Elasticsearch 9.5', default: false },
  { id: 'localstack', name: 'LocalStack (AWS emulator)', default: false },
  { id: 'metabase', name: 'Metabase (BI)', default: false },
];
