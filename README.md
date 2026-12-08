# Testes de Performance com K6

Projeto de testes de performance para a API de e-commerce, desenvolvido com
[K6](https://k6.io).

## Sumário

1. [Objetivo](#objetivo)
2. [Estrutura do projeto](#estrutura-do-projeto)
3. [Testes](#testes)
4. [Conceitos do desafio](#conceitos-do-desafio)
5. [Pré-requisitos e configuração](#pré-requisitos-e-configuração)
6. [Execução](#execução)
7. [Bônus](#bônus)

## Objetivo

Exercitar conceitos de testes de performance com K6 em endpoints da
[API de e-commerce](https://github.com/tiagotaq/ecommerce_performance_lab_api),
incluindo diferentes modelos de carga, dados dinâmicos e critérios de
desempenho.

## Estrutura do projeto

```text
.
├── fixtures/
│   ├── products.json
│   └── usuario.json
├── helpers/
│   └── requests/
│       └── login.js
├── tests/│   
│   ├── post_products.js
│   └── post_register.js
└── utils/
    └── variables.js
```

## Testes

| Arquivo | Cenário |
|---|---|
| `tests/post_register.js` | Cadastra usuários em `POST /auth/register` usando ramp-up e ramp-down de VUs. |
| `tests/post_products.js` | Autentica e cadastra produtos em `POST /products` com taxa de chegada constante. |

## Conceitos do desafio

| Conceito | Aplicação no projeto |
|---|---|
| Ramp-up e ramp-down (`stages`) | `tests/post_register.js` configura o executor `ramping-vus`: sobe até 10 VUs em 5 segundos, mantém 10 VUs por 10 segundos e reduz até zero em 5 segundos. |
| Think Time (`sleep`) | `tests/post_register.js` e `tests/post_products.js` aguardam 1 segundo após cada requisição usando `sleep(1)`. |
| Checks | Os dois testes verificam o status esperado da resposta (201) e se a duração da requisição está abaixo de 400 ms. |
| Thresholds | `tests/post_register.js` define `http_req_duration: ['avg<400']` e `http_req_failed: ['rate<0.01']`. Assim, nesse teste, a duração média deve ficar abaixo de 400 ms e a taxa de requisições com falha abaixo de 1%. |
| Geração dinâmica de dados | `tests/post_register.js` usa Faker para gerar nome e e-mail. `tests/post_products.js` acrescenta ao nome do produto o ID do VU, a iteração e o timestamp para variar os cadastros. |
| Reaproveitamento de dados de outra request | `helpers/requests/login.js` autentica usando `fixtures/usuario.json` e extrai o token. `tests/post_products.js` chama `getToken()` em `setup()` e envia o token no header `Authorization: Bearer`. |
| Variáveis de ambiente | `utils/variables.js` lê `BASE_URL` por `__ENV.BASE_URL`; se a variável não for definida, usa `http://localhost:3000`. |
| Massa externa com `SharedArray` (Data Driven Test) | `tests/post_products.js` carrega `fixtures/products.json` em um `SharedArray` e usa os dados para montar o corpo da requisição. As credenciais do login ficam em `fixtures/usuario.json`. |
| Função `setup` | `tests/post_products.js` executa o login em `setup()` e retorna o token para as iterações do teste. |
| Métricas customizadas | `tests/post_products.js` cria e atualiza `Trend` (`post_products_duration`), `Counter` (`post_products_reqs`), `Rate` (`post_products_failed`) e `Gauge` (`post_products_last_body_failed`). |
| Modelo fechado de carga | `tests/post_register.js` usa `ramping-vus`, que controla a carga pelo número de usuários virtuais ativos. |
| Modelo aberto de carga | `tests/post_products.js` usa `constant-arrival-rate`, configurado para iniciar 10 iterações por segundo durante 20 segundos, com VUs pré-alocados e limite máximo de VUs. |
| Modularização | A configuração da URL está isolada em `utils/variables.js`; a chamada de autenticação está em `helpers/requests/login.js`; fixtures e cenários estão separados em seus diretórios. |

Os thresholds atualmente estão configurados em `post_register.js`; não são
aplicados ao cenário de `post_products.js`. Os checks de duração verificam
cada resposta individualmente, enquanto os thresholds avaliam métricas
agregadas ao longo da execução.

## Pré-requisitos e configuração

1. Instale o K6 e use uma distribuição compatível com a extensão
   `k6/x/faker`, utilizada para gerar dados dinâmicos nos testes.
2. Inicie a API de e-commerce. Por padrão, os testes esperam encontrá-la em
   `http://localhost:3000`.
3. Para apontar os testes a outro endereço, defina a variável `BASE_URL`.

No PowerShell, por exemplo:

```powershell
$env:BASE_URL = "http://localhost:3000"
```

## Execução

Execute os cenários separadamente:

```powershell
k6 run .\tests\post_register.js
k6 run .\tests\post_products.js
```

Execute os cenários gerando o dashboard:

```powershell
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=html-report.html k6 run ./tests/post_register.js
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=html-report.html k6 run ./tests/post_products.js
```

O K6 exibe os resultados e indica se os thresholds definidos para o cenário
de cadastro foram atendidos.

## Bônus

O projeto está configurado para usar a API de e-commerce indicada no desafio.
Para comprovar o bônus, é necessário executar testes nos endpoints e analisar
os resultados para identificar pelo menos dois endpoints com duração média
acima de 400 ms e/ou taxa de erros acima de 1%. Erros provocados por dados
inválidos enviados pelo próprio teste não contam para esse critério.

No estado atual, `tests/get_products.js` está vazio e ainda não há resultados
de execução registrados neste README. Portanto, a identificação de dois
endpoints que excedam os limites ainda precisa ser demonstrada com medições.
