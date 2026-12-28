# Plano — Blindagem para abrir como SaaS

> **Status: ✅ aprovado pelo dono em 24/12/2026.** Pedido dele no mesmo dia: o TKS vai funcionar como
> SaaS, com outros usuários, e precisa de proteção máxima no login, nos dados de cada um e contra prompt injection.
> **✅ B0 feita em 24/12/2026** (`b19702b`): bibliotecas em dia, cadastro novo fechado e imagem conferida pelos bytes.
> **A parte 1 da B1 ficou pronta em 26/12/2026** (§3). Seguem as partes 2 e 3, e a B2. O código de cada fase vai ao ar com um
> ok novo dele.
>
> **Como as pessoas vão entrar** (dono, 24/12/2026): assinam no site, pagam no checkout, e só com o pagamento confirmado o
> acesso ao estúdio é liberado. Não existe cadastro solto, nem depois de abrir.
>
> **A regra que sai daqui:** a primeira pessoa de fora só entra depois do portão da **B7**. Nenhuma fase gasta Spark.
>
> **Este arquivo é público, como o repositório.** Ele diz o que cada fase entrega e como se prova. O achado que ainda está
> aberto, com o lugar e o jeito de explorar, fica fora do repositório e só é citado aqui depois de corrigido.

---

## 1. O que já protege, conferido em 24/12/2026

| proteção | prova |
|---|---|
| Cada usuário só lê o que é dele | RLS ligado nas 27 tabelas; 0 registros cruzados em 4 consultas |
| Sem login, nada aparece | 10 tabelas testadas de fora: 9 recusadas, 1 com 0 linhas |
| Nenhum segredo no navegador | 0 em 13 arquivos públicos das páginas de entrada |
| Rota de API sem login é recusada | 401; e cada rota de geração confere o login de novo por dentro |
| Aviso falso da fal é recusado | sem assinatura, 401 |
| Preço e extrato | preço só do catálogo; extrato que não se edita nem se apaga |
| A IA não tem ferramentas | não busca endereço, não roda comando, não consulta o banco |

**O que isto não prova:** ninguém ainda atacou o sistema com duas contas reais lado a lado. É a prova central da B2.

## 2. As fases

| fase | entrega | prova | quem |
|---|---|---|---|
| **B0 · Agora** | Cadastro novo desligado enquanto só o dono usa; bibliotecas em dia; todo arquivo de usuário conferido pelos bytes antes de o servidor abri-lo | `npm audit` sem falha alta nem crítica; serviço de login respondendo «cadastro fechado»; arquivo disfarçado recusado | dono (o botão) e equipe |
| **B1 · Login** | Ver §3 | tentativas repetidas bloqueadas; respostas do login sem revelar quem tem conta; retorno do login só para dentro do site | equipe; ajustes do painel, dono |
| **B2 · Um não vê o outro** | Ver §4 | trava reexecutável com dois usuários, em toda tabela, função e pasta de arquivo | equipe |
| **B3 · Dinheiro e abuso** | Saldo **reservado** antes de chamar o provedor; limite por usuário em toda rota de IA e de envio; teto diário por conta e do sistema inteiro, com aviso ao dono | pedidos ao mesmo tempo nunca passam do saldo, e o recusado não custa | equipe |
| **B4 · IA** | Ver §5 | bateria de ataques guardada no repositório, rodada a cada mudança de instrução | equipe |
| **B5 · Site** | Política de scripts, permissões do navegador, proteção contra robôs e excesso de acesso na borda | cabeçalhos no ar; excesso de pedidos recebe 429; telas sem erro | equipe; ajustes do painel, dono |
| **B6 · Operar um SaaS** | Ver §6: bloqueio de conta e suporte. E: registro de ações sensíveis; aviso de comportamento estranho; excluir conta e baixar os próprios dados; restauração de backup ensaiada; o que fazer se vazar algo; termos e privacidade revistos | cada item executado uma vez, com o tempo medido | equipe e dono |
| **B7 · Portão** | O checklist de blindagem do cofre inteiro, com evidência, e um ataque completo com duas contas de teste | zero item crítico ou alto aberto | chat do aplicativo; dono decide abrir |

