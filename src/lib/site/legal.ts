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
        "O serviço está em fase de testes, com acesso por convite. Funcionalidades podem mudar, entrar ou sair sem aviso prévio enquanto durar essa fase.",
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
        "Quando você ligar uma conta de rede social (como o TikTok) ao Creator TKS Labs, o serviço só publica o que você aprovou, na conta que você escolheu, com a legenda e as opções que você definiu. Nada é publicado sozinho.",
        "Você pode desligar a conta a qualquer momento, no próprio Creator TKS Labs ou nas configurações da rede social. O uso dessas redes segue também os termos delas.",
      ],
    },
    {
      title: "7. Limites",
      paragraphs: [
        "Os modelos de IA podem produzir resultados imprecisos ou diferentes do pedido. Confira tudo antes de publicar: a responsabilidade pelo que é publicado é de quem publica.",
        "O serviço é oferecido como está, na fase de testes. Na medida permitida pela lei, não respondemos por perdas indiretas decorrentes do uso.",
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
        "Conteúdo: as fotos, os textos e as referências que você envia, as fichas de personagem que você cria e as imagens e os vídeos gerados.",
        "Uso e créditos: as gerações feitas, o custo de cada uma e o extrato dos seus Sparks.",
        "Contas ligadas: quando você ligar uma conta do TikTok, recebemos do TikTok o identificador da conta, o nome de exibição e a foto do perfil, e as chaves de acesso que o TikTok emite para publicar em seu nome. Não recebemos a sua senha do TikTok.",
      ],
    },
    {
      title: "2. Para que usamos",
      paragraphs: [
        "Para fazer o serviço funcionar: guardar o seu trabalho, gerar o que você pede, cobrar os créditos corretos e, quando você pedir, publicar na conta que você ligou.",
        "Para manter a segurança do serviço e cumprir obrigações legais. Não vendemos os seus dados e não os usamos para publicidade.",
      ],
    },
    {
      title: "3. Com quem compartilhamos",
      paragraphs: [
        "Com fornecedores que operam o serviço por nós: hospedagem (Vercel), banco de dados e arquivos (Supabase) e os fornecedores dos modelos de IA que geram o que você pede (como fal.ai, Google, Anthropic, OpenAI e xAI). Eles recebem só o necessário para cada pedido.",
        "Com o TikTok, quando você publica: o vídeo, a legenda e as opções que você escolheu, pela integração oficial do TikTok.",
        "Alguns desses fornecedores ficam fora do Brasil; a transferência segue o que a LGPD exige.",
      ],
    },
    {
      title: "4. Por quanto tempo",
      paragraphs: [
        "Guardamos os dados enquanto a sua conta existir. Ao excluir a conta, os seus dados e arquivos são apagados, exceto o que a lei mande guardar por mais tempo.",
        "As chaves de acesso de uma conta ligada são apagadas quando você desliga a conta.",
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
      paragraphs: ["Usamos apenas os cookies necessários para manter você conectado. Não usamos cookies de publicidade nem de rastreamento."],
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
