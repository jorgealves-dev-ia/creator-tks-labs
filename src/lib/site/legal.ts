/**
 * O texto dos Termos de uso e da Política de Privacidade (16/12/2026).
 *
 * Mora fora do `pt-BR.ts` porque não é texto de interface — é documento, com
 * seções e parágrafos — e porque precisa poder ser relido de uma vez só, por
 * quem for revisar. Fala do que o produto faz hoje e diz «quando você ligar»
 * para o que ainda vem (a conta do TikTok), sem prometer o que não existe.
 */

export type LegalSection = { title: string; paragraphs: string[] };
export type LegalDocument = { title: string; intro: string; sections: LegalSection[] };

export const TERMS: LegalDocument = {
  title: "Termos de uso",
  intro:
    "Estes termos valem para quem usa o Creator TKS Labs, um estúdio de criação de imagens e vídeos com inteligência artificial. Ao entrar no estúdio, você concorda com eles.",
  sections: [
    {
      title: "1. O serviço",
      paragraphs: [
        "O Creator TKS Labs é um canvas onde você liga cards (personagem, produto, cenário, texto) a blocos de geração, e modelos de inteligência artificial de terceiros criam imagens e vídeos a partir disso.",
        "O acesso ao serviço é por convite. Funcionalidades podem mudar, entrar ou sair sem aviso prévio.",
      ],
    },
    {
      title: "2. A sua conta",
      paragraphs: [
        "Você é responsável pelo acesso à sua conta e por tudo o que for feito com ela. Avise-nos se suspeitar de uso indevido.",
        "É preciso ter 18 anos ou mais para usar o serviço.",
      ],
    },
    {
      title: "3. Créditos (Sparks ⚡)",
      paragraphs: [
        "As gerações são pagas com créditos pré-pagos, os Sparks. O preço de cada geração aparece na tela antes do clique, e nenhuma geração começa sem ele.",
        "Cada cobrança e cada estorno ficam registrados no seu extrato. Se uma geração falhar, a tela mostra o que aconteceu.",
      ],
    },
    {
      title: "4. O que você cria",
      paragraphs: [
        "Você mantém os direitos sobre o que envia (fotos de produto, textos, referências) e pode usar livremente as imagens e os vídeos gerados, respeitando estes termos e os termos dos fornecedores dos modelos.",
        "Você declara ter o direito de usar o que envia. Não envie fotos de pessoas reais sem a autorização delas, nem material protegido de terceiros.",
      ],
    },
    {
      title: "5. Conteúdo não permitido",
      paragraphs: [
        "As personagens do Creator TKS Labs são 100% sintéticas. O serviço não faz troca de rosto (face swap) de pessoas reais e não pode ser usado para se passar por outra pessoa.",
        "Não é permitido criar conteúdo ilegal, sexual envolvendo menores, de ódio, de assédio, enganoso sobre produtos ou que viole as regras das plataformas onde ele for publicado.",
        "Ao publicar conteúdo gerado por IA, siga as regras de cada plataforma sobre a identificação de conteúdo feito com IA, inclusive as do TikTok e do TikTok Shop.",
      ],
    },
    {
      title: "6. Contas de redes sociais",
      paragraphs: [
        "Quando você ligar uma conta de rede social (como o TikTok) ao Creator TKS Labs, o serviço só envia o que você aprovou, para a conta que você escolheu. Na publicação direta, vão o vídeo, a legenda e as opções que você definiu. No rascunho, vai só o vídeo: ele chega à caixa de entrada do aplicativo da rede, e você escreve a legenda e publica por lá. Antes de publicar no TikTok, identifique o conteúdo realista criado por IA. Nada é publicado sozinho.",
        "Você pode desligar a conta a qualquer momento, no próprio Creator TKS Labs ou nas configurações da rede social. O uso dessas redes segue também os termos delas.",
        "Quando você usa um produto do TikTok Shop, a foto e os dados do anúncio são de quem vende. Use-os para divulgar aquele produto, seguindo as regras do TikTok Shop. A foto e o nome do produto passam pelo fornecedor de inteligência artificial que gera a imagem ou o vídeo.",
      ],
    },
    {
      title: "7. Limites",
      paragraphs: [
        "Os modelos de IA podem produzir resultados imprecisos ou diferentes do pedido. Confira tudo antes de publicar: a responsabilidade pelo que é publicado é de quem publica.",
        "O serviço é oferecido como está. Na medida permitida pela lei, não respondemos por perdas indiretas decorrentes do uso.",
      ],
    },
    {
      title: "8. Mudanças e encerramento",
      paragraphs: [
        "Podemos atualizar estes termos; a data no alto da página diz quando foi a última vez. Podemos suspender contas que violem estes termos.",
        "Você pode encerrar a sua conta quando quiser. A exclusão apaga os seus dados, como descreve a Política de Privacidade.",
      ],
    },
    {
      title: "9. Lei aplicável",
      paragraphs: ["Estes termos seguem as leis do Brasil, inclusive o Código de Defesa do Consumidor e a Lei Geral de Proteção de Dados (LGPD)."],
    },
  ],
};