**Ordem:** B0 passa na frente de tudo. B1, B2 e B3 vêm antes de qualquer pessoa de fora. A T4a do TikTok segue em paralelo
depois da B0, e cada tabela nova dela já nasce com a regra da B2.

**Dinheiro (B3):** encosta em cobrança. A fase fica aberta até a metade do dono, com o pior caso escrito antes do clique.

## 3. B1 · Login

> **Em três partes** (26/12/2026). **Parte 1**, pronta: itens 1, 5 e 6, e os limites do 4. **Parte 2:** item 2; do 7, «sair de todos» e a senha pedida de novo.
> **Parte 3:** item 3, o desafio do 4 e os avisos do 7.

1. **Senha:** mínimo de 12 caracteres e máximo definido; senha que já vazou na internet recusada, por consulta gratuita (§7).
2. **Verificação em duas etapas** (aplicativo no celular): obrigatória para a conta dona, oferecida a todos.
3. **Conta criada só pelo servidor**; a pessoa define a senha por um link no e-mail dela, o que já confirma o endereço. O
   formulário «criar conta» sai da tela de login; «esqueci a senha», com link de uso único. *Reforçado pelo dono em 28/12, ao testar o
   login novo: «o nosso sistema ele vai ser uma assinatura, então não faz sentido a pessoa criar a conta aqui». Vai com a parte 3.*
4. **Contra robôs e tentativa e erro:** desafio invisível em entrar, cadastrar e recuperar; limite por endereço
   (20 em 15 minutos) e por e-mail naquele endereço (10 em 15 minutos): contar só o e-mail deixaria qualquer um trancar a dona
   para fora.
5. **Mensagem igual** quando a senha está errada e quando o e-mail não existe.
6. **Endereços de retorno** do login numa lista fechada, com prova.
   **Para reabrir o cadastro:** a mesma resposta para e-mail novo, já usado e pendente, conferida com o serviço de verdade.
7. **Sessões:** «sair de todos os aparelhos»; senha pedida de novo para trocar e-mail, trocar senha, ligar conta social ou
   excluir a conta; aviso por e-mail quando algo disso acontece.

## 4. B2 · Um não vê o outro

O modelo segue como está: **uma pessoa, uma conta, tudo preso ao dono**; os «Clientes» são pastas de trabalho dessa pessoa.
Equipe dentro de uma conta (agência com funcionários) é outra etapa e muda o modelo; não entra aqui.

1. **Segunda camada no banco:** além do RLS, cada tabela concede só o que a tela usa.
2. **Toda função que recebe um identificador confere o dono dele**, com prova na trava do item 6.
3. **Chamada direta às funções do banco, fora das telas**, entra na mesma prova.
4. **Endereços de provedor** seguem uma lista fechada, com prova.
5. **Arquivos:** lista de tipos aceitos e tamanho por balde; endereço temporário só para o dono.
6. **`supabase/travas/dois-usuarios.sql`:** cria A e B, tenta ler, criar, alterar e apagar o que é do outro em todas as
   tabelas, funções e baldes, e desfaz tudo. Tabela nova sem cobertura deixa a trava vermelha. Roda no banco de ensaio.

## 5. B4 · IA e prompt injection

O estrago possível já é pequeno, porque a IA não tem ferramentas. O que entra é o resto da defesa:

- texto e foto de usuário vão marcados como **dado**, separados das instruções da casa;
- toda resposta da IA é conferida contra um formato antes de ser usada, e nunca vira código na tela;
- instrução da casa tratada como pública: nenhum segredo nem dado de outro usuário dentro dela;
- cache de tradução e histórico nunca compartilhados entre contas;
- bateria com os ataques conhecidos: «ignore as instruções», ordem escondida em foto, em texto colado e em página de produto.

## 6. B6 · Conta bloqueada, conta excluída e suporte

Acréscimo do dono, em 24/12/2026. **Comportamento estranho bloqueia; nunca apaga.**

1. **Bloqueio:** a pessoa não entra, não gera e não publica; as sessões abertas caem. Clientes, imagens, saldo e extrato ficam
   intactos. O bloqueio é conferido no servidor, em toda ação, e não só na tela.
2. **A tela de conta bloqueada** diz que o acesso está suspenso, sem revelar o que disparou, e mostra **Falar com o suporte**, que
   abre o WhatsApp. Funciona sem login.
