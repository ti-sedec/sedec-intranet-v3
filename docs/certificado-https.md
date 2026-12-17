# Certificado HTTPS (intranet.sedec.mt.gov.br)

Como o certificado do site é obtido e renovado, o incidente de 16/12/2026 e o que fazer se ele se repetir.

## Como o certificado é obtido

- O HTTPS é terminado pelo **Traefik** do Coolify (container `coolify-proxy`), não pelo nginx do repositório. O `docker-compose.coolify.yaml` não publica portas; o roteamento vem do campo "Domains" de cada serviço na UI do Coolify (frontend em `https://intranet.sedec.mt.gov.br`, backend em `https://intranet.sedec.mt.gov.br/backend`).
- O certificado é do **Let's Encrypt**, emitido pelo resolver `letsencrypt` do Traefik. Validade de 90 dias; o Traefik tenta renovar sozinho a partir de 30 dias antes do vencimento. Os certificados ficam em `/data/coolify/proxy/acme.json` no servidor.
- A aplicação é de acesso restrito à rede interna e a **porta 80 não é acessível a partir da internet**. Por isso o desafio **HTTP-01 não funciona** e o proxy usa o desafio **DNS-01 via Cloudflare**.
- A zona DNS `sedec.mt.gov.br` pertence à MTI (servidores `arara`, `dns2`, `dns3`.mt.gov.br), não à Cloudflare. A solução é uma **delegação por CNAME**, criada pelo chamado MTI **RITM0102686** (17/09/2026):

  ```
  _acme-challenge.intranet.sedec.mt.gov.br. 3600 IN CNAME _acme-challenge.intranet-sedec.sedec-dns-acme.online.
  ```

  A zona `sedec-dns-acme.online` está na Cloudflare, sob controle da SEDEC. Para renovar, o Traefik segue o CNAME e grava o registro TXT de validação nessa zona usando a API da Cloudflare. O Let's Encrypt lê o TXT por meio do CNAME.
- Configuração no Coolify (Servers > localhost > Proxy > Configuration):
  - variável `CF_DNS_API_TOKEN` no serviço `traefik` (token Cloudflare com permissão de editar DNS apenas na zona `sedec-dns-acme.online`);
  - argumentos `--certificatesresolvers.letsencrypt.acme.dnschallenge=true` e `...dnschallenge.provider=cloudflare`;
  - as linhas `httpchallenge` ficam **comentadas**.
- Não guarde o valor do token no repositório. Ele está apenas na config do proxy no Coolify.

## Incidente de 16/12/2026

**Sintoma:** Chrome exibia "Sua conexão não é particular" em `intranet.sedec.mt.gov.br`. O app estava saudável (HTTP 200); só o certificado expirou em 16/12/2026 20:01 UTC.

**Causa:** o registro CNAME `_acme-challenge` deixou de ser resolvido pelos servidores autoritativos públicos (`dns2` e `dns3` retornavam NXDOMAIN; serial da zona `2026121101`, de 11/12/2026). Sem o CNAME, o Traefik não achou a delegação, tentou criar o TXT na zona `sedec.mt.gov.br` da Cloudflare e falhou:

```
dns01: error presenting token: cloudflare: failed to find zone sedec.mt.gov.br.: zone could not be found
```

Não foi esclarecido por que o registro sumiu (suspeita: alteração ou restauração da zona em 11/12). Foi aberto novo pedido à MTI para restabelecê-lo e mantê-lo de forma permanente.

**Armadilha durante o diagnóstico:** a config do proxy foi trocada temporariamente para HTTP-01 por engano e depois revertida. O HTTP-01 falha com `Timeout during connect (likely firewall problem)` porque a porta 80 não é alcançável externamente. A config correta é a DNS-01 descrita acima.

**Resolução:** a MTI republicou o CNAME. Após confirmar a resolução em dns2, dns3, 8.8.8.8 e 1.1.1.1, o proxy foi reiniciado e o certificado foi emitido em 17/12/2026 (válido até 17/03/2027).

## O que fazer se o certificado vencer ou a renovação falhar de novo

1. **Veja a validade:**
   ```bash
   echo | openssl s_client -connect intranet.sedec.mt.gov.br:443 -servername intranet.sedec.mt.gov.br 2>/dev/null | openssl x509 -noout -issuer -dates
   ```
2. **Leia o erro** em Coolify > Servers > localhost > Proxy > Logs (ou `docker logs coolify-proxy 2>&1 | grep -i acme`). Procure `Error renewing ACME certificate`.
3. **Confira o CNAME nos DNS públicos** (precisa retornar `_acme-challenge.intranet-sedec.sedec-dns-acme.online.` nos três):
   ```bash
   dig +short @dns2.mt.gov.br CNAME _acme-challenge.intranet.sedec.mt.gov.br
   dig +short @dns3.mt.gov.br CNAME _acme-challenge.intranet.sedec.mt.gov.br
   dig +short @8.8.8.8 CNAME _acme-challenge.intranet.sedec.mt.gov.br
   ```
4. **Interprete o erro:**
   - `failed to find zone sedec.mt.gov.br` ou NXDOMAIN no passo 3: o CNAME sumiu ou não propagou. Abra chamado na MTI pedindo o restabelecimento (citar RITM0102686) e testes em `dns2`, `dns3` e `@8.8.8.8`, não apenas internos.
   - Erro de autenticação ou permissão da Cloudflare (`Invalid request headers`, `403`, `zone could not be found` para `sedec-dns-acme.online`): o `CF_DNS_API_TOKEN` expirou, foi revogado ou perdeu permissão. Gere um novo token na Cloudflare (Edit zone DNS, só na zona `sedec-dns-acme.online`), atualize na config do proxy e reinicie.
   - `Timeout during connect` em `/.well-known/acme-challenge/`: alguém voltou o proxy para HTTP-01. Restaure o DNS-01.
5. **Reinicie o proxy** (Coolify > Proxy > Restart Proxy, ou `POST /api/v1/servers/<uuid>/proxy/restart`). Ele tenta emitir de novo ao subir. Evite reiniciar repetidamente com o DNS ainda quebrado, por causa do limite de validações com falha do Let's Encrypt.
6. **Confirme** com o comando do passo 1: o emissor é Let's Encrypt e `notBefore` é a data atual.

Alternativas se a MTI não puder manter o CNAME: (a) liberar a entrada externa na porta 80 de `201.49.164.246` e voltar ao HTTP-01; ou (b) a TI do governo fornecer um certificado próprio, instalado no Traefik.

## Observações

- A API do Coolify não permite editar a config do proxy (`PATCH /servers/<uuid>/proxy` rejeita `configuration`). A edição é feita na UI.
- O Coolify não notifica falha de renovação de certificado. Vale monitorar a validade por fora, alertando com menos de 20 dias.
- Próxima renovação esperada: por volta de meados de fevereiro de 2027.