export const PRIVACY: LegalDocument = {
  title: "Política de privacidade",
  intro:
    "Esta política explica quais dados o Creator TKS Labs trata, para quê, com quem eles são compartilhados e como você exerce os seus direitos, de acordo com a Lei Geral de Proteção de Dados (Lei 13.709/2018).",
  sections: [
    {
      title: "1. Dados que tratamos",
      paragraphs: [
        "Conta: o seu e-mail e os dados de acesso.",
        "Para limitar as tentativas de entrar, usamos o endereço IP e o e-mail digitado. Nos contadores guardamos códigos no lugar desses dados, a quantidade de tentativas e o prazo. Os códigos valem por 15 minutos. Tentativas posteriores fazem a limpeza dos vencidos, que podem ficar guardados até lá.",
        "Conteúdo: as fotos, os textos e as referências que você envia, as fichas de personagem que você cria e as imagens e os vídeos gerados.",
        "Uso e créditos: as gerações feitas, o custo de cada uma e o extrato dos seus Sparks.",
        "Contas ligadas: quando você ligar uma conta do TikTok, recebemos do TikTok o identificador da conta, o nome de exibição, o @ e a foto do perfil, e as chaves de acesso que o TikTok emite para publicar ou enviar rascunhos em seu nome. A foto aparece na janela de publicar: o seu navegador a busca direto no TikTok, que recebe os dados comuns de uma visita, como o endereço IP. Nós não a guardamos. Não recebemos a sua senha do TikTok. Quando você publica, guardamos qual foi o vídeo, a conta, a legenda, as opções, a hora, a situação do envio e o número que o TikTok dá a ele. Quando você envia um rascunho, guardamos qual foi o vídeo, a conta, a hora, a situação do envio e o número que o TikTok dá a ele. Esses registros ficam até o desligamento da conta do TikTok ser concluído.",
        "Conta de afiliado do TikTok Shop: quando você ligar a sua, recebemos do TikTok e guardamos o identificador de criador, o @, os acessos que você deu, o que a conta está liberada para fazer e as chaves de acesso. Guardamos também a conta de publicar ligada a ela, a hora da ligação e a da última leitura do perfil. Usamos isso para buscar produtos em seu nome. Não recebemos a sua senha. Os produtos da busca aparecem na tela e não ficam guardados. Quando você usa um produto, guardamos no seu projeto o número, o nome e a loja dele e, na sua galeria, uma cópia da foto, com o nome do produto. As fotos da lista o seu navegador busca direto no TikTok, que recebe os dados comuns de uma visita, como o endereço IP.",
      ],
    },
    {
      title: "2. Para que usamos",
      paragraphs: [
        "Para fazer o serviço funcionar: guardar o seu trabalho, gerar o que você pede, cobrar os créditos corretos e, quando você pedir, publicar na conta que você ligou ou enviar para ela um rascunho.",
        "Para manter a segurança do serviço e cumprir obrigações legais. Não vendemos os seus dados e não os usamos para publicidade.",
      ],
    },
    {
      title: "3. Com quem compartilhamos",
      paragraphs: [
        "Com fornecedores que operam o serviço por nós: hospedagem (Vercel), banco de dados e arquivos (Supabase) e os fornecedores dos modelos de IA que geram o que você pede (como fal.ai, Google, Anthropic, OpenAI e xAI). Eles recebem só o necessário para cada pedido.",
        "Com o TikTok, pela integração oficial dele: quando você publica, o vídeo, a legenda e as opções que você escolheu; quando você envia um rascunho, só o vídeo. Para entregar o vídeo, fazemos uma cópia dele, em armazenamento privado, quando você abre a janela de publicar. Ela é apagada depois do uso; a de um rascunho fica até sabermos que ele foi publicado ou falhou, ou até uma limpeza posterior; a que sobrar, como a de quem abriu e não publicou, pode ficar guardada até você abrir essa janela de novo mais tarde.",
        "Com o TikTok Shop, pela integração oficial dele: quando você abre a busca de produtos ou pesquisa nela, vão em nome da sua conta de afiliado as palavras que você digitou, se houver, e a ordem escolhida. A foto e o nome do produto que você usar vão aos fornecedores de inteligência artificial quando você pede uma imagem ou um vídeo com ele. Em «Ler a foto», vai só a foto.",
        "Alguns desses fornecedores ficam fora do Brasil; a transferência segue o que a LGPD exige.",
      ],
    },
    {
      title: "4. Por quanto tempo",
      paragraphs: [
        "Guardamos os dados enquanto a sua conta existir. Ao excluir a conta, os seus dados e arquivos são apagados, exceto o que a lei mande guardar por mais tempo.",
        "As chaves de acesso de uma conta do TikTok ligada para publicar são apagadas quando o desligamento é confirmado, pelo TikTok ou por você, e a exclusão é concluída. Sem confirmação, são apagadas em até 30 dias depois do seu pedido.",
        "As chaves da conta de afiliado são apagadas na hora em que você a desliga aqui, ou assim que o TikTok nos informa que você tirou todo o acesso por lá. Nesse segundo caso, os outros dados dessa conta ficam guardados até você desligá-la aqui.",
      ],
    },
    {
      title: "5. Segurança",
      paragraphs: [
        "Cada pessoa só enxerga os próprios dados, por regra do banco de dados. As chaves dos fornecedores ficam só no servidor e nunca vão para o navegador. Os arquivos ficam em armazenamento privado, acessível por endereço temporário.",
      ],
    },
    {
      title: "6. Cookies",
      paragraphs: ["Usamos apenas os cookies necessários: os que mantêm você conectado e até dois temporários, usados só enquanto você liga uma conta de publicar ou de afiliado. Cada um vale por 10 minutos, é apagado quando a ligação é concluída e, de qualquer forma, some do navegador em até 1 hora. Não usamos cookies de publicidade nem de rastreamento."],
    },
    {
      title: "7. Os seus direitos",
      paragraphs: [
        "Você pode pedir a confirmação de que tratamos os seus dados, o acesso a eles, a correção, a portabilidade, a exclusão e informações sobre o compartilhamento, além de revogar o consentimento, como prevê o artigo 18 da LGPD.",
        "Para isso, use o contato abaixo. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).",
      ],
    },
    {
      title: "8. Menores de idade",
      paragraphs: ["O serviço é para maiores de 18 anos. Não tratamos de propósito dados de menores."],
    },
    {
      title: "9. Mudanças",
      paragraphs: ["Podemos atualizar esta política; a data no alto da página diz quando foi a última vez."],
    },
  ],
};