3. **Quem bloqueia:** o sistema suspende quando passa de um limite definido na B3; o dono bloqueia e desbloqueia. Todo bloqueio
   grava quando, por quê e por quem, e avisa o dono.
4. **Excluir a conta** é só a pedido da própria pessoa, com a senha de novo. Antes de confirmar, a tela mostra o que será apagado
   e o contato do suporte; depois, o contato segue na tela final e no e-mail de confirmação.
5. **O suporte nunca pede senha nem código**, e a tela diz isso. Pelo WhatsApp, ninguém é desbloqueado nem tem o e-mail trocado
   sem provar que é o dono da conta, pelo e-mail cadastrado.
6. **O número do WhatsApp** é um só, num lugar só do código, definido pelo dono.

**Prova:** conta bloqueada tenta entrar, gerar e publicar, pela tela e direto no servidor: 0 passam; desbloqueada, tudo volta como estava.

## 7. O que é do dono

| o quê | onde | quando |
|---|---|---|
| Desligar o cadastro novo | painel do Supabase | ✅ feito em 24/12/2026, e fica desligado |
| Ligar senha mínima e desafio contra robôs | painel do Supabase | B1, com passo a passo |
| Cadastrar a verificação em duas etapas | no TKS, com o celular | B1 |
| Regras de borda da Vercel | painel da Vercel; o plano gratuito aceita 3 regras, uma delas de limite de pedidos | B5 |
| Número do WhatsApp do suporte | dizer no chat | antes da B6 |
| Revisão de termos e privacidade por advogado | fora do sistema | B6 |

### Custo zero

Regra do dono, em 24/12/2026: **toda proteção deste plano usa código nosso ou recurso gratuito.** O que só existir pago fica de fora até
ele decidir, e nenhum plano pago é ligado sem o ok dele. Conferido nas páginas dos serviços no mesmo dia:

| proteção | como sai de graça | limite |
|---|---|---|
| Senha vazada | consulta do nosso servidor ao Pwned Passwords, que recebe só um pedaço embaralhado da senha; a opção pronta do Supabase é paga | sem chave |
| Verificação em duas etapas por aplicativo | recurso do Supabase; por SMS é pago, e não será usado | — |
| Desafio contra robôs | Cloudflare Turnstile, plano gratuito | 20 formulários |
| Excesso de pedidos na borda | 1 regra de limite da Vercel | 1 milhão de pedidos aceitos por mês |
| Limite por pessoa, bloqueio de conta, registros, avisos | código e banco nossos | — |
| Suporte | link de WhatsApp | — |
| Backup | rotina nossa: o plano gratuito do Supabase não oferece backup para baixar | a desenhar na B6 |

**O que o custo zero não cobre, e trava a B7:** a Vercel só permite o plano gratuito para uso «personal or non-commercial»
([termos](https://vercel.com/legal/terms), §4). Antes da primeira assinatura cobrada, o site precisa do plano Pro, a partir de US$ 20 por mês, ou de
outra hospedagem. É custo de hospedagem, não de segurança, e quem decide é o dono, no plano da assinatura. O Supabase gratuito
serve para começar, mas pausa o projeto depois de 7 dias com pouco uso.

## 8. TikTok

O vídeo de demonstração e o pedido de revisão **não dependem de abrir o TKS a outras pessoas**. Se o revisor precisar entrar, usa uma conta
de teste criada pelo dono, sem saldo real. Dizer no pedido que o TKS será aberto a outros criadores passou a ser verdade em
24/12/2026. Antes de abrir: renovação e corte automático do acesso, no lugar da conferência semanal feita à mão. E três pontos da publicação se
reabrem: o espaço das cópias, o limite de aberturas e a retomada depois de recarregar ([`plano-tiktok-contas.md`](plano-tiktok-contas.md) §8).

## 9. Fora daqui

**Assinatura e checkout ganham plano próprio**, antes da B7: o aviso de pagamento com a origem conferida e sem contar duas
vezes, a conta criada ou reativada por ele, e o que acontece quando a pessoa cancela, atrasa ou pede reembolso.

Também ficam fora: equipe dentro de uma conta, login pelo Google e aplicativo de celular. Cada um
traz os próprios riscos e ganha plano próprio.