/**
 * A política de segurança (16/12/2026). Nasceu do questionário de segurança do
 * TikTok Shop, que pede políticas **publicadas** de segurança, acesso,
 * classificação de dados e resposta a incidentes. Descreve só o que o sistema
 * já faz — as travas do banco, as chaves no servidor, o HTTPS — e dois
 * compromissos aprovados pelo dono no mesmo dia: avisar em até 72 horas se
 * houver vazamento (o TikTok Shop, em até 24: é a regra dele), e apagar os dados de quem desligar o app. O resumo em
 * inglês, no fim, existe para quem revisa de fora.
 */
export const SECURITY: LegalDocument = {
  title: "Segurança da informação",
  intro:
    "Esta política diz como o Creator TKS Labs protege os dados de quem usa o estúdio e das contas e lojas do TikTok ligadas a ele: onde os dados ficam, quem pode acessá-los e o que fazemos se algo der errado.",
  sections: [
    {
      title: "1. O programa de segurança",
      paragraphs: [
        "O responsável pela segurança e pela proteção de dados é o operador do serviço, indicado no fim desta página. Ele decide, revisa e aplica as regras abaixo, e as revê sempre que o sistema muda.",
        "O princípio é que a regra mora no sistema, não na memória de alguém: o acesso a cada dado é garantido por travas do banco de dados, e não por código que precise lembrar de cumpri-las.",
      ],
    },
    {
      title: "2. Onde os dados ficam",
      paragraphs: [
        "O banco de dados e os arquivos ficam no Brasil, em São Paulo (Supabase, sobre a AWS). O site roda em servidores da Vercel, também em São Paulo.",
        "Para gerar imagens e vídeos, o texto do pedido e as imagens de referência são enviados a fornecedores de inteligência artificial, que podem estar nos Estados Unidos. Dados de contas e de lojas do TikTok (autorizações, chaves de acesso, pedidos, vendas) não são enviados a esses fornecedores. A exceção é a foto e o nome do produto que você escolheu usar, que fazem parte do seu pedido.",
      ],
    },
    {
      title: "3. Controle de acesso",
      paragraphs: [
        "Acesso pelo princípio do privilégio mínimo: toda tabela do banco nasce fechada, e cada pessoa só enxerga os próprios dados, por regra do banco (Row Level Security). As chaves administrativas e as dos fornecedores ficam só no servidor e nunca chegam ao navegador.",
        "O acesso à produção é restrito ao operador, com verificação em duas etapas nas contas de infraestrutura e de código (Google, GitHub, Vercel e Supabase).",
      ],
    },
    {
      title: "4. Classificação e criptografia dos dados",
      paragraphs: [
        "Segredos do sistema (chaves dos fornecedores, segredos dos apps e chave que cifra as autorizações): só em variáveis de ambiente do servidor; nunca no código, em logs ou em respostas.",
        "Autorizações de contas do TikTok e de contas de afiliado do TikTok Shop (tokens de acesso): guardadas no banco cifradas pelo nosso servidor (AES-256-GCM), com a chave fora do banco. São abertas só no servidor, na hora do uso, e nunca vão para o navegador nem para os logs.",
        "Dados pessoais e de lojas (conta, e-mail, conteúdo criado, dados de pedidos): acessíveis só ao dono da conta, pelas regras do banco.",
        "Dados públicos: as páginas do site.",
        "Em trânsito, tudo viaja por HTTPS (TLS). Em repouso, o banco e os arquivos são criptografados pelo provedor de infraestrutura (AES-256).",
      ],
    },
    {
      title: "5. Operação do dia a dia",
      paragraphs: [
        "Os computadores da empresa usam antivírus com proteção em tempo real e atualização automática, bloqueio de tela e senhas fortes. As contas usam verificação em duas etapas.",
        "Avisos que chegam de fora (webhooks) só são aceitos com a assinatura do remetente conferida; sem ela, são recusados antes de tocar no banco.",
      ],
    },
    {
      title: "6. Vulnerabilidades",
      paragraphs: [
        "O repositório do código tem varredura de segredos e bloqueio de envio ligados, conferidos por um teste automático. As dependências ficam travadas num arquivo de versões e passam por auditoria quando entram. Os alertas de segurança do banco de dados são revisados.",
        "Uma chave que vaze é trocada na hora; apagar o vestígio não basta.",
      ],
    },
    {
      title: "7. Resposta a incidentes",
      paragraphs: [
        "O operador é o responsável por conter o incidente, investigar a causa e comunicar quem foi afetado. Qualquer pessoa pode relatar um problema pelo contato abaixo.",
        "Se suspeitarmos ou confirmarmos um vazamento que envolva dados de contas ou de lojas do TikTok, avisamos as pessoas afetadas (por e-mail) sem demora e em até 72 horas, o TikTok Shop (pelo Partner Center) em até 24 horas quando houver dado de loja ou de conta de afiliado, e a Autoridade Nacional de Proteção de Dados (ANPD) quando a lei exigir.",
        "Todo incidente ganha um registro por escrito: o que aconteceu, a causa e o que mudou para não se repetir.",
      ],
    },
    {
      title: "8. Fim da relação",
      paragraphs: [
        "Quando uma loja desliga o app, ou a relação termina, paramos de usar os tokens de acesso e os apagamos na hora, e apagamos os dados daquela loja em até 30 dias, exceto o que a lei mandar guardar.",
        "Quando você desliga uma conta do TikTok ligada para publicar, a publicação e o envio de rascunhos nela param e tentamos revogar a autorização no TikTok. A conta, as chaves de acesso e o histórico de publicações e de rascunhos enviados são apagados quando a revogação é confirmada, pelo TikTok ou por você (dizendo que cortou o acesso no aplicativo dele), e a exclusão é concluída. Até lá nenhum envio novo sai, os dados ficam guardados e dá para tentar desligar de novo. Se a confirmação não chegar, apagamos tudo isso mesmo assim, em até 30 dias depois do seu pedido, exceto o que a lei mandar guardar. Um vídeo que já estava a caminho quando você desligou ainda pode aparecer no TikTok, publicado ou como rascunho na caixa de entrada.",
        "Quando você desliga uma conta de afiliado, apagamos na hora a conta e as chaves de acesso. O TikTok Shop não oferece um jeito de cancelarmos a autorização por aqui: ela continua no TikTok até você tirá-la por lá. A conta de afiliado e a de publicar são autorizações separadas: desligar uma não desliga a outra. Os produtos que você já usou continuam no seu projeto, e a cópia da foto, na sua galeria.",
        "Quem apaga a conta tem os seus dados apagados junto, em cascata.",
      ],
    },
    {
      title: "Summary in English",
      paragraphs: [
        "Creator TKS Labs stores data in Brazil (Supabase on AWS São Paulo; Vercel, São Paulo region). Every database table is default-deny with Row Level Security, so each user only reads their own data; API keys and app secrets live only in server-side environment variables. TikTok account and TikTok Shop creator tokens are stored encrypted (AES-256-GCM) by our server, with the key kept outside the database. Data is encrypted in transit (TLS) and at rest (AES-256, by the infrastructure provider). Accounts use multi-factor authentication; endpoints run real-time antivirus.",
        "Vulnerability management: GitHub secret scanning and push protection, locked dependencies audited on entry, database security advisors, immediate rotation of any leaked key. Incident response: the operator owns containment, investigation and communication; when shop or creator account data is involved, TikTok Shop is notified within 24 hours; affected people are notified without undue delay and within 72 hours, and the ANPD when required. When a shop disconnects, its tokens are deleted immediately and its data is deleted within 30 days, unless the law requires retention. When a TikTok account linked for publishing is disconnected, publishing and draft uploads stop and we try to revoke the authorization with TikTok. The account, its tokens and its history of posts and drafts are deleted once the revocation is confirmed, by TikTok or by the user, and the deletion completes; until then no new video is sent and the data is kept. If no confirmation arrives, we delete it anyway within 30 days of the request, unless the law requires retention. A video already on its way when the account is disconnected may still appear on TikTok, either as a post or as a draft in the inbox. When a TikTok Shop creator account is disconnected, the account and its tokens are deleted immediately. TikTok Shop offers no way for us to cancel the authorization itself: it stays with TikTok until the creator removes it there.",
      ],
    },
  ],
};
