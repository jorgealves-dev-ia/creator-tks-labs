/**
 * Every user-facing string lives here. Identifiers stay in English, copy stays
 * in pt-BR — see the code conventions in CLAUDE.md.
 */
/**
 * Um número de Sparks como quem lê escreve: 1.260, e não 1260.
 *
 * Vive aqui e não em `lib/sparks` porque é decisão de **texto**, não de dinheiro
 * — o valor continua sendo inteiro em toda conta. E vive numa função só porque
 * dois portões a centímetros um do outro mostrando "6250" e "6.250" seriam a
 * mesma carteira com duas caras na mesma tela.
 */
function sparks(n: number): string {
  return n.toLocaleString("pt-BR");
}

/** O nome do bloco novo mora só aqui: trocar aqui troca em toda a tela. */
const CLIP_BLOCK = "Criar um vídeo";

export const t = {
  app: {
    name: "Creator TKS Labs",
    tagline: "Estúdio de criação com IA",
  },

  /** O site público: a página inicial, os Termos e a Privacidade (16/12/2026). */
  site: {
    navLabel: "Navegação do site",
    nav: {
      howItWorks: "Como funciona",
      terms: "Termos de uso",
      privacy: "Privacidade",
      security: "Segurança",
      about: "Sobre",
      signIn: "Entrar",
    },
    footer: {
      tagline: "Do produto ao vídeo que vende.",
      linksLabel: "Links do rodapé",
      operatedBy: "Operado por",
    },
    hero: {
      eyebrow: "Estúdio de vídeo com IA para TikTok Shop",
      title: "Do produto ao vídeo que vende.",
      lead:
        "Ligue a sua personagem, o produto e o cenário. O Creator TKS Labs monta a cena, gera o vídeo e deixa tudo à vista no canvas — com o preço dito antes do clique.",
      primary: "Entrar no estúdio",
      secondary: "Ver como funciona",
      operatedBy: "Um produto de",
    },
    demo: {
      label: "Um fluxo no canvas: três cards ligados ao bloco Gerar Vídeo",
      person: "Personagem",
      personMeta: "O mesmo rosto em toda cena",
      product: "Produto",
      productMeta: "Frente e costas no mesmo vídeo",
      scene: "Cenário",
      sceneMeta: "O lugar, nunca as pessoas da foto",
      generator: "Gerar Vídeo",
      ready: "Pronto para gerar",
      queued: "Na fila",
      generating: "Gerando",
      fetching: "Trazendo o arquivo",
      done: "Pronto",
      ports: {
        start: "imagem de partida",
        person: "personagem",
        product: "produto",
        scene: "cenário",
        text: "texto e fala",
      },
      prompt: "Ela gira devagar mostrando a blusa e sorri para a câmera.",
      model: "Kling 3.0",
      button: "Gerar · 470 ⚡",
      result: "Resultado",
    },
    how: {
      title: "Como funciona",
      lead: "Cada card tem uma porta com nome. O fio diz ao motor o que é cada coisa — e a altura da porta, a ordem em que ele lê.",
      steps: [
        {
          title: "Ligue o que entra",
          text: "Personagem, produto com frente e costas, cenário, movimento e fala. Cada um encaixa na sua porta, na cor dele.",
        },
        {
          title: "Escolha o estilo e o motor",
          text: "POV, provador, unboxing, sem rosto. O modelo, a duração e o formato numa linha só, e o preço exato no botão.",
        },
        {
          title: "Veja tudo à vista",
          text: "O vídeo aparece no bloco e numa coluna ao lado, que se arruma sozinha. Arraste o que quiser: ele fica onde você pôs.",
        },
      ],
    },
    features: {
      title: "Feito para quem vende em vídeo",
      items: [
        { title: "Personagem consistente", text: "Uma ficha de personagem 100% sintética, com o mesmo rosto em toda cena." },
        { title: "Produto que é o produto", text: "As fotos entram como referência, com frente, costas e lado marcados." },
        { title: "Estilos de TikTok", text: "Receitas prontas de vídeo que vende, com ajustes de marcar." },
        { title: "Preço antes do clique", text: "Créditos pré-pagos. Nenhuma geração começa sem o valor dito na tela." },
        { title: "Publicar no TikTok", text: "Ligue a sua conta e publique o vídeo que você aprovou, sem sair do estúdio." },
        { title: "Do jeito do seu fluxo", text: "Canvas livre para quem quer montar, e um estúdio simples para quem quer só criar." },
      ],
    },
    cta: {
      title: "O acesso ao estúdio é por convite.",
      text: "Quem já tem conta entra com e-mail e senha.",
      button: "Entrar",
    },
    legal: {
      updated: "Atualizado em",
      operatorPending:
        "Os dados do responsável (razão social, CNPJ e e-mail de contato) estão em atualização e aparecem aqui em breve.",
      operator: "O Creator TKS Labs é operado por",
      contact: "Contato:",
    },
  },

  auth: {
    signInTitle: "Entrar no estúdio",
    signInSubtitle: "Use seu e-mail e senha para continuar.",
    emailLabel: "E-mail",
    emailPlaceholder: "voce@exemplo.com",
    passwordLabel: "Senha",
    signInPasswordPlaceholder: "Sua senha",
    signInAction: "Entrar",
    submitting: "Aguarde…",
    signOut: "Sair",
    /** For screen readers only: the button says «Aguarde…» to whoever sees it. */
    sending: "Enviando…",
    /** For screen readers only, when the fields carry their own messages. */
    checkField: "Confira o campo marcado.",
    errors: {
      invalidEmail: "Digite um e-mail válido.",
      /** One sentence for wrong password, unknown e-mail and unconfirmed e-mail. */
      credentials: "E-mail ou senha não conferem.",
      /** Without minutes when the «wait» comes from the login service, which does not say how long. */
      limited: (minutes?: number) =>
        minutes === undefined
          ? "Muitas tentativas. Aguarde um pouco e tente de novo."
          : `Muitas tentativas. Tente de novo em ${minutes === 1 ? "1 minuto" : `${minutes} minutos`}.`,
      unavailable: "Não foi possível concluir agora. Tente de novo em instantes.",
      confirmationFailed: "Não foi possível confirmar o e-mail. Confira se abriu o link mais recente.",
    },
  },

  /**
   * O vestíbulo — a tela que recebe depois do login (Ciclo Dashboard).
   *
   * O vazio e o nome do botão "Novo projeto" **não** moram aqui: são os mesmos
   * de `studio`, porque são a mesma situação e a mesma ação vistas de outra
   * tela. Repetir a frase seria criar duas que vão divergir.
   */
  dashboard: {
    title: "Seus projetos",
    subtitle: "Os usados por último aparecem primeiro.",
    openHint: "Abrir no canvas",
    /** A chama do canvas, que agora é o caminho de volta. */
    backHint: "Voltar para os seus projetos",

    nav: {
      label: "Seções do estúdio",
      projects: "Projetos",
      gallery: "Galeria",
      account: "Conta",
    },

    /**
     * A Conta — saldo e extrato, só leitura.
     *
     * Não há recarga nem pagamento aqui, e a ausência é a verdade do produto:
     * não existe billing ainda. Uma tela que mostra o saldo e oferece "comprar
     * mais" sem ter para onde levar o clique é pior do que uma que só informa.
     */
    account: {
      title: "Sua conta",
      subtitle: "Seu saldo e tudo que já foi cobrado.",
      balanceLabel: "Saldo disponível",
      /** O mesmo número em reais, para o Spark não virar moeda de brinquedo. */
      balanceInBRL: "equivalente a",
      statementTitle: "Extrato",
      statementSubtitle: "Mais recente primeiro. O registro é definitivo — nada aqui é editado.",
      colDate: "Data",
      colDescription: "Descrição",
      colAmount: "Valor",
      noDescription: "Sem descrição",
      loadMore: "Carregar mais",
      loading: "Carregando…",
      emptyTitle: "Nenhuma movimentação ainda",
      emptyBody: "Quando você gerar a primeira imagem, a cobrança aparece aqui.",

      /** O que cada tipo de linha é, em português. */
      kinds: {
        deposit: "Crédito",
        debit: "Cobrança",
        refund: "Estorno",
        adjustment: "Ajuste",
      },
    },

    /**
     * A Galeria geral — tudo que o usuário já gerou, de todos os projetos.
     *
     * Diferente de `generation.gallery`, que é a Galeria **do projeto** aberto
     * no canvas. As duas mostram miniaturas e param aí: uma responde "o que este
     * projeto produziu", a outra "o que eu já fiz". O selo de origem só existe
     * nesta, porque só aqui a pergunta faz sentido.
     */
    gallery: {
      title: "Sua galeria",
      subtitle: "Tudo que você já gerou, de todos os projetos.",
      openHint: "Ampliar",
      untitled: "Sem título",
      loadMore: "Carregar mais",
      loading: "Carregando…",
      emptyTitle: "Nada gerado ainda",
      emptyBody:
        "Abra um projeto e gere a primeira imagem.",
      /**
       * "arquivos", e não "imagens" — 04/09/2026.
       *
       * A galeria passou a listar `assets` em vez de `generations`, e com isso
       * entraram **vídeos**: os clipes de cena e o filme montado. Um rodapé que
       * diz *"8 imagens"* embaixo de uma grade com cinco vídeos conta o número
       * certo e dá o nome errado — e o rodapé é justamente onde a casa já foi
       * mordida duas vezes na prateleira.
       *
       * "Arquivos" cobre os dois sem precisar contar por tipo, que seria uma
       * frase mais longa para dizer a mesma coisa.
       */
      countSuffix: "arquivos",
      countOne: "arquivo",

      /**
       * O selo do canto, no que não tem projeto.
       *
       * "folha canônica" é a identidade de uma personagem, gerada no editor dela
       * e sem projeto desde sempre. "sem projeto" cobre os dois outros casos, que
       * o selo não distingue: a imagem enviada, que nasce sem um, e o trabalho de
       * canvas cujo projeto foi excluído (`ON DELETE SET NULL`).
       */
      origin: {
        canonical: "folha canônica",
        orphan: "sem projeto",
      },
    },

    /**
     * O cartão de projeto.
     *
     * "Ainda sem imagens" e não "sem imagens": o advérbio é a diferença entre
     * relatar um vazio e prometer que ele passa. Um projeto recém-criado está
     * certo de estar vazio, e a tela não deveria fazer isso parecer defeito.
     */
    card: {
      noCover: "Ainda sem imagens",
      characterOne: "personagem",
      characterMany: "personagens",
      imageOne: "imagem",
      imageMany: "imagens",
      videoOne: "vídeo",
      videoMany: "vídeos",
      lastActivity: "Última atividade",
      rename: "Renomear projeto",
      renameHint: "Enter salva, Esc cancela",

      /**
       * A exclusão, com as duas metades — o mesmo formato do diálogo da
       * personagem (`characterSheet.archive`), e pelo mesmo motivo: "excluir"
       * faz qualquer pessoa supor que as imagens vão junto, e elas não vão.
       *
       * O que se perde é o fluxo: `workflows` cai por cascata, e com ele os
       * blocos, as ligações e a posição de cada um. Os vínculos com as
       * personagens também caem — o **vínculo**, nunca a personagem.
       *
       * O que fica é o que o banco garante: as gerações passam a ter
       * `project_id` nulo em vez de sumirem (`ON DELETE SET NULL`), o extrato
       * nem é tocado, e as personagens vivem em `entities`, que a exclusão de
       * projeto não alcança.
       */
      remove: {
        action: "Excluir projeto",
        title: "Excluir este projeto?",
        lostTitle: "O que você perde",
        lost: "Os fluxos montados no canvas — os blocos, as ligações e onde cada um estava.",
        keptTitle: "O que continua existindo",
        kept: "As imagens já geradas e o extrato de Sparks. As personagens são suas e continuam disponíveis para os outros projetos.",
        irreversible: "Não dá para desfazer pela interface.",
        accountStays: "A conta do TikTok continua ligada. Para desligar, vá em Conta.",
        confirm: "Excluir",
        working: "Excluindo…",
        cancel: "Cancelar",
      },
    },
  },

  studio: {
    /**
     * T1f (16/12/2026): a barra de atalhos do rodapé, o «?» com a lista inteira,
     * e o menu do botão direito. A barra só lista gesto que existe.
     */
    shortcuts: {
      bar: "Atalhos do canvas",
      /** T1j: a bússola do canto de baixo à direita. */
      toolbox: {
        label: "Ferramentas do canvas",
        zoomIn: "Aproximar",
        zoomOut: "Afastar",
        fit: "Ver tudo",
        /** T1j: arruma o fluxo inteiro em colunas, na ordem das portas. */
        arrange: "Reorganizar",
        map: "Mapa do canvas",
        mapShow: "Mostrar o mapa",
        mapHide: "Esconder o mapa",
      },
      short: [
        { keys: "arrastar o fundo", does: "mover" },
        { keys: "roda", does: "zoom" },
        { keys: "Ctrl Z", does: "desfazer" },
        { keys: "botão direito", does: "adicionar" },
      ],
      open: "Ver todos os atalhos (tecla ?)",
      title: "Atalhos do canvas",
      close: "Fechar",
      closeHint: "Fechar (Esc)",
      list: [
        { does: "Mover a tela", keys: "arrastar o fundo" },
        { does: "Aproximar e afastar", keys: "roda do mouse · pinça no trackpad" },
        { does: "Selecionar vários", keys: "Shift + arrastar · Ctrl + clique" },
        { does: "Apagar o que está selecionado", keys: "Delete · Backspace" },
        { does: "Desfazer", keys: "Ctrl Z" },
        { does: "Refazer", keys: "Ctrl Shift Z · Ctrl Y" },
        { does: "Colar uma imagem", keys: "Ctrl V" },
        { does: "Adicionar um card ali", keys: "botão direito no fundo" },
        { does: "Ver tudo", keys: "o botão de enquadrar, na bússola" },
        { does: "Abrir e fechar esta lista", keys: "?" },
      ],
      note: "Dentro de um campo de texto, o Ctrl Z desfaz as letras do campo.",
      undone: "Desfeito",
      redone: "Refeito",
      nothingToUndo: "Nada para desfazer",
      nothingToRedo: "Nada para refazer",
    },
    addMenu: {
      title: "Adicionar aqui",
      inputs: "Inputs",
      blocks: "Blocos",
    },
    newProject: "Novo projeto",
    /**
     * O nome de quem nasce sem nome: «Projeto sem título N». O número do próximo
     * conta só os que já se chamam assim; nenhum projeto existente é renomeado.
     */
    untitledProject: "Projeto sem título",
    renameProject: "Renomear projeto",
    /** O título da aba do cliente, no canvas: o gesto que renomeia. */
    renameHint: "dois cliques para renomear",
    /** O nome, para leitor de tela, da faixa que mostra o cliente aberto. */
    clientNav: "Projeto aberto",
    /**
     * As abas de cima: os fluxos do cliente aberto (C2, 10/12/2026). O nome de
     * um fluxo novo — «Fluxo N» — vem do banco, não daqui.
     */
    flows: {
      nav: "Fluxos do projeto",
      add: "Novo fluxo",
      adding: "Criando…",
      addRefused: "Não deu para criar o fluxo. Recarregue a página e tente de novo.",
      addUnanswered:
        "Não chegou a confirmação. Confira a conexão e se a tela mostra “Salvo”. Depois, recarregue e entre se for preciso. Só tente de novo se o fluxo não apareceu.",
      dismiss: "Fechar",
      rename: "Renomear fluxo",
      renameHint: "dois cliques para renomear",
      remove: {
        action: "Excluir fluxo",
        title: "Excluir o fluxo",
        lostTitle: "O que você perde",
        lost: "Este fluxo do canvas — os blocos, as ligações e onde cada um estava.",
        keptTitle: "O que continua existindo",
        kept: "As imagens já geradas, o extrato de Sparks e os outros fluxos deste projeto.",
        irreversible: "Não dá para desfazer pela interface.",
        confirm: "Excluir",
        working: "Excluindo…",
        cancel: "Cancelar",
      },
    },
    emptyStateTitle: "Comece pelo arsenal",
    emptyStateBody:
      "Abra a barra lateral e arraste um bloco para o canvas para montar seu fluxo.",
    /** Abaixo de 768 px não há barra lateral: o Arsenal é um botão. */
    emptyStateBodyPhone: "Toque em «Arsenal» e escolha um bloco.",
    noProjectsTitle: "Nenhum projeto ainda",
    noProjectsBody: "Crie seu primeiro projeto para abrir o canvas.",
    sidebarTitle: "Arsenal",
    /** Os grupos do Arsenal (módulos, fase 2): nomes de intenção, com a frase do que se faz ali. */
    arsenal: {
      close: "Fechar o Arsenal",
      product: { title: "Mostrar um produto", hint: "Crie vídeos para vender seu produto." },
      clip: { title: CLIP_BLOCK, hint: "Descreva a cena ou anime uma imagem." },
      story: { title: "Contar uma história", hint: "Planeje e junte várias cenas em um vídeo." },
      galleryOnPhone: "Galeria e bibliotecas",
    },
    templateStoryboard: {
      /**
       * Não se chama "Máquina de Storyboard": esse nome já é do item logo acima,
       * no mesmo grupo. Dois itens com o mesmo nome seria a prateleira se
       * contradizendo.
       */
      title: "Fluxo de Storyboard",
      hint: "Roteiro + Máquina, já conectados e enquadrados",
    },
    // O vídeo chegou em 13/08/2026 e esta linha ficou logo abaixo dele dizendo
    // que ele não tinha chegado. Uma prateleira que desmente o que ela mesma
    // oferece ensina a não ler o rodapé.
    //
    // E aconteceu de novo em 17/08/2026, com o Roteiro: a linha continuava
    // prometendo "storyboard" com o bloco de Roteiro desenhado três centímetros
    // acima dela. Duas vezes o mesmo defeito é sinal de que o rodapé precisa
    // encolher para o que ainda não existe **de verdade** — e hoje isso é a voz.
    sidebarComingSoon: "A voz da personagem chega numa fase futura.",
    status: {
      idle: "Pronto",
      generating: "Gerando",
      generated: "Gerado",
      error: "Erro",
    },
    save: {
      saved: "Salvo",
      saving: "Salvando…",
      unsaved: "Alterações não salvas",
      /**
       * A recusa da trava do grafo — 04/09/2026.
       *
       * Diz o que aconteceu **e o gesto que resolve**. "Erro ao salvar" mandaria
       * tentar de novo, que é a coisa errada: tentar de novo grava o vazio.
       */
      vinculosAusentes:
        "Este fluxo abriu sem os vínculos. Recarregue antes de editar.",
      /**
       * Names what actually failed, and says what did not. A generated image is
       * in Storage and its debit is in the ledger long before the canvas is
       * saved, so whoever reads this needs both facts in the same sentence.
       */
      failed: "Falha ao salvar o fluxo — suas imagens e créditos estão seguros",
      conflict:
        "Este fluxo foi alterado em outra aba. Recarregue a página para continuar — suas imagens e créditos estão seguros",
      retry: "Tentar de novo",
    },
    sparksLabel: "Sparks",
    sparksTooltip: "Seus créditos para gerar",
  },

  /** A janela «Publicar no TikTok» (docs/plano-tiktok-contas.md §4.2 e §6.8). */
  tiktokPublish: {
    button: "Publicar no TikTok",
    title: "Publicar no TikTok",
    account: "Publicar em",
    unnamed: "conta do TikTok",
    switchForVideo: "Trocar aqui vale só para este vídeo.",
    switchForProject: "Trocar aqui muda a conta deste projeto.",
    noAccount: "Você ainda não ligou uma conta do TikTok.",
    toAccounts: "Contas do TikTok",
    checkingAccount: "Conferindo a conta…",
    preparing: "Preparando o vídeo…",
    openAgain: "Abrir de novo",
    retry: "Tentar de novo",
    noSound: "Este vídeo não tem som.",
    caption: "Legenda",
    privacy: "Quem pode ver",
    privacyOptions: {
      PUBLIC_TO_EVERYONE: "Todos",
      MUTUAL_FOLLOW_FRIENDS: "Amigos",
      FOLLOWER_OF_CREATOR: "Seguidores",
      SELF_ONLY: "Somente eu",
    },
    /** Embaixo do campo, antes da escolha e conforme ela. */
    privateOnly: "Por enquanto, o TikTok só aceita «Somente eu».",
    privateOnlyWhy:
      "Por enquanto, o TikTok só aceita «Somente eu». As outras opções entram quando ele aprovar o TKS.",
    privateMeans: "Só a sua conta vê este vídeo.",
    publicAccount: "Esta conta é pública no TikTok. Deixe-a privada antes de publicar.",
    allow: "Permitir",
    comment: "Comentar",
    duet: "Dueto",
    stitch: "Costurar",
    allowNotes: {
      comment: "As pessoas comentam no vídeo.",
      duet: "Gravar um vídeo ao lado do seu.",
      stitch: "Usar um trecho do seu vídeo em outro.",
    },
    offHere: "Desligado nesta conta, no TikTok.",
    commercial: "Este vídeo divulga uma marca, produto ou serviço",
    commercialNote: "É o aviso de propaganda do TikTok. Não liga um produto à venda.",
    ownBrand: "Sua marca: você divulga a si mesmo ou o seu negócio",
    otherBrand: "Conteúdo de marca: você divulga outra marca",
    otherBrandOff: "Não pode em vídeo privado. Entra quando o TikTok aprovar o app.",
    promotional: "O vídeo vai aparecer como «Conteúdo promocional».",
    aiLabel: "Conteúdo gerado por IA",
    minutes: "O TikTok pode levar alguns minutos até o vídeo aparecer no perfil.",
    consent: "Ao publicar, você concorda com a",
    consentEnd: "do TikTok.",
    /** Uma razão por vez, acima do botão travado, para aparecer junto com ele. */
    lock: {
      account: "Escolha a conta.",
      tooLong: (video: string, max: string) => `O vídeo tem ${video}; esta conta aceita até ${max}.`,
      noPrivate: "Esta conta não permite publicar em privado agora.",
      privacy: "Escolha quem pode ver.",
      onlyPrivate: "Para publicar, escolha «Somente eu».",
      brand: "Marque se o vídeo promove você, outra marca, ou os dois.",
    },
    unfit: "Este vídeo não pode ir para o TikTok:",
    problems: {
      format: () => "O formato não é aceito: só MP4, WebM ou MOV.",
      codec: () => "O TikTok não lê o tipo de compressão deste vídeo (aceita H.264, H.265, VP8 e VP9).",
      size: (video: { width: number; height: number }) =>
        `Cada lado precisa ter de 360 a 4096 pixels; este tem ${video.width} × ${video.height}.`,
      fps: () => "Precisa ter de 23 a 60 quadros por segundo.",
      duration: (video: { seconds: number }) => `Precisa ter até 10 minutos; este tem ${Math.ceil(video.seconds)} s.`,
    },
    /** As recusas que só a publicação tem; as outras são as de `tiktokAccounts`. */
    refusals: {
      "needs-login": "Esta conta precisa ser ligada de novo.",
      revoking: "Esta conta está sendo desligada. Escolha outra.",
      later: "O TikTok não deixa esta conta publicar agora. Tente mais tarde.",
      banned: "O TikTok bloqueou as publicações desta conta. Veja os avisos no aplicativo dele.",
      "no-answer": "O TikTok não respondeu.",
      "not-a-video": "Só dá para publicar vídeo.",
      "preview-expired": "A prévia venceu ou já foi usada. Confira o vídeo de novo.",
      "account-changed": "O @ desta conta mudou no TikTok. Confira acima e publique de novo.",
      "needs-permission":
        "Esta conta ainda não tem permissão para publicar direto. Ligue de novo e deixe tudo marcado no TikTok.",
      "too-long": "O vídeo é mais longo do que esta conta aceita.",
      "private-off": "Esta conta não permite publicar em privado agora.",
      "already-sent": "Este vídeo já foi para esta conta.",
    },
    /** «Como enviar»: as duas saídas. */
    how: "Como enviar",
    direct: { name: "Publicar direto", note: "Vai daqui para o TikTok, com legenda e opções." },
    /** O que muda no rascunho; o que não está aqui é igual ao direto. */
    draft: {
      button: "Enviar como rascunho",
      note: "Você termina e publica no aplicativo do TikTok.",
      goes: "O vídeo vai para a Caixa de entrada do aplicativo do TikTok. Lá você escreve a legenda, termina de editar e decide se publica.",
      ai: "Antes de publicar no TikTok, identifique o conteúdo realista criado por IA.",
      directWorks: "Publicar direto continua funcionando.",
      twin: "Duas contas aparecem iguais. Desligue uma delas para enviar o rascunho com segurança.",
      to: (who: string) => `Rascunho para ${who}`,
      youPublish:
        "Quem publica é você: no aplicativo, abra a Caixa de entrada dessa conta e toque no aviso para editar e publicar.",
      noNotice: "Não achou o aviso? Baixe o vídeo e publique pelo aplicativo do TikTok.",
      refusals: {
        "needs-permission":
          "Esta conta ainda não tem permissão para rascunhos. Ligue de novo e deixe tudo marcado no TikTok.",
      },
      status: {
        processing: "O TikTok está recebendo o vídeo",
        delivered: "Rascunho enviado ao TikTok.",
        published: () => "Publicado pelo aplicativo do TikTok.",
        unknown: "Não sabemos se o rascunho chegou. Veja a Caixa de entrada no TikTok.",
      },
      statusNote: { published: "" },
      steps: { sending: "Enviando o vídeo", processing: "TikTok recebendo", published: "No aplicativo" },
      failed: {
        later:
          "O TikTok não aceitou o rascunho agora. Confira os rascunhos na Caixa de entrada do TikTok ou tente mais tarde.",
      },
      unsure: "Não dá para saber se o envio saiu. Veja a Caixa de entrada no TikTok.",
      notSent: "O envio não saiu: nada foi enviado.",
      cardStatus: {
        sending: "rascunho a caminho",
        processing: "rascunho a caminho",
        delivered: "rascunho no aplicativo",
        published: "publicado",
        failed: "rascunho não foi enviado",
        blocked: "recusado",
        unknown: "sem confirmação",
      },
      cardStage: {
        sending: "rascunho a caminho",
        lost: "sem confirmação",
        unsure: "sem confirmação",
        "not-sent": "rascunho não foi enviado",
      },
    },
    status: {
      sending: "Enviando para o TikTok…",
      processing: "O TikTok está processando",
      published: (who: string) => `Publicado em ${who}`,
      // Promises no block: when the send left no record, after a reload the form is back.
      unknown: "Não sabemos se o vídeo chegou. Antes de publicar de novo, confira no TikTok.",
    },
    /** A segunda linha de cada etapa. */
    statusNote: {
      sending: "Não precisa fazer nada.",
      processing: "Pode levar alguns minutos. Pode fechar esta janela.",
      published: "Visível só para você.",
    },
    /** As três etapas ao lado da miniatura. */
    steps: { sending: "Enviando o vídeo", processing: "TikTok processando", published: "Publicado" },
    openTikTok: "Abrir no TikTok",
    close: "Fechar",
    another: "Publicar em outra conta",
    failed: {
      "public-account":
        "Deixe a conta privada no TikTok e tente de novo. Nada foi publicado. Para tentar de novo, a prévia é aberta outra vez.",
      later: "O TikTok pediu para tentar mais tarde.",
      login: "Ligue a conta de novo e tente.",
      video: "O TikTok não aceitou este arquivo.",
      delivery: "O TikTok não conseguiu buscar o vídeo.",
      other: "Não foi desta vez.",
    },
    blocked: {
      spam: "O TikTok recusou: publicações demais ou suspeita de spam.",
      banned: "O TikTok recusou: esta conta está impedida de publicar.",
      "access-removed": "O TikTok recusou: o acesso foi retirado no TikTok.",
      other: "O TikTok recusou este envio.",
    },
    neverAgain: "Este vídeo não vai de novo para esta conta enquanto ela estiver ligada.",
    lost: "Não recebemos a resposta. O envio pode ter saído.",
    check: "Conferir o envio",
    checking: "Conferindo…",
    checkWaits: "Confere quando a resposta anterior terminar.",
    reload:
      "Se a resposta não voltar, recarregue a página: o cartão mostra o envio, se ele tiver registro. Se o cartão não mostrar o envio, ele ainda pode aparecer depois. Confira no TikTok antes de publicar de novo. O que ainda não foi salvo no canvas se perde.",
    unsure: "Não dá para saber se o envio saiu. Confira no TikTok.",
    notSent: "O envio não saiu: nada foi publicado.",
    /** A linha do cartão. */
    card: (...parts: string[]) => ["TikTok", ...parts].join(" · "),
    cardStatus: {
      sending: "enviando",
      processing: "processando",
      delivered: "rascunho no aplicativo",
      published: "publicado",
      failed: "não foi publicado",
      blocked: "recusado",
      unknown: "sem confirmação",
    },
    cardStage: { sending: "enviando", lost: "sem confirmação", unsure: "sem confirmação", "not-sent": "não foi publicado" },
  },
  /**
   * A janela «Contas do TikTok» (T4a, C2b). `returns` e `refusals` têm uma frase
   * para cada código de `src/lib/social/types.ts` — a janela não compila sem.
   */
  tiktokAccounts: {
    button: "TikTok",
    buttonHint: "As suas contas do TikTok, e a que este projeto usa",
    title: "Contas do TikTok",
    note: "As suas contas. Ligar não publica nada.",
    loading: "Carregando as contas…",
    empty: "Nenhuma conta do TikTok ligada.",
    /** Na tela Conta, a porta que não depende de ter projeto. */
    accountHint: "Ligar, ligar de novo e desligar as suas contas.",
    open: "Ver as contas",
    /** Ligada e não escolhida: diz, em vez de deixar a pessoa supor. */
    noneHere: "Este projeto ainda não usa nenhuma conta.",
    useHere: "Usar neste projeto",
    stopUsing: "Não usar neste projeto",
    usedHere: (others: string) => (others ? `Usada neste projeto e em ${others}` : "Usada neste projeto"),
    usedIn: (names: string) => (names ? `Usada em ${names}` : "Nenhum projeto usa esta conta"),
    confirmUsedIn: (names: string) => `Esta conta é usada em ${names}.`,
    confirmSending:
      "Se algum vídeo ainda estiver a caminho desta conta, ele pode falhar ou aparecer mesmo assim. Confira no TikTok.",
    choosing: "Guardando a escolha…",
    chooseRevoking: "Essa conta está sendo desligada e não pode ser escolhida.",
    linkFirst: "Ligar conta do TikTok",
    linkAnother: "Ligar outra conta",
    linkHint: "Você vai para o TikTok autorizar e depois volta para cá.",
    unnamed: "Conta do TikTok",
    linkedAt: (day: string) => `Ligada em ${day}`,
    saving: "Salvando o seu trabalho…",
    leaving: "Abrindo o TikTok…",
    rendering: "Há imagens sendo geradas. Espere terminar e tente de novo.",
    saveFailed:
      "Não deu para salvar o seu trabalho, então não saímos daqui. Veja o aviso no alto da tela e tente de novo.",
    retryRead: "Tentar de novo",
    signIn: "Entrar",
    status: {
      active: "Ligada",
      needs_login: "Precisa ligar de novo",
      revoking: "Desligamento não concluído",
    },
    /** A conta de afiliado: a segunda autorização, a que busca produtos. */
    affiliate: {
      title: "Conta de afiliado",
      link: "Ligar conta de afiliado",
      unlink: "Desligar conta de afiliado",
      /** Sem o @ dela, diz de qual conta de publicar ela é. */
      beside: (publishing: string) => `vinculada a ${publishing}`,
      since: (day: string) => `ligada em ${day}`,
      nonePublishing: "Nenhuma conta ligada para publicar.",
      unlinked: "Conta de afiliado desligada. Desligar aqui não retira o acesso no TikTok.",
      status: {
        none: { label: "Não ligada", hint: "É com ela que você busca produtos." },
        ready: { label: "Ligada", hint: "" },
        "needs-login": { label: "Precisa ligar de novo", hint: "A ligação para publicar não muda." },
        "missing-permission": {
          label: "Sem acesso à busca",
          hint: "Ligue de novo e, na tela do TikTok, deixe todos os acessos ligados.",
        },
        "not-released": {
          label: "Não liberada",
          hint: "O TikTok ainda não liberou essa conta para divulgar produtos.",
        },
        unknown: {
          label: "Não deu para conferir",
          hint: "Para conferir se pode divulgar produtos, toque em «Ligar de novo».",
        },
      },
      pair: (publishing: string, affiliate: string) => `Publica em @${publishing} · Afiliado em @${affiliate}.`,
      loose: "Sem vínculo com uma conta de publicar.",
      looseRelink: "Para usar de novo, toque em «Ligar conta de afiliado» numa conta de publicar e entre com esta mesma.",
      readFailed: "Não deu para carregar a conta de afiliado.",
      confirm: {
        title: (which: string) => `Desligar a conta de afiliado ${which}?`,
        body: "Aqui, apagamos só a autorização de afiliado.",
        publishing: "A ligação para publicar não muda.",
        tiktok: "Desligar aqui não retira o acesso no TikTok.",
        confirm: "Desligar afiliado",
        cancel: "Cancelar",
      },
    },
    needsLoginHint: "O TikTok não aceita mais a autorização desta conta. Ligue de novo para voltar a publicar.",
    revokingHint:
      "Nenhum envio novo sai desta conta. Os dados dela continuam guardados até o desligamento ser concluído.",
    deleteBy: (day: string) => `Prazo para apagar: ${day}.`,
    relink: "Ligar de novo",
    unlink: "Desligar",
    retryUnlink: "Tentar desligar de novo",
    accessCut: "Já cortei o acesso no TikTok",
    unlinking: "Desligando…",
    confirmUnlink: {
      title: "Desligar esta conta?",
      lostTitle: "O que você perde",
      lost: "Nenhum projeto seu vai poder publicar nela, e o histórico de publicações desta conta é apagado daqui.",
      keptTitle: "O que continua",
      kept: "Os vídeos já publicados ficam no TikTok, e os seus vídeos ficam aqui. Um rascunho que já chegou ao aplicativo pode continuar lá. Se você ligar a conta outra vez, confira no TikTok antes de reenviar um vídeo.",
      footnote: "Se o desligamento não for concluído, os dados continuam guardados.",
      confirm: "Desligar",
      cancel: "Cancelar",
    },
    confirmCut: {
      title: "Você já cortou o acesso lá?",
      body: "Só confirme se você já removeu o Creator TKS Labs nas configurações da sua conta, no aplicativo do TikTok. Vamos apagar os dados desta conta daqui.",
      confirm: "Sim, já cortei",
      cancel: "Voltar",
    },
    unlinked: "Conta desligada.",
    pending:
      "Não deu para concluir o desligamento, e os dados continuam guardados. Nenhum envio novo sai desta conta. Tente desligar de novo ou, se você já removeu o app no TikTok, toque em «Já cortei o acesso no TikTok».",
    pendingAfterCut: "Não deu para concluir agora. Tente de novo em instantes.",
    refusals: {
      "signed-out": "A sua sessão terminou. Entre de novo.",
      "not-allowed": "Por enquanto, só a conta dona do estúdio pode ligar o TikTok.",
      unavailable: "A ligação com o TikTok ainda não está disponível aqui.",
      "too-many": "Foram muitas tentativas. Espere até uma hora e tente de novo.",
      "not-found": "Não achamos este projeto ou esta conta. Recarregue a página.",
      failed: "Não deu certo agora. Tente de novo em instantes.",
      revoking: "Termine de desligar esta conta antes de ligar de novo.",
      sending: "Um vídeo está sendo enviado para esta conta. Espere dois minutos e tente de novo.",
    },
    /** As duas recusas que, ao ABRIR a janela, pedem outra frase. */
    readRefusals: {
      "too-many": "Muitos pedidos seguidos. Espere um minuto.",
      failed: "Não deu para carregar as contas.",
    },
    returns: {
      linked: "Confira na lista se a conta foi ligada.",
      denied: "A autorização não foi dada no TikTok. Nada mudou.",
      expired: "Passou tempo demais, ou esta volta já tinha sido usada. Se a conta não estiver na lista, ligue de novo.",
      "too-many": "Foram muitas tentativas, e nada foi ligado. Tente de novo mais tarde.",
      "missing-permission":
        "Faltou uma permissão no TikTok. Ligue de novo e deixe todas marcadas. Se a conta aparecer como «Desligamento não concluído», termine antes o desligamento dela em Conta.",
      "other-account":
        "O TikTok devolveu uma conta diferente desta, e nada foi gravado aqui. Para renovar esta, entre com a mesma conta. O TikTok ficou com o acesso da outra: se ela não estiver na sua lista, ligue-a ou retire o acesso do Creator TKS Labs nas configurações da sua conta, no aplicativo do TikTok.",
      revoking: "Essa conta ainda está sendo desligada. Termine o desligamento em Conta antes de ligar de novo.",
      unconfirmed:
        "Não deu para confirmar se a conta foi ligada. Confira a lista. Se ela não estiver lá, ligue de novo ou retire o acesso do Creator TKS Labs nas configurações da sua conta, no aplicativo do TikTok.",
      failed: "Não deu para ligar, e nada mudou. Tente de novo.",
      "not-chosen": "O projeto foi criado, mas ficou sem a conta. Toque em «Usar neste projeto».",
    },
  },

  /** A janela «Novo projeto»: o nome e, para a conta dona, a conta do TikTok (§13). */
  newProject: {
    title: "Novo projeto",
    name: "Nome do projeto",
    namePlaceholder: "Se deixar vazio, damos um nome",
    question: "Em qual conta do TikTok vai publicar?",
    alsoIn: (names: string) => `também em ${names}`,
    later: "Escolher depois",
    laterHint: "Você cria normalmente e escolhe na hora de publicar",
    accountsUnread: "Não deu para carregar as contas do TikTok. Você pode escolher depois.",
    unkept: "O navegador não guardou o nome digitado. Se for ao TikTok agora, ele se perde.",
    stay: "Ficar aqui",
    leaveAnyway: "Ir assim mesmo",
    cancel: "Cancelar",
    create: "Criar projeto",
    creating: "Criando…",
  },

  /** The header every block on the canvas wears — the same two actions, everywhere. */
  canvasNode: {
    duplicate: "Duplicar",
    removeConfirm: "Remover?",
    yes: "Sim",
    no: "Não",
  },

  characterSheet: {
    /** The compact card on the canvas (U1). */
    card: {
      edit: "Editar",
      editHint: "Clique duas vezes para editar",
      /** Says where it goes, not that it is destroyed — because it is not. */
      collapse: "Recolher para o Arsenal (a personagem continua lá)",
      draftBadge: "rascunho",
      versionPrefix: "v",
      dirtyTooltip: "alterações não salvas em versão",
      outputHandle: "Conectar esta personagem a um bloco de geração",
      missing: "Personagem não encontrada",
      missingHint: "Ela pode ter sido removida. Tire este cartão do canvas.",
      // Estado diferente do de cima, e a diferença é o conserto: "não
      // encontrada" não tem volta pela tela; "não vinculada" tem, e é um botão.
      unlinked: "Não vinculada a este projeto",
      unlinkedHint:
        "Ela continua no seu arsenal e nos outros projetos. Traga-a de volta para usá-la aqui.",
      relink: "Vincular a este projeto",
      relinking: "Vinculando…",
      relinkFailed: "Não deu para vincular. Tente de novo.",
    },

    /** A foto de perfil da personagem — sobreposição opcional ao retrato padrão. */
    avatar: {
      choose: "Escolher foto de perfil",
      change: "Trocar foto de perfil",
      remove: "Remover foto de perfil",
      /** Diz para onde o retrato volta, em vez de só dizer que sai. */
      removeHint: "Volta para a folha da versão ativa.",
      saving: "Salvando…",
      failed: "Não deu para salvar a foto de perfil.",
    },

    sidebar: {
      title: "Personagens",
      newCharacter: "Nova personagem",
      creating: "Criando…",
      addToCanvas: "Adicionar ao canvas",
      onCanvas: "No canvas",
      openProjectFirst: "Abra um projeto para criar uma personagem.",
      addExisting: "Adicionar existente",
      addExistingHint: "Trazer uma personagem sua para este projeto",
      unlink: "Tirar deste projeto",
    },

    /**
     * O diálogo de desvincular. Testa entendimento, não coragem — como o de
     * excluir —, mas num tom mais leve, porque a ação é mais leve: aqui o
     * texto conta o que muda e diz, em voz alta, que se desfaz com um clique.
     */
    unlink: {
      title: "Tirar do projeto?",
      changesTitle: "O QUE MUDA AQUI",
      changes: "@{handle} sai desta lista, e a menção @{handle} para de funcionar neste projeto.",
      keptTitle: "O QUE NÃO MUDA",
      kept: "Ela continua no seu arsenal, nos outros projetos, e tudo que já foi gerado com ela segue igual.",
      /** Só aparece quando há o que contar — um número inventado ensina errado. */
      inUsePrefix: "Neste canvas:",
      inUseCards: "cartão(ões) dela",
      inUseMentions: "bloco(s) com @{handle} no prompt",
      inUseSuffix: "Os cartões ficam, com estado claro e um botão para trazê-la de volta.",
      reversible: "Dá para desfazer com um clique, por “Adicionar existente”.",
      cancel: "Cancelar",
      confirm: "Tirar do projeto",
      working: "Tirando…",
      failed: "Não deu para tirar. Tente de novo.",
    },

    /** A galeria de personagens do usuário — de onde se traz uma para o projeto. */
    picker: {
      title: "Suas personagens",
      subtitle: "Escolha quem trabalha neste projeto. Um clique vincula.",
      loading: "Carregando…",
      empty: "Você ainda não tem personagens.",
      emptyHint: "Crie a primeira pelo item acima, no menu lateral.",
      allLinked: "Todas as suas personagens já estão neste projeto.",
      allLinkedHint: "Nada a trazer — o que existe já está aqui.",
      linked: "Neste projeto",
      add: "Adicionar",
      adding: "Adicionando…",
      failed: "Não deu para vincular. Tente de novo.",
      close: "Fechar",
    },

    newCharacter: {
      title: "Nova personagem",
      subtitle: "Só o essencial agora — o resto você preenche no editor.",
      nameLabel: "Nome",
      namePlaceholder: "Julia",
      handleLabel: "Como chamá-la no prompt",
      handleHint: "É isto que você digita depois do @.",
      generoLabel: "Gênero de apresentação",
      create: "Criar personagem",
      creating: "Criando…",
      cancel: "Cancelar",
      handleChecking: "verificando…",
      handleAvailable: "livre",
      handleTaken: "já está em uso",
      handleInvalid: "só minúsculas, números, hífen e sublinhado",
    },

    /** U2 — the first time is a guided flow; after that, the free editor. */
    wizard: {
      visual: {
        title: "Identidade por foto",
        start: "Usar foto · 0 ⚡",
        full: "Ficha completa",
        hint: "Envie uma foto ou folha pronta de uma só personagem virtual. Prefira roupa neutra e boa iluminação.",
        formats: "JPG, PNG ou WebP de até 10 MB",
        choose: "Escolher imagem",
        ready: "Esta imagem acompanha o @ nas gerações. Para mudar o visual depois, edite o rascunho e salve outra versão.",
        age: "Idade aparente (opcional)",
        neutral: "O traje padrão desta ficha será de compressão esportiva opaca.",
        invalid: "Escolha uma imagem válida em JPG, PNG ou WebP.",
        complete: "Abrir ficha completa",
        face: "Rosto",
        body: "Corpo de frente",
        back: "Costas",
        optional: "opcional",
        roles: "O rosto vai quando ele aparece; o corpo, quando não. Folha ou foto avulsa, as duas servem.",
      },
      stepLabel: "Passo",
      of: "de",
      back: "Voltar",
      next: "Continuar",
      skip: "Pular",
      close: "Fechar",
      steps: {
        identidade: "Identidade",
        foto: "Foto de referência",
        dna: "DNA visual",
        padroes: "Padrões",
        narrativa: "Narrativa",
        resumo: "Resumo",
      },
      foto: {
        body:
          "Envie uma foto ou cole a descrição de outra plataforma, e o DNA se preenche: verde no que foi visto com clareza, amarelo no que foi só deduzido, para você confirmar. Ou pule e preencha à mão.",
        manual: "Preencher manualmente",
      },
      dnaHint:
        "Preencha o que já souber. O que ficar em branco simplesmente não entra nas gerações — nada de chute.",
      padroesHint: "Já vêm marcados com escolhas sensatas. Confira e siga.",
      narrativaHint:
        "Opcional, e pode pular. Alimenta roteiro e voz; nunca entra em prompt de imagem.",
      resumo: {
        title: "Tudo pronto",
        dnaFilledSuffix: " campos do DNA preenchidos",
        dnaEmpty: "Nenhum campo do DNA preenchido ainda",
        narrativeFilled: "Narrativa começada",
        narrativeEmpty: "Narrativa em branco",
        imagesEmpty: "Nenhuma imagem canônica ainda",
        saveV1: "Salvar como v1",
        saving: "Salvando…",
        keepDraft: "Deixar como rascunho",
        keepDraftHint:
          "Sem nenhuma versão salva, a personagem ainda não pode ser mencionada por @.",
        saveFailed: "Não foi possível salvar a v1.",
      },
    },

    /** Os visuais da personagem (P5c): a mesma pessoa em outra maquiagem ou outro cabelo. */
    visuais: {
      title: "Visuais",
      hint: "A mesma personagem em outra maquiagem ou outro cabelo. O nome é só para você escolher no bloco.",
      add: "+ Visual",
      name: "Nome do visual",
      namePlaceholder: "Cereja, Cabelo preso…",
      face: "Rosto",
      body: "Corpo (opcional)",
      confirm: "Adicionar visual",
      cancel: "Cancelar",
      remove: "Tirar",
      choose: "Enviar",
      replace: "Trocar",
      uploading: "Enviando…",
      limit: "Até 12 visuais por versão.",
      nameTaken: "Já existe um visual com esse nome.",
      needsFace: "Envie o rosto do visual.",
      invalid: "Escolha uma imagem válida em JPG, PNG ou WebP.",
      tooLarge: "A imagem passa de 10 MB.",
      uploadFailed: "Não foi possível enviar a imagem. Tente de novo.",
      saved: "Fica guardado quando você salvar a versão.",
    },
    editor: {
      title: "Personagem",
      close: "Fechar",
      nameLabel: "Nome da personagem",
      namePlaceholder: "Nome",
      tabs: {
        dna: "DNA visual",
        padroes: "Padrões",
        narrativa: "Narrativa",
      },
      tabHints: {
        dna: "O que nunca muda entre as gerações desta personagem.",
        padroes: "Os padrões que valem quando o bloco de geração não disser outra coisa.",
        narrativa: "Alimenta roteiro e voz. Nunca entra em prompt de imagem.",
      },
      extract: {
        open: "Preencher a partir de foto ou texto",
        close: "Fechar a análise",
      },
      autosave: {
        savedAt: "rascunho salvo às",
        saving: "salvando rascunho…",
        failed: "não foi possível salvar — tentando de novo",
        pending: "alterações por salvar",
      },
      details: {
        show: "+ detalhes",
        hide: "− detalhes",
        label: "Detalhes",
        placeholder: "algo que a lista não cobre",
      },
      emptyOption: "Não definido",
      images: {
        title: "Imagens canônicas",
        subtitle: "A âncora real da identidade.",
        emptySlot: "vazio",
        upload: "Enviar",
        replace: "Trocar",
        remove: "Remover",
        uploading: "Enviando…",
        removing: "Removendo…",
        readOnly: "Versão congelada — as imagens dela não mudam.",
        keptByVersion:
          "Esta imagem faz parte de uma versão salva e continua guardada. O slot ficou vazio.",
        tooLarge: "Imagem muito grande. O limite é 10 MB.",
        notAnImage: "Envie um arquivo de imagem.",
        uploadFailed: "Não foi possível enviar a imagem.",
        removeFailed: "Não foi possível remover a imagem.",

        /** Canonical generation, docs/geracao-canonica.md §4.4. */
        anchorTitle: "A âncora",
        viewsTitle: "Vistas",
        anchorHint:
          "Envie a foto ou folha principal da personagem. Ela guia as demais vistas.",
        flow:
          "Fluxo recomendado: gerar a folha → conferir → salvar como v1. A folha congela junto com a versão.",
        generate: "Gerar",
        regenerate: "Gerar de novo",
        generating: "Gerando…",
        generatingHint: "Leva de 20 a 40 segundos. Não feche esta janela.",
        modelLabel: "Modelo",
        costPrefix: "Cada imagem custa",
        balancePrefix: "saldo:",
        needsSheet: "Envie ou gere a imagem principal antes de criar as vistas.",
        /** Compilation rule 10: a fallback is never a silent surprise. */
        fallbackUsed:
          "O modelo recusou o traje canônico. Refeito uma vez com compressão esportiva opaca — registrado no histórico.",
        generateErrors: {
          noModel: "Nenhum modelo de imagem disponível. Configure a chave do fornecedor.",
          notConfigured: "Este fornecedor está sem chave de API no servidor.",
          insufficientPrefix: "Você precisa de",
          insufficientMiddle: "para esta imagem e tem",
          needsSheet: "Envie ou gere a imagem principal antes de criar as vistas.",
          translating:
            "Os campos livres ainda estão sendo traduzidos. Aguarde um instante e tente de novo.",
          emptySheet:
            "O DNA está vazio. Preencha ao menos alguns campos antes de gerar — senão não há personagem para desenhar.",
          refused:
            "O provedor recusou esta geração por política de conteúdo, inclusive com o traje alternativo. Nada foi cobrado.",
          failed: "A geração não deu certo, e nada foi cobrado. Tente de novo.",
          invalid: "Não foi possível iniciar a geração. Recarregue a página e tente de novo.",
        },
      },
    },

    /**
     * The compiled-prompt preview, docs/geracao-canonica.md §3.4. Visible always,
     * editable never: changing the prompt here means changing the fields.
     */
    compiled: {
      title: "Prompt compilado",
      subtitle:
        "É isto que vai para o modelo de imagem. Para mudar o prompt, mude os campos — aqui nada se edita.",
      show: "Mostrar",
      hide: "Ocultar",
      viewText: "Texto",
      viewStructure: "Estrutura",
      copy: "Copiar",
      copied: "Copiado",
      empty: "Nada a compilar ainda. Preencha o DNA e o prompt aparece aqui.",
      translating: "traduzindo…",
      translatingTooltip:
        "Os campos que você escreveu à mão estão sendo traduzidos para o inglês. Leva um instante e não custa Sparks.",
      versionNotice: "Compilado a partir da versão congelada que você está vendo.",
      excluded: {
        prefix: "Não entram:",
        inferidosOne: "1 inferido aguardando confirmação",
        inferidosSuffix: " inferidos aguardando confirmação",
        vaziosOne: "1 em branco",
        vaziosSuffix: " em branco",
        traducaoOne: "1 campo livre aguardando tradução",
        traducaoSuffix: " campos livres aguardando tradução",
        /** Decision D6 — said out loud so the omission is never a surprise. */
        notas: "notas gerais (anotações internas, nunca entram no prompt)",
        none: "Tudo o que está preenchido entrou no prompt.",
      },
      blocks: {
        identidade: "Identidade",
        traje: "Traje canônico",
        cena: "Cena padrão",
        restricoes: "Restrições",
      },
    },

    /**
     * The extraction engine, docs/motor-extracao.md §4.5. The same panel serves
     * step 2 of the wizard and the button on the editor's DNA tab, so its words
     * live in one place.
     */
    extraction: {
      title: "Preencher a partir de uma referência",
      subtitle:
        "A análise lê apenas atributos físicos e nunca tenta identificar ninguém. Ela preenche só os campos em branco — nada que você já definiu é alterado.",
      sourcePhoto: "Enviar foto",
      sourceText: "Colar de outra plataforma",
      photoHint: "JPG, PNG ou WebP, até 5 MB. Uma foto de frente e com boa luz rende mais.",
      photoChoose: "Escolher foto",
      photoChange: "Trocar foto",
      textHint:
        "Cole o JSON ou a descrição da personagem vinda de outra ferramenta ou de outra IA. O idioma não importa.",
      textPlaceholder: '{"hair": "long wavy blonde", "eyes": "green"} — ou texto corrido',
      modelLabel: "Modelo",
      modelPlaceholder: "Escolha um modelo",
      missingKeySuffix: "(sem chave)",
      missingKeyTooltip: "Configure a chave de API para habilitar",
      /**
       * Distinct from the one above on purpose: this provider has a key and
       * still cannot run, because the adapter does not exist yet. Telling the
       * user to configure a key they already configured would be a lie.
       */
      noAdapterSuffix: "(em breve)",
      noAdapterTooltip: "Integração com este fornecedor ainda não está pronta",
      costPrefix: "Esta análise custa",
      balancePrefix: "seu saldo:",
      run: "Analisar",
      uploading: "Enviando a foto…",
      analyzing: "Analisando…",
      analyzingHint: "Leva alguns segundos. Não feche esta janela.",
      again: "Analisar outra referência",
      chargedPrefix: "Cobrado:",
      summary: {
        observados: "observados",
        inferidos: "inferidos",
        review: "revise os amarelos",
        vazios: "em branco",
        preservados: "preservados",
        marcas: "marcas encontradas",
      },
      errors: {
        noModel: "Escolha um modelo para analisar.",
        noPhoto: "Escolha uma foto primeiro.",
        noText: "Cole o texto da personagem primeiro — pelo menos algumas palavras.",
        notAnImage: "Formato não aceito. Use JPG, PNG ou WebP.",
        tooLarge: "Esta foto passa de 5 MB. Use uma menor.",
        uploadFailed: "Não foi possível enviar a foto. Tente de novo.",
        insufficientPrefix: "Você precisa de",
        insufficientMiddle: "para esta análise e tem",
        notConfigured: "Este fornecedor está sem chave de API no servidor.",
        refused:
          "O modelo recusou analisar esta referência. Isso acontece; tente outra foto ou outro modelo — nada foi cobrado.",
        unreadable: "Não foi possível ler a foto enviada.",
        failed: "A análise não deu certo, e nada foi cobrado. Tente de novo.",
        invalid: "Não foi possível iniciar a análise. Recarregue a página e tente de novo.",
        draftFailed: "Não foi possível salvar o rascunho antes de analisar. Tente de novo.",
      },
    },

    /** Spec §4.1 — the badges are the heart of the system's honesty. */
    estados: {
      observado: {
        label: "Observado",
        tooltip: "A extração viu isto com clareza na foto. Entra nas gerações.",
      },
      inferido: {
        label: "Inferido",
        tooltip:
          "A extração deduziu sem certeza. Não entra nas gerações até você confirmar.",
        /** Prefix for the reason the engine recorded — decision E3. */
        motivoPrefix: "Motivo:",
      },
      confirmado: {
        label: "Confirmado",
        tooltip: "Validado por você. Entra nas gerações.",
      },
      vazio: {
        label: "Em branco",
        tooltip: "Em branco. Simplesmente não entra nas gerações.",
      },
      confirm: "Confirmar",
      edit: "Editar",
    },

    pending: {
      one: "1 campo aguardando confirmação",
      manyPrefix: "",
      manySuffix: " campos aguardando confirmação",
      jump: "Ir para o próximo",
    },

    versions: {
      pinnedMention: "Menção desta versão",
      copyMention: "Copiar @",
      mentionHint: "Cole no prompt para usar esta versão mesmo depois de ativar outra.",
      mentionCopied: "Copiado",
      copyManually: "Copie a menção selecionada pelo teclado ou pelo menu do aparelho.",
      selectorLabel: "Versão",
      draft: "Rascunho",
      activeMark: "●",
      readOnlyBannerPrefix: "Você está vendo a ",
      readOnlyBannerSuffix: " (congelada). Para evoluir a partir dela, carregue-a no rascunho.",
      activate: "Ativar esta versão",
      loadIntoDraft: "Carregar no rascunho",
      loadConfirm:
        "Isto substitui o rascunho atual, que tem alterações não salvas em versão. Continuar?",
      activating: "Ativando…",
      loading: "Carregando…",

      /**
       * O item 1d: o editor abre na versão ativa, em leitura.
       *
       * "Editar" e "Abrir rascunho" são a mesma ação — o que muda é o que
       * precisa ser dito antes dela. Sem rascunho pendente, editar é só
       * continuar; com rascunho pendente, a pessoa precisa saber que vai
       * encontrar alterações que ela mesma deixou lá e esqueceu.
       */
      edit: "Editar",
      editHint: "Editar abre o rascunho — esta versão continua congelada.",
      draftPendingBadge: "Há um rascunho com alterações não salvas",
      openDraft: "Abrir rascunho",
      nowEditingDraftPrefix: "Agora você está editando o rascunho — a ",
      nowEditingDraftSuffix: " continua congelada até você salvar uma nova versão.",
      nowEditingDraftNoVersion:
        "Agora você está editando o rascunho. Salve uma versão para poder chamá-la por @.",
      dismissNotice: "Fechar aviso",
      save: "Salvar como nova versão",
      saveDisabledPrefix: "Nada mudou desde a ",
      saveDisabledNoChange: "Nada mudou desde a versão ativa",
      saveModal: {
        title: "Salvar como nova versão",
        numberPrefix: "Esta será a ",
        numberSuffix: " — quem numera é o banco.",
        labelField: "Etiqueta (opcional)",
        labelPlaceholder: "cabelo mais curto",
        permanent: "Uma versão salva é permanente: não pode ser editada nem apagada.",
        pendingWarningPrefix: "",
        pendingWarningSuffix:
          " inferidos não entram nas gerações enquanto não forem confirmados. Salvar mesmo assim?",
        confirm: "Salvar versão",
        saving: "Salvando…",
        cancel: "Cancelar",
      },
      errors: {
        unchanged: "Nada mudou desde a versão ativa.",
        archived: "Esta personagem está arquivada.",
        notFound: "Personagem não encontrada.",
        failed: "Não foi possível salvar a versão.",
        activateFailed: "Não foi possível ativar esta versão.",
        loadFailed: "Não foi possível carregar esta versão.",
      },
    },

    groups: {
      identidadeVisual: "Identidade visual",
      rosto: "Rosto",
      pele: "Pele",
      cabelo: "Cabelo",
      corpo: "Corpo",
      proporcoes: "Proporções (opcional)",
      marcas: "Marcas",
      notas: "Notas gerais",
      padroes: "Padrões da personagem",
      restricoes: "Restrições",
      narrativaIdentidade: "Identidade",
      narrativaPersonalidade: "Personalidade",
      narrativaVoz: "Voz e fala",
    },

    fields: {
      generoApresentacao: "Gênero de apresentação",
      idadeAparente: "Idade aparente",
      formatoRosto: "Formato do rosto",
      olhosCor: "Cor dos olhos",
      olhosFormato: "Formato dos olhos",
      olhosEspacamento: "Espaçamento dos olhos",
      sobrancelhasFormato: "Formato das sobrancelhas",
      sobrancelhasEspessura: "Espessura das sobrancelhas",
      nariz: "Nariz",
      labios: "Lábios",
      peleTom: "Tom de pele",
      peleSubtom: "Subtom",
      peleSardas: "Sardas",
      cabeloCor: "Cor do cabelo",
      cabeloTextura: "Textura",
      cabeloComprimento: "Comprimento",
      cabeloReparticao: "Repartição",
      cabeloFranja: "Franja",
      cabeloAcabamento: "Acabamento",
      corpoAltura: "Altura",
      corpoSilhueta: "Silhueta",
      proporcoesBusto: "Busto",
      proporcoesCintura: "Cintura",
      proporcoesQuadril: "Quadril",
      notasGerais: "O que não coube em nenhum campo",
      estiloRenderizacao: "Estilo de renderização",
      expressao: "Expressão",
      pose: "Pose",
      trajeCanonico: "Traje canônico",
      fundoCanonico: "Fundo",
      iluminacao: "Iluminação",
      enquadramento: "Enquadramento",
      alturaSuffix: "cm",
      alturaPlaceholder: "168",
      notasPlaceholder: "Observações livres sobre a aparência.",
      /** Decision D6: general notes are a notebook, not a prompt. Say it plainly. */
      notasHint:
        "Anotações suas, para consulta. Não entram em nenhuma geração — quem vai para o prompt são os campos acima.",
    },

    marcas: {
      tatuagensTitle: "Tatuagens",
      tatuagemAdd: "Adicionar tatuagem",
      tatuagemPosicao: "Posição",
      tatuagemTamanho: "Tamanho",
      tatuagemEstilo: "Estilo",
      tatuagemDescricao: "O desenho",
      tatuagemDescricaoPlaceholder: "ramo de flores minimalista",
      piercingsTitle: "Piercings",
      piercingAdd: "Adicionar piercing",
      piercingLocal: "Local",
      piercingJoia: "Joia",
      piercingDetalhes: "Detalhes",
      piercingDetalhesPlaceholder: "um em cada orelha",
      outrasTitle: "Pintas, cicatrizes e manchas",
      outraAdd: "Adicionar marca",
      outraTipo: "Tipo",
      outraPosicao: "Onde",
      outraPosicaoPlaceholder: "acima do lábio, lado esquerdo",
      outraDescricao: "Como é",
      outraDescricaoPlaceholder: "pequena e discreta",
      remove: "Remover",
      empty: "Nenhuma registrada.",
    },

    restricoes: {
      hint: "Valem sempre, em toda geração desta personagem.",
      add: "Adicionar restrição",
      tipo: "Tipo",
      regra: "Regra",
      regraPlaceholder: "usar óculos",
      remove: "Remover",
      empty: "Nenhuma restrição.",
    },

    narrativa: {
      nomeCompleto: "Nome completo",
      nomeCompletoPlaceholder: "Julia Andrade",
      apelidos: "Apelidos",
      apelidosPlaceholder: "Ju, Juju",
      idade: "Idade",
      dataNascimento: "Data de nascimento",
      ocupacao: "Ocupação",
      ocupacaoPlaceholder: "criadora de conteúdo de moda e lifestyle",
      qualidades: "Qualidades",
      qualidadesPlaceholder: "espontânea, carismática",
      defeitos: "Defeitos",
      defeitosPlaceholder: "ansiosa, impaciente",
      tracosMarcantes: "Traços marcantes",
      tracosMarcantesPlaceholder: "fala com as mãos, ri alto",
      objetivos: "Objetivos",
      objetivosPlaceholder: "viver de conteúdo",
      medos: "Medos",
      medosPlaceholder: "irrelevância",
      relacoes: "Relações",
      relacoesPlaceholder: "irmã mais velha, melhor amiga",
      estiloDeFala: "Estilo de fala",
      estiloDeFalaPlaceholder: "informal, jovem, com gírias leves de internet",
      vozIdioma: "Idioma",
      vozDescricao: "Como é a voz",
      vozDescricaoPlaceholder: "voz jovem, tom leve e animado",
      listHint: "Separe por vírgula.",
    },

    errors: {
      createFailed: "Não foi possível criar a personagem.",
      saveFailed: "Não foi possível salvar o rascunho.",
      handleTaken: "Já existe uma personagem com esse @.",
      handleInvalid: "Use só letras minúsculas, números, hífen e sublinhado.",
      nameRequired: "Dê um nome à personagem.",
      notFound: "Personagem não encontrada.",
    },

    /**
     * A exclusão, que é arquivamento — e a tela diz as duas metades.
     *
     * O que se perde é real e precisa estar escrito antes do clique: ela sai do
     * Arsenal e o `@` para de resolver. O que fica também precisa, porque a
     * palavra "excluir" faz qualquer pessoa supor que as imagens vão junto — e
     * elas não vão.
     */
    archive: {
      action: "Excluir personagem",
      title: "Excluir esta personagem?",
      lostTitle: "O que você perde",
      lost: "A personagem, a ficha e as versões salvas são apagadas de vez. O @{handle} fica livre para outra personagem.",
      keptTitle: "O que continua existindo",
      kept: "As imagens que ela já gerou, o extrato e as fotos na galeria.",
      irreversible: "Não dá para desfazer.",
      confirm: "Excluir",
      working: "Excluindo…",
      cancel: "Cancelar",
      failed: "Não foi possível excluir a personagem.",
    },
  },

  /** The Inputs shelf and its nodes — §7 do briefing do Canvas 4. */
  inputs: {
    /** O título da seção no menu lateral. */
    sidebarTitle: "Inputs",
    sidebarHint: "Arraste para o canvas e conecte no bloco de geração",
    image: {
      title: "Input de Imagem",
      choose: "Escolher imagem",
      replace: "Trocar a imagem",
      loading: "Carregando…",
      instructionPlaceholder: "o que fazer com esta imagem (opcional)",
      hint: "Conecte na borda esquerda do bloco de geração.",
      emptyHint: "Escolha uma imagem para poder conectar este input.",
      outputHandle: "Liga a um bloco de geração",
      remove: "Tirar este input do canvas (a imagem fica na galeria)",
    },
    product: {
      title: "Input de Produto",
      nameLabel: "Nome",
      namePlaceholder: "Nome do produto (opcional)",
      context: {
        empty: "Dê um nome ou use a leitura opcional",
        name: "Nome preenchido",
        description: "Descrição disponível",
        both: "Nome e descrição disponíveis",
      },
      reviewTerms: "Revisar termos",
      readSide: (side: string) => `A leitura usa só a foto de ${side.toLowerCase()}.`,
      readOther: "A leitura usa só a primeira das outras fotos.",
      photosLabel: "Fotos",
      photosOf: "de",
      photosHint: "Tudo opcional. Com a foto de costas, o motor pode mostrar o verso sem inventar.",
      /** Os três encaixes — um lado por foto, e nenhum é obrigatório (E5b). */
      sides: { frente: "Frente", costas: "Costas", lado: "Lado" },
      sideAdd: (lado: string) => `Escolher a foto: ${lado}`,
      sideReplace: (lado: string) => `Trocar a foto: ${lado}`,
      otherPhotos: "Outras fotos",
      otherPhotoHint: "Dizer que lado esta foto mostra",
      markAs: "Esta foto mostra:",
      pastedMark: "Marcar o lado (opcional):",
      receiving: "Recebendo foto…",
      addPhoto: "Adicionar foto",
      removePhoto: "Remover foto",
      removePhotoHint: "A foto sai do produto e continua na galeria.",
      full: "Um produto guarda até 5 fotos.",
      /** A guarda na origem: o bloco conectado é quem não tem mais vaga. */
      blockFull: "O bloco conectado não tem vaga para mais uma foto.",
      /** O produto que veio da loja (P1b). */
      shop: {
        find: "Buscar produto",
        from: (shop: string) => (shop ? `TikTok Shop · ${shop}` : "TikTok Shop"),
        change: "Trocar produto",
        bringing: "Trazendo a foto…",
        listingPhoto: "Foto do anúncio",
        other: "Buscar outro produto",
        retry: "Tentar de novo",
        again: "Buscar de novo",
        failures: {
          "photo-failed": "A foto não veio.",
          expired: "Essa busca venceu. Busque de novo.",
          "too-many": "Muitas escolhas seguidas. Espere alguns minutos.",
        },
      },
      /** As fotos ficam como estão enquanto uma leitura delas está a caminho. */
      photosLocked: "Espere a leitura terminar para mexer nas fotos.",
      /**
       * Era «Instrução» até 02/10/2026 (Frente 1, resposta 9.1 do dono): um campo
       * só, maior. O texto dos cards antigos continua onde estava, sob o nome novo.
       */
      descriptionLabel: "Descrição visual",
      descriptionPlaceholder:
        "O que o produto é: peça, cor, material, detalhes. Escreva, cole ou use «Ler a foto».",
      /** «312 / 2.000» — o teto é o único filtro, e o contador mostra onde se está. */
      descriptionCount: (n: number, max: number) =>
        `${n.toLocaleString("pt-BR")} / ${max.toLocaleString("pt-BR")}`,
      /** Colar além do teto corta — e o corte é DITO: nunca truncar em silêncio. */
      descriptionCut: (sobraram: number) =>
        sobraram === 1
          ? "O texto colado não coube inteiro: 1 caractere ficou de fora."
          : `O texto colado não coube inteiro: ${sobraram.toLocaleString("pt-BR")} caracteres ficaram de fora.`,
      /** "ocupa 3 referências" — o custo do fio, dito antes de ele existir. */
      occupies: "Ocupa",
      referenceSingular: "referência no bloco",
      referencePlural: "referências no bloco",
      emptyHint: "Adicione as fotos para poder conectar este produto.",
      outputHandle: "Liga a um bloco de geração",
      remove: "Tirar este produto do canvas (as fotos ficam na galeria)",

      /**
       * «Ler a foto · N ⚡» — Frente 1, F1.
       *
       * Um portão que gasta: cada estado do botão tem frase própria, dita ANTES
       * do clique, e cada desfecho diz o que aconteceu com o dinheiro. A única
       * frase que não afirma nada sobre cobrança é a da resposta perdida — porque
       * ali ninguém sabe, e a tela não chuta.
       */
      reading: {
        modelLabel: "Modelo de leitura",
        modelNote: "O preço à direita é o de uma leitura: a IA lê a primeira foto e escreve o Nome e a Descrição.",
        /**
         * O preço mora NO botão: é o número que a régua R1 manda comparar antes
         * do clique — *se o botão não disser o esperado, o clique não acontece*.
         * Sem modelo não há preço, e sem preço o botão não inventa um.
         */
        button: (preco: number | null) =>
          preco === null ? "Ler a foto" : `Ler a foto · ${sparks(preco)} ⚡`,
        buttonReading: "Lendo a foto…",
        cost: (preco: number, saldo: number | null) =>
          saldo === null
            ? `Custará ${sparks(preco)} ⚡`
            : `Custará ${sparks(preco)} ⚡ · Saldo: ${sparks(saldo)} ⚡`,
        /** O que o clique vai escrever — só no que está em branco (invariante 11). */
        willFillBoth: "Preenche o Nome e a Descrição.",
        willFillDescription: "Preenche a Descrição. O Nome fica como está.",
        willFillName: "Preenche o Nome. A Descrição fica como está.",
        /** Com mais de uma foto: o preço é por leitura, e a leitura é de uma foto. */
        firstPhoto: "A leitura lê só a primeira foto.",
        /** Por que o botão está desligado — uma frase por motivo, no lugar do clique. */
        offNoPhoto: "Adicione uma foto para a leitura ter o que ler.",
        offNothingBlank:
          "Nada em branco para a leitura preencher — apague o que quiser que ela escreva.",
        offReading: "Um clique, uma leitura. Leva alguns segundos.",
        /** A recusa diz QUANTO falta: um "sem saldo" sem número faz a pessoa subtrair. */
        offNoBalance: (faltam: number) => `Faltam ${sparks(faltam)} ⚡ para esta leitura.`,
        offLost: "Confira a leitura anterior antes de ler de novo.",
        catalogLoading: "Carregando os modelos de leitura…",
        catalogFailed: "Não deu para carregar os modelos de leitura.",
        catalogRetry: "Tentar de novo",
        catalogNone: "Nenhum modelo de leitura está disponível agora.",
        /** O placar — depois: o cobrado, o saldo e o que a leitura escreveu. */
        done: (cobrado: number, saldo: number | null) =>
          saldo === null
            ? `Leitura feita · cobrado ${sparks(cobrado)} ⚡`
            : `Leitura feita · cobrado ${sparks(cobrado)} ⚡ · Saldo: ${sparks(saldo)} ⚡`,
        tally: (preenchidos: number, preservados: number) => {
          const filled = preenchidos === 1 ? "1 preenchido" : `${preenchidos} preenchidos`;

          if (preservados === 0) return filled;

          return `${filled} · ${preservados === 1 ? "1 preservado" : `${preservados} preservados`}`;
        },
        /** A leitura chegou e os dois campos já tinham texto: paga, e nada escrito. */
        nothingWritten:
          "Os dois campos já tinham texto quando a leitura chegou — nada foi alterado.",
        /** As recusas e as falhas. Todas terminam em `notCharged`, e todas são verdade. */
        failures: {
          invalid: "A leitura não pôde ser feita neste card. Recarregue a página e tente de novo.",
          nothing_to_fill: "Nada em branco para a leitura preencher.",
          not_configured: "Este modelo não está disponível agora. Escolha outro.",
          unreadable: "Não deu para abrir esta foto. A leitura aceita JPG, PNG e WebP.",
          refused: "O modelo se recusou a ler esta foto. Tente outro modelo.",
          invalid_answer:
            "O modelo respondeu fora do formato. Tente de novo ou escolha outro modelo.",
          error: "A leitura falhou. Tente de novo.",
        },
        failurePriceChanged: (preco: number | null) =>
          preco === null
            ? "O preço desta leitura mudou. Confira o botão antes de clicar de novo."
            : `O preço desta leitura mudou para ${sparks(preco)} ⚡. Confira o botão antes de clicar de novo.`,
        failureNoBalance: (preco: number | null, saldo: number | null) =>
          preco === null || saldo === null
            ? "Saldo insuficiente para esta leitura."
            : `Saldo insuficiente: a leitura custa ${sparks(preco)} ⚡ e a carteira tem ${sparks(saldo)} ⚡.`,
        notCharged: "Nada foi cobrado.",
        /**
         * A resposta perdida. Nenhuma destas frases diz "nada foi cobrado" — só a
         * última, e ela só aparece depois de o servidor responder que a leitura
         * não existe, com o clique velho o bastante para não poder mais existir.
         */
        lostFirst:
          "A resposta desta leitura se perdeu no caminho. Ela pode ter sido feita e cobrada — confira antes de ler de novo.",
        lostAgain:
          "Ainda não há leitura gravada deste clique. Ela pode estar terminando — confira de novo em instantes.",
        lostCheck: "Conferir · 0 ⚡",
        lostChecking: "Conferindo…",
        neverMade: "Nenhuma leitura deste clique foi gravada, e nada foi cobrado. Pode ler de novo.",
      },

      /**
       * O aviso de público — decisão do dono, 27/09/2026; lista v2, 02/10/2026.
       *
       * Não acusa: quem digitou «infantil» pode ter razão. Diz a consequência —
       * a palavra muda a peça que a IA desenha — e deixa a pessoa decidir. Nunca
       * remoção silenciosa: o texto só muda no clique.
       */
      audience: {
        title: "Revisão opcional de público e tamanho",
        hint: "Termos de gênero, idade ou tamanho podem influenciar a imagem. Mantenha os que estiverem corretos. Clique no × para remover um termo.",
        inName: "No Nome",
        inDescription: "Na Descrição",
        removeHint: (termo: string) => `Tirar «${termo}» do texto`,
        /** O ponto amarelo no «?» (T1d): o aviso continua, só mudou de lugar. */
        dot: "Revisão opcional de termos. Você pode gerar sem editar.",
      },

      /**
       * O «?» da descrição — T1d, 16/12/2026 (docs/plano-tiktok-shop.md). Passar
       * o mouse mostra o texto; o clique abre o campo dentro do próprio card.
       */
      hint: {
        open: "Ver e editar a descrição",
        close: "Fechar a descrição",
        empty: "Sem descrição ainda.",
        emptyHint: "Clique no ? para escrever ou colar — ou use «Ler a foto».",
        editHint: "Clique no ? para editar.",
        closeButton: "Fechar",
      },
      /** O saldo, sob a linha discreta de «Ler a foto» (o preço mora no botão). */
      readingBalance: (saldo: number) => `Saldo: ${sparks(saldo)} ⚡`,
    },
    pose: {
      title: "Input de Pose/Ângulo",
      choose: "Escolher imagem de pose",
      replace: "Trocar a imagem",
      loading: "Carregando…",
      instructionPlaceholder: "o que aproveitar desta pose (opcional)",
      hint: "Enquanto conectado, o seletor de Ângulo do bloco fica em pausa.",
      emptyHint: "Escolha uma imagem para poder conectar este input.",
      outputHandle: "Liga a um bloco de geração",
      remove: "Tirar este input do canvas (a imagem fica na galeria)",
    },
    scene: {
      title: "Input de Cenário",
      choose: "Escolher foto do lugar",
      replace: "Trocar a foto",
      loading: "Carregando…",
      instructionPlaceholder: "o que aproveitar deste lugar (opcional)",
      hint: "Só o lugar entra: pessoas e objetos da foto ficam de fora.",
      emptyHint: "Escolha uma foto para poder conectar este input.",
      outputHandle: "Liga a um bloco de geração",
      remove: "Tirar este input do canvas (a foto fica na galeria)",
    },
    prompt: {
      title: "Input de Prompt",
      hint: `Ligue num Gerar Imagem, num Gerar Vídeo ou no bloco «${CLIP_BLOCK}». O texto entra junto com o que estiver escrito no bloco.`,
      outputHandle: `Liga a um Gerar Imagem, a um Gerar Vídeo ou ao bloco «${CLIP_BLOCK}»`,
      remove: "Tirar este input do canvas (o texto sai junto)",
      /** No bloco que recebe: o texto que chegou pelo fio. */
      fromCard: "Do Input de Prompt",
      tooLong: (tem: number, cabe: number) =>
        `O texto do bloco somado ao do Input de Prompt tem ${tem.toLocaleString("pt-BR")} letras, e cabem ${cabe.toLocaleString("pt-BR")}. Encurte um dos dois.`,
    },
    sheet: {
      title: "Input de Character Sheet",
      choose: "Escolher folha",
      replace: "Trocar a folha",
      loading: "Carregando…",
      instructionPlaceholder: "o que reforçar desta folha (opcional)",
      hint: "Soma com a personagem mencionada por @, não substitui.",
      emptyHint: "Escolha uma folha para poder conectar este input.",
      outputHandle: "Liga a um bloco de geração",
      remove: "Tirar este input do canvas (a folha fica na galeria)",
    },
    /** A lápide do card antigo de Produto, que saiu do Arsenal em 10/08/2026. */
    legacyProduct: {
      title: "Produto (card antigo)",
      body:
        "Este tipo de card saiu. Use Input de Produto na seção Inputs — as fotos " +
        "continuam na galeria. Pode remover este card.",
      remove: "Remover este card antigo",
    },
  },

  /** The generation blocks on the canvas — docs/nodes-geracao.md. */
  /**
   * O bloco Gerar Vídeo — a frente de vídeo, ciclo 1.
   *
   * Separado de `generation` de propósito: as duas telas se parecem e **não são
   * a mesma**. Vídeo não tem quantidade, não tem formato, não tem qualidade, não
   * tem ajustes de cena e não aceita `@` — e uma seção compartilhada com cinco
   * campos ignorados de um lado é como as duas começam a divergir por dentro
   * enquanto parecem iguais por fora.
   */
  /**
   * O Estilo — um nome só, nos dois blocos (docs/plano-estilos-video.md §3.1).
   *
   * Os nomes dos estilos e dos ajustes moram no cardápio (`lib/styles/menu.ts`),
   * como os do dicionário da ficha: são dado do catálogo. Aqui fica o que é tela.
   */
  /** A janela «Produtos do TikTok» (docs/plano-tiktok-produtos.md, P1b). */
  shop: {
    title: "Produtos do TikTok",
    hint: "Escolha um produto do TikTok Shop e o card nasce pronto.",
    account: "Conta de afiliado",
    since: (day: string) => `ligada em ${day}`,
    field: "Nome do produto",
    search: "Buscar",
    sorts: {
      "best-sellers": "Mais vendidos",
      "highest-commission": "Maior comissão",
      "lowest-price": "Menor preço",
    },
    priceOrder: "Ordenado pelo preço com desconto, que não aparece aqui.",
    use: "Usar produto",
    listing: "Ver anúncio",
    noPhoto: "Prévia indisponível",
    /** Nothing to bring: the product is not offered. */
    noListingPhoto: "Anúncio sem foto",
    openAccounts: "Abrir contas do TikTok",
    earn: (value: string) => `Ganha cerca de ${value}`,
    rate: (rate: string) => `Comissão de ${rate}`,
    priceRange: (from: string, to: string) => `de ${from} a ${to}`,
    sold: (n: number) =>
      `${n.toLocaleString("pt-BR", n >= 10_000 ? { notation: "compact", maximumFractionDigits: 1 } : {})} vendidos`,
    loading: "Buscando produtos…",
    more: "Ver mais",
    end: "Acabou: estes são todos os produtos desta busca.",
    nothing: {
      title: "Nenhum produto com essas palavras.",
      text: "Use menos palavras.",
      empty: "Nenhum produto para mostrar agora.",
    },
    retry: "Tentar de novo",
    slowDown: (seconds: number | null, older: boolean) =>
      `Espere ${seconds === null ? "um pouco" : `${seconds} segundos`}${older ? ". A busca anterior continua abaixo." : " e busque de novo."}`,
    failures: {
      "no-answer": "O TikTok não respondeu agora.",
      "too-many": "Muitas buscas seguidas. Espere um minuto.",
    },
    noAccount: {
      title: "Ligue a sua conta de afiliado para ver os produtos.",
      text: "Sem conta, copie a foto do produto e cole no card.",
    },
    relink: {
      "needs-login": {
        title: "O TikTok pediu para ligar a conta de afiliado de novo.",
        text: "A ligação para publicar não muda.",
      },
      "missing-permission": {
        title: "A busca de produtos ficou desmarcada no TikTok.",
        text: "Ligue de novo e, na tela do TikTok, deixe todos os acessos ligados.",
      },
      "not-released": {
        title: "O TikTok ainda não liberou essa conta para divulgar produtos.",
        text: "Publicar e colar a foto continuam funcionando.",
      },
    },
  },
  /** A biblioteca de estilos — docs/plano-estilos-video.md §3.5 (E4). */
  styleLibrary: {
    title: "Biblioteca de estilos",
    subtitleBlock: "Escolha um estilo para este bloco.",
    subtitleFlow: "Escolha um estilo e o fluxo nasce pronto no canvas: falta só a foto do produto.",
    open: "Ver a biblioteca",
    close: "Fechar",
    loading: "Abrindo a biblioteca…",
    failed: "Não deu para abrir a biblioteca agora. Tente de novo.",
    house: "Da casa",
    team: "Salvos e publicados",
    mine: "Meus estilos",
    mineEmpty: "Nenhum ainda. Gostou de um vídeo? No Resultado dele, «Salvar como estilo».",
    noExample: "sem exemplo ainda",
    exampleFrom: "Exemplo:",
    needsProduct: "pede produto",
    faceless: "sem rosto",
    use: "Usar",
    publish: "Publicar para todos",
    unpublish: "Tirar da biblioteca de todos",
    published: "publicado",
    remove: "Apagar",
    removeConfirm: "Apagar este estilo? O vídeo da galeria fica; sai só o exemplo da biblioteca.",
    sidebarTitle: "Biblioteca de estilos",
    sidebarHint: "O fluxo pronto, a partir de um estilo",
    flowWaiting: "Esperando a imagem: use «Usar no fluxo» na imagem que sair, e ela chega aqui sozinha.",
    save: {
      action: "Salvar como estilo",
      title: "Salvar como estilo",
      name: "Nome",
      namePlaceholder: "O motor dá um nome, se você não der",
      base: "Estilo de base",
      confirm: "Salvar",
      cancel: "Cancelar",
      saving: "Salvando…",
      saved: "Salvo na biblioteca:",
      failed: {
        invalid: "Escolha o estilo de base.",
        not_found: "Este vídeo não foi encontrado na sua galeria.",
        not_video: "Só um vídeo vira estilo.",
        copy_failed: "Não deu para copiar o vídeo para a biblioteca. Tente de novo.",
        error: "Não deu para salvar agora. Tente de novo.",
      },
    },
  },
  styles: {
    /** O visual da personagem no Gerar Imagem (P5c). */
    look: {
      label: "Visual da personagem",
      base: "Base",
      noBody: "Este visual não tem foto de corpo: vai o corpo da base.",
    },
    commercial: {
      label: "Modo de criação",
      mixedVersions: "Escolha uma única versão salva da personagem, a partir de @v1.",
      versionLoading: "Conferindo a versão escolhida…",
      versionFailed: "Não foi possível carregar essa versão. Confira o número depois do @v.",
      muted: "As fotos estão conectadas, mas as referências estão desligadas.",
      standard: "Padrão do canvas",
      capture: "Captura",
      view: "Vista",
      auto: "Automática",
      captures: { selfie: "Selfie no espelho", fixa: "Câmera fixa" },
      secondMirror: "Mostrar as costas em um segundo espelho",
      views: {
        frente_fixa: "Frontal", costas: "Costas",
        lado: "Lateral", tres_quartos: "Três quartos", detalhe: "Detalhe",
      },
      shots: {
        frente: "Selfie frontal com o celular cobrindo o rosto. Um único espelho, sem reflexo das costas.",
        frente_fixa: "Câmera fixa de frente, com rosto visível e mãos livres, sem celular nem espelho.",
        espelhos: "Selfie frontal com o celular cobrindo o rosto. Um segundo espelho mostra as costas da mesma peça.",
        costas: "Vista de costas com a peça inteira e o rosto fora de vista.",
        lado: "Vista lateral da peça com o rosto fora do quadro.",
        tres_quartos: "Vista em três quartos para mostrar a frente e o caimento lateral, sem o rosto.",
        detalhe: "Close do acabamento da peça no corpo, sem o rosto.",
      },
      modes: { provador_virtual: "Provador virtual comercial", catalogo_produto: "Catálogo sem modelo" },
      hints: {
        provador_virtual: "Ligue o Produto e uma foto, folha ou @ de um avatar adulto. O padrão é a selfie frontal, mesmo com fotos de costas.",
        catalogo_produto: "Ligue as fotos do produto. Mesmo que apareça alguém na foto, a direção pede a peça sozinha.",
      },
      directions: {
        provador_virtual: "Selfie no espelho com o celular cobrindo o rosto. Preservar a silhueta da personagem e o corte, a cor e os detalhes da peça.",
        catalogo_produto: "Foto do produto sem modelo, com luz uniforme e fundo limpo. Preservar as cores, os materiais e o acabamento.",
      },
      issues: {
        back: "Marque a foto das costas no Produto para usar essa vista.",
        changedProduct: "As fotos ou os lados mudaram desde a preparação. Restaure o Produto original antes de gerar as costas.",
        mirror: "Para mostrar o reflexo das costas, ative o segundo espelho na selfie ou ajuste o texto.",
        views: "Para duas fotos, gere uma vista por vez e ajuste o texto. Para uma única foto com reflexo, ative o segundo espelho.",
        pair: "Marque Frente e Costas no mesmo card de Produto para usar os dois espelhos.",
        side: "Marque a foto do lado no Produto para usar a vista lateral.",
        front: "Marque Frente no Produto ou escolha uma vista disponível em Câmera fixa.",
        direction: "A composição escolhida difere do texto. Use Automática ou ajuste a direção no prompt.",
        product: "Conecte uma foto no card Produto. Pode usar Outras fotos.",
        identity: "Indique a personagem com uma Imagem, uma folha ou um @.",
        catalog: "No catálogo, mantenha só as fotos do produto e o cenário. Retire o @, a pose e imagens avulsas da personagem.",
        conflict: "Use uma única fonte para a personagem. Confira se a mesma foto entrou em papéis diferentes.",
      },
      summary: "Prévia da direção",
      continuity: "Foto frontal",
      matchFront: "Vista de costas no mesmo ambiente, com o enquadramento, a luz e o visual da foto frontal. Confira os detalhes antes de animar.",
      products: "Produto",
      identities: "Personagem",
      scenes: "Cenário",
      poses: "Pose",
      preview: "Conferir prompt sem gastar Sparks",
      loading: "Preparando prévia…",
      failed: "Não foi possível montar a prévia. Confira os dados do bloco e tente novamente.",
      pending: "Os trechos em português serão traduzidos ao gerar.",
      paused: "Seus ajustes anteriores voltam ao selecionar Padrão do canvas.",
    },
    label: "Estilo",
    none: "Sem estilo",
    noneHint: "Escolha um estilo e o motor dirige a cena por você.",
    fromImage: "veio da imagem",
    adjustments: "Ajustes",
    adjustmentsNote: "opcional — o motor já escolheu",
    auto: "O motor escolhe",
    autoCamera: "A do estilo",
    autoFinish: "O do estilo",
    movement: "Movimentos",
    camera: "Câmera",
    angle: "Ângulo",
    scenario: "Cenário",
    body: "Corpo",
    finish: "Acabamento",
    /** O campo de texto, quando o estilo é quem dirige. Vazio é o caso normal. */
    extra: "Dizer algo a mais",
    extraNote: "opcional",
    extraInUse: "em uso",
    extraVideoPlaceholder: "Ex.: no fim, ela joga o cabelo para trás.",
    /** A personagem sem digitar @: a lista escreve a menção no texto. */
    character: "Personagem",
    characterNone: "Ninguém em especial",
    characterNoVersion: "salve uma versão dela antes",
    characterManyHint: "O texto chama mais de uma personagem. Deixe uma só.",
    /** Os avisos, sempre antes do clique. */
    needsProduct: (estilo: string) =>
      `${estilo} pede um produto. Ligue um Input de Produto neste bloco.`,
    productMuted: "O produto está ligado, mas não vai entrar: as referências estão desligadas.",
    productUnmute: "Usar as referências",
    poseRules: "A foto do Input de Pose decide o enquadramento.",
    /** Quanto do corpo aparece — escolha, nunca regra (decisão do dono, 15/12/2026). */
    frame: "Enquadramento",
    frameAuto: {
      corpo_inteiro: "O motor escolhe (corpo inteiro)",
      ate_a_barra: "O motor escolhe (a roupa inteira, sem os pés)",
    },
    plainFootwear:
      "Os pés aparecem e não há calçado ligado: o motor pede um calçado simples. Para escolher qual, ligue um Input de Produto com ele.",
    mirror: "Espelho",
    mirrorAuto: (entra: boolean) =>
      entra ? "O motor escolhe (com espelho)" : "O motor escolhe (sem espelho)",
    mirrorNeedsBack: (peca: string) =>
      peca
        ? `Para mostrar as costas, no espelho ou numa imagem de costas, ponha a foto de costas em «${peca}».`
        : "Para mostrar as costas, no espelho ou numa imagem de costas, ponha a foto de costas no Input de Produto.",
    /** A imagem de costas (E5c). */
    backPhotoMissing: (peca: string) =>
      peca
        ? `Para a imagem de costas, ponha a foto de costas em «${peca}». Sem ela, o modelo inventaria.`
        : "Para a imagem de costas, ponha a foto de costas no Input de Produto. Sem ela, o modelo inventaria.",
    frontHeard: "A imagem de frente ligada dá a pessoa, a roupa e o lugar. Aqui muda só o lado.",
    /** No vídeo: o modelo só recebe a imagem de partida. */
    backInVideo:
      "As costas da roupa só aparecem no espelho da imagem de partida, ou com uma imagem ligada em «De costas».",
    backFromImage: "Ela vira e mostra as costas, copiadas da imagem «De costas».",
    cameraAway: "Afastar mostra o que está fora da imagem — o modelo inventa essa parte.",
    characterFromCard: "A personagem vem do Input de Prompt ligado.",
    scenarioFromCard: "O cenário é o da imagem ligada.",
    drawingPausesFinish: "O acabamento é de fotografia e não entra neste Visual.",
    emptyRequest: "Ligue um produto, escolha uma personagem ou escreva algo.",
    /** No cartão Resultado: com que estilo a imagem nasceu. */
    cardPrefix: "Estilo:",
  },
  /** «Criar um vídeo» (por dentro, `clip`): o que é só dele. O resto vem de `videoNode`. Frases: partes/imagem.md (Iris) e partes/motor.md. */
  clipNode: {
    title: CLIP_BLOCK,
    remove: "Remover bloco",
    emptyResult: "O vídeo aparece aqui",
    needInput: "Ligue um texto ou uma imagem.",
    ready: "Pronto para gerar.",
    waitingImage: "Aguardando a imagem.",
    imageGone: "Imagem indisponível. Escolha outra.",
    needSpeech: "Falta a fala.",
    motion: {
      clash: "Movimento incompatível",
      wired: "Trecho ligado",
      waiting: "Esperando o vídeo do movimento.",
      noPicture: "Falta a imagem.",
      ready: "Imagem e movimento prontos.",
      stillNeeded: "Obrigatória: é ela que copia o movimento.",
      paused: "Com o movimento ligado, a fala e os Ajustes ficam de fora. Voltam quando o fio sair.",
    },
    generatingHint:
      "Um vídeo leva de 1 a 5 minutos, conforme o modelo e a duração. Pode fechar a aba: o resultado fica salvo.",
    fromCard: "card conectado",
    soundForVoice: "Som ligado: a voz do modelo precisa dele.",
    mentionRefused: "Neste bloco o @ não funciona, nem no texto nem na fala. Na fala, escreva “arroba”.",
    /** As instruções dos cards de imagem, e o texto somado. */
    note: {
      check: (n: number) => `Confira a imagem ${n}`,
      mention: (n: number) => `No card da imagem ${n}, tire o @ da instrução.`,
      quotes: (n: number) => `No card da imagem ${n}, feche as aspas da instrução.`,
      samePhoto: (numbers: readonly number[], use: number) => `As imagens ${new Intl.ListFormat("pt-BR").format(numbers.map(String))} são a mesma foto. Na instrução, use imagem ${use}. A foto entra uma só vez, como Primeira cena.`,
      movement: (numbers: readonly number[]) =>
        numbers.length === 1
          ? `A instrução do card da imagem ${numbers[0]} não entra com o Movimento. Escreva no texto.`
          : `As instruções dos cards das imagens ${new Intl.ListFormat("pt-BR").format(numbers.map(String))} não entram com o Movimento. Escreva no texto.`,
      model: (numbers: readonly number[]) =>
        numbers.length === 1
          ? `A instrução do card da imagem ${numbers[0]} não entra com este modelo.`
          : `As instruções dos cards das imagens ${new Intl.ListFormat("pt-BR").format(numbers.map(String))} não entram com este modelo.`,
      longState: "Texto longo demais",
      tooLong: "O texto, a fala, a trilha e a instrução do card não cabem juntos. Encurte um deles.",
    },
    product: {
      hint: "Todas as imagens entram no pedido. Toque nas imagens com seta para mudar o papel.",
      count: (cards: number, photos: number, limit: number) => `${cards} ${cards === 1 ? "card" : "cards"} · ${photos} de ${limit} fotos`,
      cards: (cards: number, photos: number) => `${cards} ${cards === 1 ? "card" : "cards"} · ${photos} ${photos === 1 ? "foto" : "fotos"}`,
      shots: (n: number) => `${n} fotos`,
      noRefs: (model: string, product: boolean, scenery: boolean, swap: boolean) => {
        const what = product && scenery ? "o Produto e o Cenário" : product ? "o Produto" : "o Cenário";

        return `O ${model} não usa imagem de referência. ${swap ? `Troque de modelo para ${what} ${product && scenery ? "entrarem" : "entrar"}.` : `Desligue ${what}.`}`;
      },
      over: (have: number, fromProduct: number, numbers: readonly number[], limit: number, model: string, swap: boolean) => {
        const where = numbers.length === 1 ? `do Produto, a imagem ${numbers[0]}` : `dos Produtos, imagens ${new Intl.ListFormat("pt-BR").format(numbers.map(String))}`;
        const extra = have - limit;

        return `Você ligou ${have} imagens (${fromProduct} ${fromProduct === 1 ? "é" : "são"} ${where}), e o ${model} aceita até ${limit}. ${swap ? "Troque de modelo, desligue" : "Desligue"} ${extra === 1 ? "uma ou tire uma foto" : `${extra} ou tire fotos`} do Produto.`;
      },
      noText: "Com imagens de referência, o vídeo sai sempre com som, e a proporção se escolhe.",
      motionState: "Confira o Movimento",
      noMotion: "O Produto não copia movimento. Desligue o Movimento ou use um Input de Imagem.",
      onlyFirst: "A foto do Produto já é a Primeira cena. Desligue um dos dois ou ligue outra imagem.",
      onlyFirstState: "Confira o Produto",
      shared: (n: number, product: number, storyboard: boolean) =>
        storyboard
          ? `A imagem ${n} já entra como Produto pela imagem ${product}. Para usá-la como Storyboard, retire essa foto do Produto.`
          : `A foto da imagem ${n} também está no Produto (imagem ${product}). Conta uma vez, como Produto.`,
      opens: (n: number, first: number) => `A imagem ${n} é a mesma foto da imagem ${first}, que abre o vídeo. Ela não vai como Storyboard.`,
      twins: (kept: number, other: number) => `As imagens ${kept} e ${other} são o mesmo Produto, com descrições diferentes. Vale a da imagem ${kept}.`,
      lost: (n: number, donors: readonly number[], description: boolean) =>
        `Todas as fotos do Produto da imagem ${n} já entram ${donors.length === 1 ? `pela imagem ${donors[0]}` : `pelas imagens ${new Intl.ListFormat("pt-BR").format(donors.map(String))}`}. ${description ? "A descrição" : "O nome"} da imagem ${n} não vai.`,
      cleaned: ({ number, named, at, quotes, inches }: { number: number; named: boolean; at: boolean; quotes: boolean; inches: boolean }) => {
        const marks = [at ? "o @" : "", quotes ? "as aspas" : ""].filter(Boolean).join(" e ");
        const done = [
          marks ? `retiramos ${marks} ${named ? "do nome" : "da descrição"}` : "",
          inches ? "trocamos as aspas após o número por polegadas" : "",
        ].filter(Boolean).join(" e ");

        return `Imagem ${number} · No pedido, ${done}. O card não muda.`;
      },
      tooLong: "O texto, a fala e a descrição do Produto não cabem juntos. Encurte um deles.",
      crop: (ratio: string, n: number, refused = false) =>
        `No formato ${ratio}, a imagem ${n} fica pequena demais. Escolha outro formato ou uma foto maior.${refused ? " Nada foi cobrado." : ""}`,
      cropState: "Foto pequena",
    },
    /** A dica da entrada de imagem, que no Gerar Vídeo é outra. */
    picturePort: { name: "Imagens", hint: "Ligue um Resultado ou um Input de Imagem, Produto ou Cenário. O modelo define o limite de fotos." },
    errors: {
      prompt_too_long: "O texto, a fala, a trilha e a instrução do card juntos ficaram longos demais. Encurte um deles. Nada foi cobrado.",
      motion_image_size:
        "A imagem é pequena demais ou não abre. Envie uma com 300 pixels ou mais no menor lado, ou troque de modelo. Nada foi cobrado.",
      missing_reference: "A imagem ou o vídeo do movimento não foi encontrado. Ligue de novo. Nada foi cobrado.",
      mention_not_supported:
        "Neste bloco o @ não funciona, nem no texto nem na fala. Na fala, escreva “arroba”. Nada foi cobrado.",
    },
    voice: {
      title: "Voz e trilha",
      dialogNote: "A voz e a trilha deste vídeo.",
      chosen: "do modelo",
      none: "Sem fala",
      noneHint: "Só a cena.",
      noneMusic: "Sem fala, você ainda pode pedir música.",
      noneQuoted: "O que está entre aspas no texto continua no pedido.",
      model: "A voz do modelo",
      modelHint: "O próprio modelo fala, junto com o som da cena.",
      turnsSoundOn: "Liga o som.",
      turnsSoundOnFor: (sparks: number) => `Liga o som: mais ${sparks} ⚡.`,
      noSound: "Este modelo não gera som. Escolha outro modelo.",
      varies: "A voz muda a cada vídeo, e a fala pode não sair.",
      textLabel: "O que a voz diz",
      tooLong: "A fala passou de 1.000 caracteres. Encurte para gerar.",
      speakerLabel: "Quem fala",
      speakers: { on_camera: "Alguém na cena", narrator: "Narrador" },
      speakerHints: {
        on_camera: "Alguém que aparece no vídeo diz a frase.",
        narrator: "Uma voz de fora da cena diz a frase.",
      },
    },
    music: {
      label: "Trilha sonora",
      placeholder: "Ex.: piano calmo, de fundo",
      hint: "Opcional. Em branco, o modelo decide.",
      hintBoard: "Opcional. Em branco, pedimos um vídeo sem música.",
      chosen: "com trilha",
      sound: "Som ligado: a trilha precisa dele.",
      noSound: "Este modelo não gera som. Troque de modelo ou apague a trilha.",
      tooLong: "A trilha passou de 300 caracteres. Encurte para gerar.",
      quotes: "Confira as aspas da trilha: abra e feche cada uma.",
    },
    board: {
      question: "O que é esta imagem",
      firstScene: "Primeira cena",
      storyboard: "Storyboard",
      firstHint: "O vídeo começa com esta imagem. Se ela mostra várias cenas em sequência, escolha Storyboard.",
      hint: "Pedimos ao modelo que siga a ordem dos quadros sem mostrar a folha. Se várias pessoas falam, diga quem fala e escreva cada fala entre aspas no texto.",
      ready: "Storyboard pronto.",
      readyWithText: "Storyboard e texto prontos.",
      sound: "No Storyboard, o vídeo sai sempre com som.",
      noMotion: "O Storyboard não copia movimento. Desligue o Movimento ou escolha «Primeira cena».",
      unavailable: "Nenhum modelo com Storyboard está disponível agora. Escolha «Primeira cena» ou tente mais tarde.",
    },
    roles: {
      title: (n: number, limit: number) => (limit > 1 ? `Imagens · ${n} de ${limit}` : `Imagens · ${n}`),
      allGo: "Todas as imagens entram no pedido. Toque numa para dizer como usá-la, se quiser.",
      twoGo: "As duas viraram referência. Toque numa para dizer como usá-la, se quiser.",
      name: (n: number) => `Imagem ${n}`,
      menuTitle: (n: number) => `Imagem ${n} · O que ela é? (opcional)`,
      character: "Personagem",
      product: "Produto",
      setting: "Cenário",
      none: "Referência",
      short: { first: "Primeira cena", storyboard: "Storyboard", character: "Personagem", product: "Produto", setting: "Cenário", none: "Referência" },
      previous: "Imagens anteriores",
      next: "Próximas imagens",
      page: (page: number, pages: number) => `${page} de ${pages}`,
      needText: "Falta o texto da cena.",
      ready: "Imagens e texto prontos.",
      hint: "As imagens servem de referência: o vídeo não começa em nenhuma delas. Várias pessoas falando? Escreva cada fala entre aspas no texto.",
      sound: "Com imagens de referência, o vídeo sai sempre com som.",
      noMotion: "As imagens de referência não copiam movimento. Desligue o Movimento ou escolha «Primeira cena».",
      noMotionMany: "Para copiar o movimento, deixe só uma imagem ligada como Primeira cena. Para usar várias, desligue o Movimento.",
      unavailable: "Nenhum modelo com imagens de referência está disponível agora. Escolha «Primeira cena» ou tente mais tarde.",
      over: (have: number, limit: number, model: string, swap: boolean) =>
        `Você ligou ${have} imagens, e o ${model} aceita ${limit === 1 ? "1" : `até ${limit}`}. ${swap ? "Troque de modelo ou desligue" : "Desligue"} ${have - limit === 1 ? "uma" : have - limit}.`,
      firstClash: (n: number, model: string, swap: boolean) =>
        `O ${model} não combina «Primeira cena» com outras imagens. Escolha outra opção na imagem ${n}${swap ? " ou troque de modelo" : ""}.`,
      overState: "Limite de imagens",
      clashState: "Primeira cena incompatível",
      unfitState: "Modelo incompatível",
      citedState: (numbers: readonly number[]) => (numbers.length === 1 ? `Imagem ${numbers[0]} não ligada` : "Imagens não ligadas"),
      offer: (name: string, sparks: number) => `Vídeo com ${name} · ${sparks.toLocaleString("pt-BR")} ⚡`,
      use: (name: string) => `Usar ${name}`,
      same: (numbers: readonly number[], role: string, marked: boolean) =>
        `As imagens ${new Intl.ListFormat("pt-BR").format(numbers.map(String))} são a mesma foto. Contam uma vez${marked ? `, como ${role}` : ""}.`,
      missing: (n: number) => `Falta a imagem ${n}. Adicione uma foto ou desligue esse card.`,
      cited: (numbers: readonly number[]) => {
        if (numbers.length === 1) return `O texto cita a imagem ${numbers[0]}. Ligue essa imagem ou corrija o número no texto.`;
        const named = numbers.length > 3 ? `${numbers.slice(0, 3).join(", ")} e outras` : new Intl.ListFormat("pt-BR").format(numbers.map(String));

        return `O texto cita as imagens ${named} que não estão ligadas.`;
      },
      noRefs: (model: string, swap: boolean) => `O ${model} não usa imagem de referência. ${swap ? "Troque de modelo ou escolha" : "Escolha"} «Primeira cena».`,
      citing: (numbers: readonly number[]) =>
        numbers.length === 1 ? `O texto cita a imagem ${numbers[0]}.` : `O texto cita as imagens ${new Intl.ListFormat("pt-BR").format(numbers.map(String))}.`,
      firstCut: (n: number, ratio: string) => `A imagem ${n} será cortada para caber em ${ratio}.`,
      firstMaybeCut: (n: number, ratio: string) => `Se a imagem ${n} tiver outra proporção, será cortada para caber em ${ratio}.`,
      tooManyCards: (have: number, limit: number) => `Há ${have} cards ligados, com fotos repetidas, e cabem até ${limit}. Desligue ${have - limit} ${have - limit === 1 ? "repetida" : "repetidas"}.`,
      tooManyNotes: (have: number, limit: number) => `Há ${have} instruções para a mesma foto. Cabem ${limit}. Apague ${have - limit}.`,
      notesState: "Limite de instruções",
      upTo: (limit: number) => `Até ${limit} imagens`,
      one: "1 imagem",
    },
    line: {
      noSound: "Este modelo não gera som. Troque de modelo ou escolha «Sem fala».",
      empty: "Escreva o que a voz diz, com palavras ou números.",
      quotes: "A fala usa os três tipos de aspas. Tire um deles.",
      broken: "Há um caractere quebrado no texto ou na fala. Apague e escreva de novo.",
      translated: "Este modelo traduz a fala em português para inglês. Para manter o português, troque de modelo.",
      long: "A fala talvez não caiba. Encurte ou aumente a duração.",
      both: "O que está entre aspas no texto continua no pedido. A fala de «Voz e trilha» também vai.",
      bothLong: "O que está entre aspas no texto continua no pedido. A fala de «Voz e trilha» também vai. Se ambos forem fala, talvez não caibam.",
    },
    adjust: {
      dialogNote: "Sem escolher, o texto decide.",
      camera: "Câmera",
      cameraAuto: "Automática",
      cameras: {
        still: "Parada",
        handheld: "Na mão",
        push_in: "Aproxima",
        pull_back: "Afasta",
        orbit: "Gira em volta",
        follow: "Acompanha",
      },
      pace: "Ritmo",
      auto: "Automático",
      paces: { calm: "Calmo", natural: "Natural", lively: "Animado" },
      look: "Visual",
      looks: { realistic: "Realista", animation_3d: "Animação 3D", drawing: "Desenho" },
      lookFromPicture: "Com imagem ligada, o visual é o dela.",
    },
    animateImage: "Vamos animar a imagem.",
    imageAndText: "Imagem e texto prontos.",
    needsImage: "Ligue uma imagem ou escolha outro modelo.",
    speech: {
      owns: "Se for fala, pode não sair.",
      off: "Se for fala, ligue o som para ouvi-la.",
      none: "Se for fala, escolha um modelo com som.",
      translated: "Se for fala em português, este modelo traduz para inglês.",
      long: "Se for fala, talvez não caiba. Encurte ou aumente a duração.",
    },
    lockedSound: "O som vem do próprio modelo e não dá para desligar.",
    modelNeedsImage: "precisa de uma imagem",
    badQuotes: "Confira as aspas: abra e feche cada fala.",
    alreadySent: "O envio anterior já tinha chegado. Nada foi enviado de novo.",
    cropWarning: (ratio: string) => `A imagem vai ser recortada para ${ratio}.`,
    ratioDropped: (ratio: string) => `${ratio} indisponível. Vamos usar a proporção da imagem.`,
    queueFull: (n: number) => `${n} vídeos já estão na fila deste bloco.`,
    pendingClick: "Há um envio sem resposta. Tocar em gerar usa o mesmo pedido: ele não é enviado duas vezes. Se o primeiro não chegou, valem as opções e o preço de agora.",
    unansweredState: "Envio sem resposta",
    priceState: "Preço mudou",
    priceStale: "O preço deste modelo mudou. Recarregue a página para ver o novo.",
    retryRefused: (reason: string) => `Esta tentativa foi recusada. ${reason}`,
    pendingOnly: "O envio anterior continua sem confirmação.",
    ratioUnavailable: (ratio: string) => `${ratio} indisponível.`,
    textOut: "Texto fora deste pedido",
    ownRatios: (ratios: readonly string[]) =>
      `Este modelo entrega ${new Intl.ListFormat("pt-BR", { type: "disjunction" }).format(ratios)}. Outra proporção pode ser recortada.`,
    noStorage: "O navegador não deixou anotar este pedido, então nada foi enviado. Recarregue a página e tente de novo.",
    stillTitle: "Imagem de partida",
    stillOptional: "Opcional. Sem imagem, o vídeo nasce do texto.",
  },
  videoNode: {
    title: "Gerar Vídeo",
    configTitle: "Configuração",
    modelLabel: "Modelo",
    durationLabel: "Duração",
    /**
     * A configuração do clipe — modelo, qualidade, duração, proporção e som.
     * Tudo o que aparece ali vem do catálogo; estes são só os nomes das escolhas.
     */
    config: {
      loading: "Carregando os modelos…",
      modelLabel: "Modelo",
      versionLabel: "Versão",
      fromPrice: "a partir de",
      resolutionLabel: "Qualidade",
      durationLabel: "Duração",
      secondsWord: "segundos",
      aspectLabel: "Proporção",
      aspectFromImage: "Da imagem",
      aspectFixedHint: "Este modelo segue a proporção da imagem de partida.",
      soundLabel: "Som do modelo",
      soundOn: "Ligado — o modelo gera o som da cena",
      soundOff: "Desligado — o clipe sai sem som",
      soundUnavailable: "Este modelo gera o vídeo sem som",
      soundOwn: "O som vem do próprio modelo. A fala pode não sair.",
      soundSamePrice: "mesmo preço",
      soundHint: "É o som ambiente que o próprio modelo cria. A voz da personagem é outra etapa.",
      summarySound: "com som",
      summarySilent: "sem som",
      /** T1g (17/12/2026): a barra de configuração, com menus. */
      modelDialogTitle: "Modelo de vídeo",
      modelDialogNote: "Cada modelo tem as suas qualidades, durações e preços. A escolha vale para este bloco.",
      modelFrom: (sparks: number) => `a partir de ${sparks} ⚡`,
      tagSound: "som do modelo",
      tagAlwaysSound: "som sempre ligado",
      tagSecondView: "aceita a imagem de costas",
      tagRange: (primeiro: string, ultimo: string) =>
        primeiro === ultimo ? primeiro : `${primeiro} a ${ultimo}`,
      aspectCrop: "recorta a imagem",
      aspectCropHint:
        "Este modelo segue a proporção da imagem de partida. Para entregar outra, a imagem é recortada antes de ir, sem esticar e procurando manter o assunto.",
      soundShort: "Som",
      soundTipOn: "Ligado: o modelo cria o som ambiente da cena.",
      soundTipOff: "Desligado: o vídeo sai sem som.",
      soundTipExtra: (sparks: number) => `Ligar soma ${sparks} ⚡.`,
      soundTipSame: "Ligar não muda o preço.",
      soundTipVoice: "A voz da personagem é outra etapa.",
      /** A barra quando há um Input de Movimento ligado (22/12/2026). */
      motionDialogTitle: "Modelo para copiar o movimento",
      motionDialogNote: "Só os modelos que copiam o movimento de um vídeo. O preço é o do trecho ligado.",
      motionDuration: "do trecho",
      motionDurationTip: "O vídeo tem a duração do trecho ligado na porta Movimento. Para mudar, escolha outro trecho no card.",
      motionSoundTip: "Copiar movimento entrega o vídeo sem som.",
      motionUnavailable: (seconds: number) => `não aceita ${seconds}s`,
      motionPrice: (sparks: number) => `${sparks} ⚡`,
      motionAspectHint: "A foto é recortada para esta proporção antes de ir. Prefira um trecho na mesma proporção.",
    },
    /** O que o bloco diz enquanto copia o movimento de um vídeo. */
    copyMotion: {
      label: "Copiando o movimento",
      clip: (name: string, seconds: number) => `${name} · ${seconds}s`,
      empty: "Escolha um trecho no Input de Movimento.",
      multiple: "Há mais de um movimento ligado. Deixe apenas um fio.",
      paused: "Ação do provador, estilo e Diretor ficam pausados.",
      textIgnored: (model: string) => `O ${model} não lê texto. O texto ligado fica fora deste pedido.`,
      backIgnored: "A foto de costas fica fora deste pedido.",
      gaze: "Olhar no celular",
      gazeTip: "Para selfie no espelho: pede que a pessoa mantenha o olhar na tela do celular.",
      gazeUnavailable: (model: string) => `O ${model} não recebe esta orientação.`,
      unavailable: "Nenhum modelo aceita este trecho.",
    },
    /** T1g: o que sai do cabeçalho e da borda direita do bloco. */
    tookTip: "Quanto tempo este vídeo levou para ficar pronto",
    costTip: (sparks: number) => `Custou ${sparks} Sparks`,
    continuePort: "Continuar",
    continueFree: "Não gasta Sparks.",
    ownTextLabel: "Texto deste bloco",
    ownTextNote: "O texto agora entra por um card de Texto, na porta amarela. Este continua valendo até você apagar.",
    adjustmentsDialogNote: "Escolha uma ação do provador ou mantenha o fluxo de estilos. A escolha vale ao fechar.",
    fittingMotion: {
      label: "Ação do provador",
      off: "Fluxo atual",
      actions: { auto: "Automática", lado: "Mostrar a lateral", costas: "Mostrar as costas", ajuste: "Ajustar a peça", giro: "Giro completo" },
      preview: {
        auto: "Desloca o peso suavemente e volta à posição inicial.",
        texto: "O texto dirige o movimento, mantendo a pessoa, a roupa e o ambiente.",
        lado: "Vira um quarto de volta e termina de perfil.",
        costas: "Vira meia volta e termina de costas.",
        ajuste: "Ajeita o tecido com a mão livre e retoma a postura inicial.",
        giro: "Mostra a lateral e as costas, completa uma volta e termina de frente.",
      },
      note: "Uma tomada sem fala. O texto é opcional. Se houver celular, ele permanece na mesma mão.",
      paused: "O estilo está em pausa. Selecione Fluxo atual para retomá-lo.",
      needsBack: "Para esta ação, ligue uma imagem diferente em De costas e use um modelo compatível com duas vistas.",
      short: "Um giro completo pode ficar rápido. Confira a duração e o preço antes de gerar.",
      previewLabel: "Movimento previsto",
    },
    stillTitle: "Imagem de partida",
    /** T1j: a descrição do bloco no Arsenal — «Conecte uma imagem» era o vazio do card, não o que ele faz. */
    sidebarHint: "Uma imagem vira vídeo, com movimento e som",
    stillEmpty: "Conecte uma imagem",
    stillEmptyHint:
      "Arraste um fio de um Input de Imagem ou de um Resultado até a borda esquerda deste bloco. O vídeo começa nessa imagem.",
    stillFromPrefix: "de",
    stillAlt: "Imagem que será animada",
    /** A segunda imagem (E5c): opcional, e só alguns modelos a recebem. */
    backTitle: "De costas (opcional)",
    backAlt: "Imagem de costas",
    backHint:
      "Ligue aqui a imagem de costas da mesma cena. O vídeo continua começando na imagem de partida.",
    backEmpty: "ligue a imagem de costas, e ela pode virar no vídeo.",
    backInUse: "referência para o movimento, sem definir o quadro final.",
    pair: {
      match: "A partida é a foto usada para gerar esta vista de costas.",
      different: "Esta vista de costas foi gerada a partir de outra foto. Confira a partida antes de gerar.",
      empty: "Falta ligar a imagem de partida.",
      unknown: "Não foi possível confirmar a foto de origem. Confira as duas vistas.",
      checking: "Conferindo a origem da vista de costas…",
      connect: "Usar a frente original como partida",
    },
    backSame: "é a mesma da partida. Ligue a imagem de costas.",
    backUnsupported: (modelo: string, aceitam: readonly string[]) =>
      aceitam.length > 0
        ? `o ${modelo} não usa esta imagem. Quem usa: ${aceitam.join(" e ")}.`
        : `o ${modelo} não usa esta imagem.`,
    /** O Kling recebe uma imagem; um card com várias entrega a primeira. */
    stillFirstOfMany: "Este card tem mais de uma foto — a primeira é a que será animada.",
    promptLabel: "Movimento · opcional",
    promptPlaceholder: "O que acontece no clipe? Deixe vazio para um movimento sutil.",
    /**
     * A recusa da menção, dita **antes** do clique. O Kling recebe uma imagem, e
     * ela já é a personagem — uma menção anexaria uma segunda folha que não tem
     * para onde ir. Aceitar e ignorar em silêncio seria cobrar por uma geração
     * que não fez o que a frase pedia.
     */
    mentionRefused:
      "Neste bloco a personagem entra pela imagem, não pelo @. Tire a menção do texto — o vídeo já começa no rosto que você conectou.",
    generate: "Gerar Vídeo",
    generatingHint: "Um clipe leva de 1 a 5 minutos, conforme o modelo e a duração. Pode fechar a aba: o resultado fica salvo.",
    costWillPrefix: "Custará",
    balanceLabel: "Saldo",
    resultTitle: "Resultado",
    emptyResult: "O vídeo aparecerá aqui",
    /**
     * O ELO — Frente Storyboard, Ciclo 1.
     *
     * Nome de **intenção**, nunca de implementação: "Extrair último frame"
     * descreve a máquina para quem só tem uma vontade, que é continuar a
     * história. E o rótulo diz que é **grátis** porque este botão fica a três
     * centímetros de um que anuncia "Custará 210 ⚡" — uma ação sem custo ao
     * lado de uma paga, sem dizer qual é qual, é a tela ensinando a hesitar.
     */
    continueTitle: "Continuar deste vídeo",
    continueSubtitle: "o último quadro vira a partida do próximo · sem custo",
    continueHint:
      "Lê o último quadro deste vídeo e o põe no canvas como imagem de partida do próximo bloco. Não chama nenhum modelo e não gasta Sparks.",
    continueWorking: "Lendo o último quadro…",
    /**
     * Nada é criado quando o par já está de pé — então a frase é a única coisa
     * que muda, e ela precisa dizer o que foi destacado e por quê.
     */
    continueExisting:
      "Este capítulo já está no fluxo — o card do quadro e o bloco dele foram destacados.",
    /**
     * As recusas da leitura, cada uma com o conserto na própria frase.
     *
     * `hidden_tab` é a que mais importa, e ela é medida: numa aba que não está
     * visível o navegador simplesmente não decodifica vídeo. Sem esta frase, o
     * sintoma seria uma espera de quinze segundos terminando em "não deu".
     */
    continueErrors: {
      /** A cláusula da 0.3 — o navegador só decodifica vídeo com a aba à frente. */
      aba_escondida:
        "Volte para esta aba para ler o último quadro: o navegador só decodifica vídeo com a " +
        "aba à frente. Nada foi perdido.",
      hidden_tab:
        "O navegador não lê vídeo com a aba escondida. Deixe esta janela na frente e clique de novo.",
      expired_link:
        "O link deste vídeo expirou — eles valem uma hora. Recarregue a página e tente de novo.",
      undecodable: "Não consegui ler este vídeo no navegador. Tente de novo em instantes.",
      tainted:
        "O navegador bloqueou a leitura deste quadro. Recarregue a página e tente de novo.",
      upload: "O quadro foi lido, mas não consegui guardá-lo. Tente de novo.",
      not_a_video: "Este resultado não é um vídeo.",
      error: "Não foi possível pegar o último quadro. Tente de novo.",
    },
    /** Diz o que sai e o que fica — os vídeos já gerados continuam na galeria. */
    remove: "Tirar este bloco do canvas (os vídeos já gerados ficam)",
    /** Os três estados de um trabalho, na caixinha e na moldura. */
    statusQueued: "Na fila",
    statusRunning: "Gerando",
    statusFailed: "Não deu",
    /** O botão que impede um node de ficar Gerando para sempre. */
    checkNow: "Verificar agora",
    checkNowHint:
      "Pergunta ao provedor o que houve com este trabalho. Útil quando o retorno demora mais do que o normal.",
    checking: "Verificando…",
    stillPending: "Ainda gerando do lado do provedor.",
    /** As recusas, cada uma com o conserto na própria frase. */
    errors: {
      images_too_heavy: "As fotos ficaram pesadas demais para este envio. Nada foi cobrado. Use menos imagens ou fotos mais leves.",
      too_many_images: "Há mais fotos do que este modelo aceita. Nada foi cobrado. Desligue algumas ou troque de modelo.",
      image_not_found: "O texto cita uma imagem que não está ligada. Nada foi cobrado. Corrija o número no texto ou ligue a imagem.",
      invalid: "Não foi possível enviar este pedido. Recarregue a página e tente de novo.",
      unauthenticated: "Sua sessão expirou. Recarregue a página para continuar.",
      not_configured:
        "O fornecedor de vídeo não está configurado neste ambiente. Avise o administrador.",
      webhook_not_configured:
        "O endereço de retorno do provedor não está configurado, então o vídeo sairia sem ter como voltar. Nada foi enviado e nada foi cobrado.",
      insufficient_balance: "Sparks insuficientes para este vídeo.",
      no_source_image: "Conecte uma imagem de partida antes de gerar.",
      no_prompt: "Ligue um texto dizendo o que aparece no vídeo, ou ligue uma imagem.",
      needs_image: "Este modelo precisa de uma imagem. Ligue uma ou escolha outro modelo. Nada foi cobrado.",
      quotes_unclear: "Confira as aspas: abra e feche cada fala. Nada foi cobrado.",
      speech_needs_sound:
        "Este pedido tem fala ou trilha, e o vídeo sairia sem som. Ligue o som ou escolha um modelo com som. Nada foi cobrado.",
      look_with_image: "Com imagem ligada, o visual é o dela. Recarregue a página e tente de novo. Nada foi cobrado.",
      price_changed: "O preço deste modelo mudou. Nada foi enviado nem cobrado. Recarregue a página para ver o novo.",
      too_slow: "Demorou demais para preparar o vídeo, e nada foi enviado nem cobrado. Tente de novo.",
      crop_too_small: "Recortada para este formato, a foto da Primeira cena fica pequena demais para este modelo. Escolha outro formato ou uma foto maior. Nada foi cobrado.",
      maybe_sent: "Este pedido pode já ter saído. Veja se o vídeo aparece aqui antes de gerar de novo.",
      missing_reference: "A imagem conectada não foi encontrada. Reconecte o card.",
      mention_not_supported:
        "Neste bloco a personagem entra pela imagem, não pelo @. Tire a menção do texto.",
      unsupported_duration: "Este modelo não vende esta duração.",
      motion_image_size:
        "A foto não serve para este modelo: ela é pequena ou comprida demais. Use uma foto maior, outra proporção ou outro modelo. Nada foi cobrado.",
      /** A ficha apontada sumiu do roteiro entre o clique e o pedido. */
      unknown_scene: "Essa cena não está mais no roteiro. Recarregue a página.",
      scene_busy:
        "Esta cena já tem um vídeo em andamento. Este pedido não foi enviado, e nada foi cobrado. " +
        "Se o vídeo não chegar, toque em «Verificar agora» na cena.",
      /**
       * Presente e errada custa o mesmo que ausente — com a diferença de que
       * não avisa. Medido em 28/08/2026: quatro clipes pagos, zero entregas.
       */
      webhook_url_invalid:
        "O endereço de retorno configurado não aponta para /api/webhooks/fal. " +
        "Sem ele o vídeo seria gerado, cobrado e nunca voltaria.",
      translation_failed:
        "Não foi possível traduzir a descrição do movimento. Tente de novo em instantes.",
      prompt_too_long:
        "O texto a mais ficou longo demais para ir junto com o estilo. Encurte um pouco e tente de novo — nada foi cobrado.",
      refused:
        "O provedor recusou animar esta imagem. Ajuste a descrição do movimento e tente de novo.",
      provider_account:
        "A conta do fornecedor de vídeo está sem saldo e recusou o pedido. Avise o administrador — nada foi cobrado de você.",
      error: "Não foi possível gerar o vídeo. Tente de novo.",
      /** O que a linha guarda quando o trabalho morre depois de enviado. */
      lost: "Perdemos o retorno deste trabalho.",
    },
  },
  /**
   * O bloco de Roteiro — FRENTE STORYBOARD · CICLO 2.
   *
   * Separado de `generation` e de `videoNode` pela mesma razão que aqueles dois
   * são separados entre si: as telas se parecem e não são a mesma coisa. Um
   * roteiro não tem resolução, não tem quantidade e não produz arquivo — e a
   * primeira frase que fosse reaproveitada de lá seria a que fala de imagem.
   */
  /**
   * A Máquina de Storyboard — FRENTE STORYBOARD · CICLO 3 · Fase 1.
   *
   * O trilho é espelho: cada frase aqui descreve um estado LIDO do banco, nunca
   * um rótulo gravado. E a Fase 1 não tem nenhum botão que gaste — botão sem
   * função não entra na tela.
   */
  machineNode: {
    title: "Máquina de Storyboard",
    sidebarHint: "Rege o roteiro inteiro: uma imagem por cena, e o vídeo depois",
    remove: "Tirar a Máquina do canvas. As imagens e os vídeos continuam no banco.",

    // ── As entradas, no topo ───────────────────────────────────────────────
    entradaRoteiro: "Roteiro",
    entradaRoteiroHint: "Ligue um bloco de Roteiro aqui. A Máquina rege as fichas dele.",
    entradaReferencias: "Referências",
    entradaReferenciasHint:
      "Cards de Input que entram em TODAS as cenas — o mesmo produto em dez imagens.",

    // ── Sem roteiro ligado ─────────────────────────────────────────────────
    semRoteiro: "Nenhum roteiro ligado",
    /**
     * O caminho pronto, ao lado da instrução de arrastar — e nesta ordem.
     *
     * O dono não achou o «Fluxo de Storyboard» na primeira vez e montou à mão o
     * que um clique fazia. O botão fica aqui porque **aqui é onde a pessoa está
     * olhando** no instante em que ele serve; a instrução de arrastar continua
     * embaixo porque quem já tem um Roteiro no canvas não quer um segundo.
     */
    semRoteiroAcao: "Criar o Roteiro ligado a esta Máquina",
    semRoteiroHint: "Ou arraste um fio de um bloco de Roteiro que já exista até a entrada «Roteiro», aqui em cima.",
    semFichas: "Este roteiro ainda não tem fichas.",
    semFichasHint: "Gere o roteiro no bloco de Roteiro e as cenas aparecem aqui.",
    carregando: "Lendo o roteiro…",

    // ── A recusa do segundo fio ────────────────────────────────────────────
    /** Um roteiro e uma Máquina são um para um — ver CanvasNotice.board_taken. */
    roteiroJaRegido:
      "Este roteiro já é regido por outra Máquina. Um roteiro tem uma Máquina só — " +
      "duas disputariam o estado das mesmas fichas.",
    maquinaJaOcupada:
      "Esta Máquina já rege outro roteiro. Corte o fio atual antes de ligar outro.",

    // ── A configuração ─────────────────────────────────────────────────────
    configTitle: "Configuração",
    modelLabel: "Modelo",
    qualidadeLabel: "Qualidade",
    formatoDoCanal: (canal: string) => `Formato: ${canal}`,
    formatoHint: "O formato vem do canal do roteiro — não é escolha da Máquina.",
    inputsSwitch: "Input Referências",
    /** Nasce desligada, invariante 12. Sem exceção para a Máquina. */
    inputsOff: "Desligada: as referências ficam conectadas e visíveis, e não entram na geração.",

    // ── Frente A′ · P3 — os três estados do produto ────────────────────────
    /**
     * Mesma frase do bloco de imagem (`generation.node.sceneProduct`), e uma
     * chave própria de propósito: os dois contextos podem divergir — lá é *esta*
     * cena, aqui são **todas** —, e o dia em que divergirem é melhor que sejam
     * duas linhas do que uma condicional dentro do texto.
     */
    produtoSoNome: (nome: string) =>
      `Esta cena tem um produto: ${nome}. Conecte um Input de Produto para a foto dele entrar.`,
    /** O estado do meio, o que engana — a chave nasce desligada. */
    produtoMudo: (fotos: number) =>
      fotos === 1
        ? "A foto do produto está conectada e MUDA. Ligue «Input Referências» para ela entrar."
        : `As ${fotos} fotos do produto estão conectadas e MUDAS. Ligue «Input Referências» para elas entrarem.`,
    /**
     * A emenda na linha de custo — exigência do dono, 06/09/2026.
     *
     * O aviso do trilho é onde se lê; a linha de custo é onde se decide. Um
     * número que promete seis imagens sem dizer que a foto ficou de fora é um
     * número que conta metade da verdade antes do clique.
     */
    portaoSemFoto: "sem a foto do produto — a chave está desligada",
    inputsOn: "Ligada: as referências entram em todas as cenas.",

    // ── O trilho ───────────────────────────────────────────────────────────
    trilhoTitle: "Cenas",
    cenaLabel: (ordem: number) => `Cena ${ordem}`,
    /** ✂ corte · ⇥ continuação — os mesmos glifos do trilho do Roteiro. */
    transicaoCorte: "Corte — plano novo",
    transicaoContinuacao: "Continuação — emenda no último quadro da anterior",
    estados: {
      rascunho: "sem imagem",
      emenda: "emenda",
      pronta: "pronta",
      aprovada: "aprovada",
      falhou: "recusada",
    } as Record<string, string>,
    /**
     * Por que a cena não saiu — **uma frase e um gesto por classe**.
     *
     * "Recusada" cobria filtro, cota e timeout no mesmo balde, e o preço disso
     * foi medido em 28/08/2026: num lote de 4, seis falhas mandaram o dono
     * reescrever prompt à toa. O mesmo texto, **md5 idêntico**, foi recusado e
     * aceito minutos depois nas quatro cenas — não havia o que reescrever.
     *
     * Por isso cada classe diz **o que aconteceu** e **o que fazer**, e a do
     * filtro diz explicitamente para NÃO mexer no texto.
     */
    falhas: {
      filtro: {
        selo: "bloqueada pelo filtro",
        frase:
          "O provedor gerou e bloqueou a saída. O filtro dele não é determinístico: " +
          "a mesma cena costuma passar na tentativa seguinte.",
        gesto: "Repita — e não mexa no texto.",
      },
      cota: {
        selo: "provedor no limite",
        frase: "O provedor está limitando o ritmo de pedidos. Não é o seu texto.",
        gesto: "Espere alguns instantes e repita.",
      },
      saldo: {
        selo: "sem saldo",
        frase: "O saldo acabou antes desta cena. Nada foi cobrado por ela.",
        gesto: "Recarregue e repita.",
      },
      infra: {
        selo: "sem resposta",
        frase: "A chamada não completou — rede ou provedor fora do ar.",
        gesto: "Repita.",
      },
      desconhecida: {
        selo: "falhou",
        frase: "Não consegui classificar esta falha. O texto do provedor está no detalhe.",
        gesto: "Repita.",
      },
    } as Record<string, { selo: string; frase: string; gesto: string }>,
    /**
     * O gesto, e ele **escala com a contagem** — só no filtro.
     *
     * Uma recusa é ruído: o mesmo texto costuma passar depois, e mandar
     * reescrever ali faria a pessoa desfazer o que ia funcionar. Três do mesmo
     * texto deixam de ser ruído, e a tela para de dizer "repita" para sempre.
     */
    /**
     * O selo do filtro, COM O NOME DE QUEM BLOQUEOU — 07/09/2026.
     *
     * *"Bloqueada pelo filtro"* não diz de quem é o filtro, e a diferença não é
     * cosmética: sem o nome, a frase deixa em aberto se a trava é **nossa**, e
     * manda a pessoa procurar o defeito aqui dentro. Provado ao vivo em 07/09 —
     * o 400 que barrou a cena 2 era do Google, e a tela não dizia.
     *
     * O nome vem do catálogo (`ai_providers.display_name`) casado com o
     * `generations.provider` **daquela linha**. Sem nome — slug fora do
     * catálogo — cai na frase antiga, que continua verdadeira.
     */
    seloFiltro: (provedor: string | null) =>
      provedor === null ? "bloqueada pelo filtro" : `bloqueada pelo filtro do ${provedor}`,
    gestos: {
      repetir: "Repita — e não mexa no texto.",
      reescrever: "Reescreva a cena no Roteiro.",
      esperar: "Espere alguns instantes e repita.",
      recarregar: "Recarregue o saldo e repita.",
    } as Record<string, string>,
    recusouTresVezes: "Recusou três vezes o mesmo texto — reescreva a cena no Roteiro.",
    /** O texto cru do provedor, para quem for investigar. Nunca é a frase principal. */
    erroCru: (texto: string) => `Provedor: ${texto}`,

    /** Anotação, não estado: uma cena aprovada e desatualizada continua aprovada. */
    desatualizada: "a ficha mudou",
    desatualizadaHint:
      "A ficha desta cena mudou depois de esta imagem ter sido aprovada. A imagem continua "
      + "valendo — quem decide se a mudança importa é você.",
    /**
     * A frase da cena de continuação, e ela existe para a coluna não prometer um
     * primeiro quadro que não vai acontecer (D4).
     */
    emendaDe: (ordem: number) => `Continua da cena ${ordem}`,
    emendaHint:
      "Cenas de continuação não ganham imagem própria: o primeiro quadro delas é o " +
      "último quadro do clipe anterior, e ele sai de graça.",
    videoPronto: "vídeo pronto",
    videoGerando: "vídeo gerando",
    videoFalhou: "vídeo falhou",
    tentativas: (n: number) => (n === 1 ? "1 tentativa" : `${n} tentativas`),
    semImagem: "A imagem aparecerá aqui",

    // ── O portão de imagens — Fase 2 ───────────────────────────────────────
    /**
     * Com zero, o botão fala do estado — o mesmo conserto do "Aprovar as 0".
     *
     * Achado na re-verificação da própria correção do outro botão: eu tinha
     * consertado um dos dois e o irmão ficou. **Um defeito de contagem em texto
     * quase nunca é único**, porque quem escreveu o primeiro escreveu o segundo
     * do mesmo jeito, na mesma tarde.
     */
    portaoGerar: (n: number) =>
      n === 0 ? "Nada para gerar" : n === 1 ? "Gerar 1 imagem" : `Gerar as ${n} imagens`,
    /**
     * O custo fala a verdade MULTIPLICADA antes do clique (invariante 12) — e a
     * conta aparece inteira, não só o total: quem confere um número que não
     * entende, confere de novo.
     */
    portaoCusto: (n: number, preco: number, total: number, saldo: number) =>
      `Custará ${n} × ${preco} = ${sparks(total)} ⚡ · Saldo: ${sparks(saldo)} ⚡`,
    /**
     * O custo do ↻ de UMA cena — Frente A′ · P3, 06/09/2026.
     *
     * 📌 **Ele não existia.** O ↻ cobrava o preço de uma imagem sem pôr número
     * nenhum na tela, e é o gesto que o dono usa para refazer uma cena solta.
     * A invariante 12 manda o custo falar a verdade **antes** do clique, e a
     * régua R1 — *"se o número que o portão mostrar não for o esperado, o clique
     * não acontece"* — não tem o que comparar com uma tela muda.
     */
    repetirCusto: (preco: number, saldo: number) =>
      `Custará ${sparks(preco)} ⚡ · Saldo: ${sparks(saldo)} ⚡`,
    repetirSemSaldo: (faltam: number) => `Faltam ${sparks(faltam)} ⚡ para refazer esta cena.`,
    portaoSemCenas: "Todas as cenas de corte já têm imagem.",
    portaoSemCenasVazio: "Este roteiro não tem cena de corte para gerar.",
    portaoSemPreco: "Este modelo não vende essa qualidade. Escolha outra.",
    /** A recusa diz QUANTO falta: um "sem saldo" sem número faz a pessoa subtrair. */
    portaoSemSaldo: (faltam: number) => `Faltam ${sparks(faltam)} ⚡ para este lote.`,
    portaoSemSaldoHint:
      "O lote é recusado inteiro, e nada foi gerado. Gerar metade seria a tela decidindo por você.",
    portaoLoteCheio:
      "Ainda há imagens em andamento neste bloco. Espere a leva atual terminar.",
    portaoGerando: (feitas: number, total: number) => `Gerando ${feitas} de ${total}…`,

    /** Só as cenas de corte contam — a emenda não tem imagem própria (D4). */
    contaSoCortes: "As cenas de continuação não entram: elas não geram imagem.",

    /**
     * Com zero, o botão fala do estado e não de uma contagem.
     *
     * "Aprovar as 0 imagens" é português que ninguém escreve — e ele aparece
     * justamente no estado mais comum, o do trilho recém-carregado. Um botão
     * desabilitado ainda é lido.
     */
    aprovarTodas: (n: number) =>
      n === 0 ? "Nada para aprovar" : n === 1 ? "Aprovar a imagem" : `Aprovar as ${n} imagens`,
    aprovarCena: "Aprovar esta imagem",
    /** Aprovar não gasta, e a tela diz isso ao lado de um botão que gasta. */
    aprovarSemCusto: "Aprovar não custa Spark nenhum.",
    /**
     * O `title` do ↻, e ele tem as duas caras pela mesma razão do botão de
     * confirmar: *"de novo"* numa cena que nunca teve imagem é falso.
     */
    repetir: "Gerar esta cena de novo",
    repetirPrimeira: "Gerar a imagem desta cena",
    repetirInstrucaoLabel: "Instrução para esta tentativa (opcional)",
    repetirInstrucaoPlaceholder: "mais fechado no rosto…",
    /**
     * A instrução é EFÊMERA — dirige esta tentativa e não volta para a ficha.
     * É o que mantém uma porta só para editar (Q1).
     */
    repetirInstrucaoHint:
      "Dirige só esta tentativa. A ficha não muda — para reescrevê-la, abra o Roteiro.",
    /**
     * **«Gerar de novo» é uma afirmação sobre o passado** — 07/09/2026.
     *
     * Numa cena que nunca teve imagem ela é falsa, e o botão **cobra uma
     * imagem**: um rótulo que sugere repetição convida quem está em dúvida a
     * clicar achando que substitui algo, quando o que ele faz é gastar pela
     * primeira vez. Quem decide qual das duas é `jaGerouAntes`, no
     * `machine-state`, com tabela-verdade.
     */
    repetirConfirmar: "Gerar de novo",
    gerarConfirmar: "Gerar",
    repetirCancelar: "Cancelar",

    erroCena: (frase: string) => `Cena recusada: ${frase}`,
    erroDesconhecido: "Não foi possível gerar esta cena. Tente de novo.",
    erroCenaSumiu: "Essa cena não está mais no roteiro. Recarregue a página.",
    erroSemSaldoNaVez:
      "O saldo acabou antes desta cena. Nada foi cobrado por ela.",

    // ── O portão de vídeo — Fase 3 ─────────────────────────────────────────
    //
    // A frase "o portão de vídeo chega na próxima fase" morreu aqui, e morrer é
    // o certo: ela existia para não mentir sobre o que não havia, e mantê-la
    // depois de o portão existir seria a mesma mentira ao contrário.
    videoTitle: "Vídeo",
    /**
     * O botão diz o QUE, a linha de baixo diz a CONTA — a ordem normativa da
     * invariante 12, a mesma do portão de imagem. Lidos juntos, dão a frase que
     * o dono fixou antes de autorizar o gasto:
     *
     *   «Animar as 6 · 4 aprovadas + 2 emendas · 6 × 210 = 1.260 ⚡ · Saldo 6.250»
     */
    animarBotao: (n: number) =>
      n === 0 ? "Nada para animar" : n === 1 ? "Animar 1 cena" : `Animar as ${n}`,
    animarComposicao: (aprovadas: number, emendas: number) =>
      [
        aprovadas === 0 ? null : `${aprovadas} ${aprovadas === 1 ? "aprovada" : "aprovadas"}`,
        emendas === 0 ? null : `${emendas} ${emendas === 1 ? "emenda" : "emendas"}`,
      ]
        .filter(Boolean)
        .join(" + "),
    animarCusto: (n: number, preco: number, total: number, saldo: number) =>
      `${n} × ${preco} = ${sparks(total)} ⚡ · Saldo: ${sparks(saldo)} ⚡`,
    /**
     * Quando as cenas do lote não custam o mesmo, a tela mostra a SOMA e não um
     * produto. Um "6 × 210" que não bate com o que vai ser cobrado é pior que
     * número nenhum — e o dia em que o catálogo vender duas durações chega sem
     * avisar.
     */
    animarCustoSoma: (total: number, saldo: number) =>
      `Total ${sparks(total)} ⚡ · Saldo: ${sparks(saldo)} ⚡`,
    animarGerando: (feitos: number, total: number) => `Animando ${feitos} de ${total}…`,
    /**
     * O tempo, ao lado do dinheiro — conserto de 28/08/2026.
     *
     * "Animar as 2" com uma cena dizendo "espera o clipe da 5" são duas frases
     * verdadeiras que, juntas e caladas, parecem uma contradição. O botão conta
     * o que vai ser cobrado; esta linha conta o que começa agora.
     */
    animarComEspera: (agora: number, depois: number) =>
      `${agora} ${agora === 1 ? "parte" : "partem"} agora, ` +
      `${depois} ${depois === 1 ? "entra" : "entram"} quando o clipe anterior ficar pronto`,
    animarSemCenas: "Nenhuma cena aprovada esperando vídeo.",
    animarSemCenasVazio: "Aprove a imagem de uma cena para poder animá-la.",
    animarSemPreco: "O catálogo de vídeo ainda não respondeu.",
    animarSemSaldo: (faltam: number) => `Faltam ${sparks(faltam)} ⚡ para este lote.`,
    animarSemSaldoHint:
      "O lote é recusado inteiro. Animar metade deixaria o filme cortado no meio.",
    /** Vídeo só de cena aprovada — sem exceção, e a tela diz isso onde se clica. */
    animarSoAprovadas:
      "Vídeo só de cena aprovada. As emendas herdam a aprovação da cena que emendam.",
    animarLoteCheio: "Ainda há vídeos em andamento neste bloco. Espere a leva atual terminar.",

    // ── «Montar o vídeo» — o terceiro portão, e o único sem preço ──────────
    /**
     * O portão que faz a Máquina terminar em UM arquivo.
     *
     * **Ele não mostra custo porque não tem.** Montar não chama modelo, não cria
     * linha em `generations` e não toca o ledger — juntar arquivos que já foram
     * pagos é engenharia, não geração. A ausência do número é a mensagem: os
     * outros dois portões dizem quanto vai custar, e este não diz nada, que é
     * como se lê "de graça" numa banda onde todo o resto tem preço.
     */
    montarTitulo: "Filme",
    montarBotao: "Montar o vídeo",
    montarMontando: "Montando…",
    /**
     * Desabilitado com a CONTA do que falta — nunca escondido.
     *
     * Um botão que some ensina que ele não existe; um botão apagado que diz
     * *"faltam 2 clipes"* ensina o que fazer para acendê-lo. É a decisão 3 do
     * dono, de 03/09/2026, e é a mesma forma do portão de imagem.
     */
    montarFaltam: (faltam: number, total: number) =>
      faltam === 1
        ? `Falta o clipe de 1 cena, de ${total}.`
        : `Faltam os clipes de ${faltam} cenas, de ${total}.`,
    montarPronto: (cenas: number) =>
      cenas === 1
        ? "1 cena, na ordem do roteiro. Sem custo."
        : `${cenas} cenas, na ordem do roteiro. Sem custo.`,
    montarFeito: (segundos: number, mb: string) =>
      `Filme montado: ${segundos.toFixed(1)}s, ${mb} MB. Está na galeria e no canvas.`,
    /**
     * As recusas da montagem, cada uma dizendo o que consertar.
     *
     * `destoante` nomeia o clipe **e** o que difere, porque *"não deu para
     * montar"* mandaria a pessoa adivinhar qual dos dez — e a Fase 0 mediu que
     * nenhuma biblioteca recusa isso sozinha: o `ffmpeg -c copy` entrega arquivo
     * silenciosamente errado, e o puro JS erra a resolução declarada.
     */
    montarDestoante: (rotulo: string, diferencas: string) =>
      `A ${rotulo} não combina com as outras: ${diferencas}. Refaça o clipe dela com a mesma configuração.`,
    montarPesado: (mb: string, teto: string) =>
      `O filme daria ${mb} MB e o limite é ${teto} MB. Tire cenas ou encurte as que já existem.`,
    montarIlegivel: (rotulo: string) =>
      `Não consegui ler o clipe da ${rotulo}. Refaça esse clipe e tente de novo.`,
    montarFalhou: "Não deu para montar agora. Tente de novo em um instante.",

    // ── D7 · reanimar ──────────────────────────────────────────────────────
    reanimarBotao: (n: number) => (n === 1 ? "Reanimar 1 cena" : `Reanimar ${n} cenas`),
    reanimarCusto: (total: number) => `por ${sparks(total)} ⚡`,
    reanimarSemSaldo: (faltam: number, n: number, total: number, daParaDesmarcar: boolean) =>
      `Faltam ${sparks(faltam)} ⚡ para refazer ${n === 1 ? "1 cena" : `as ${n} cenas`} (${sparks(total)} ⚡).` +
      (daParaDesmarcar ? " Desmarque cenas para continuar." : ""),
    /**
     * O ↻ do vídeo — a segunda metade da D7, 29/08/2026.
     *
     * Ele **marca**, não gasta. O dinheiro continua saindo num lugar só: o
     * portão, que soma as marcadas com as desatualizadas e diz o total antes do
     * clique. Um botão de 9 px que dispara 210 ⚡ seria a invariante 12 furada
     * pelo lugar mais fácil de furar.
     */
    refazerClipe: "↻ refazer o clipe",
    refazerClipeMarcada: "✓ vai ser refeito",
    refazerClipeHint:
      "Marca esta cena para ganhar um clipe novo. Nada é gasto agora: o custo aparece no " +
      "portão, somado, e é lá que você autoriza. O clipe atual não é apagado.",
    refazerClipeMarcadaHint: "Clique de novo para desmarcar. O custo está no portão, abaixo.",
    reanimarHint:
      "Estas cenas têm vídeo feito a partir de uma imagem que já não é a aprovada. Nada foi " +
      "apagado e nada se refaz sozinho — quem clica é você.",

    /** Anotação, como a da ficha: informa, nunca bloqueia. */
    videoDesatualizado: "vídeo desatualizado",
    videoDesatualizadoHint:
      "Este clipe partiu de uma imagem que já não é a aprovada — ou de um quadro de um clipe " +
      "que foi refeito. O vídeo continua valendo; quem decide se a mudança importa é você.",

    /**
     * Por que esta cena não está no lote — **uma frase por motivo**.
     *
     * Cada uma aponta um gesto diferente, e é a lição da Fase 2 aplicada ao
     * vídeo: "não anima" num balde só mandaria a pessoa procurar o conserto no
     * lugar errado. "aprove" se conserta aqui; "ajuste no Roteiro" se conserta
     * lá; "a cena N não tem clipe" não se conserta nesta coluna nenhuma.
     */
    videoMotivos: {
      gerando: "gerando o vídeo…",
      ja_tem_video: "vídeo pronto",
      nao_aprovada: "aprove para animar",
      falhou_no_lote: "falhou neste lote",
      // Fase 6: tentada, sem clipe e SEM fracasso registrado. As reticências
      // fazem o trabalho de dizer que isto ainda anda.
      enviando: "enviando…",
      fora_do_lote: "fica para o próximo",
      sem_catalogo: "",
    } as Record<string, string>,
    /**
     * R2.4 — a cena é candidata, mas **não é deste lote**. 31/08/2026.
     *
     * A frase existe porque a tela lê o mesmo `situacao` que o motorista obedece.
     * No clique de campo de 31/08, a cena 1 dizia "entra no lote" durante um lote
     * de reanimação que não era dela — e o motorista concordou com a tela e a
     * animou. Agora as duas dizem a mesma coisa, e a coisa é a verdade.
     */
    videoForaDoLoteHint:
      "Este lote é o das cenas que você mandou refazer. Esta cena continua candidata — " +
      "ela entra quando você clicar em Animar, e não antes.",
    /**
     * O contador do cabeçalho — o conserto A de 29/08/2026.
     *
     * O defeito que ele fecha foi medido no DOM: quando um clipe chegava, o
     * único pixel do node que mudava era a linha de 9 px da coluna daquela cena
     * — **1.192 px² de 245.670, 0,49% do node**. O caminho estava íntegro (~250 ms
     * do webhook ao pixel); o que faltava era alguém **poder ver**.
     *
     * Aqui em cima porque é onde o olho já está, e porque é o único lugar do node
     * que fala do lote inteiro. Some quando não há vídeo nenhum: um "0 de 0"
     * ensinaria a ignorar o contador justamente antes de ele importar.
     */
    videoContador: (prontos: number, total: number) => `▶ ${prontos} de ${total}`,
    videoContadorHint: (prontos: number, total: number) =>
      `${prontos} de ${total} ${total === 1 ? "cena tem clipe" : "cenas já têm clipe"}. ` +
      "O número sobe sozinho quando cada vídeo fica pronto — não é preciso sair e voltar.",
    /** O quadro de partida de uma emenda — a segunda linha da D4. */
    quadroDePartida: "quadro de partida",
    quadroDePartidaHint: (ordem: number) =>
      `O último quadro do clipe da cena ${ordem}, que é o primeiro quadro de verdade desta. ` +
      "Não foi gerado nem cobrado: saiu do clipe anterior.",
    /**
     * A trava de vida do endereço de retorno — 29/08/2026.
     *
     * Três modos de falhar, três frases, porque o conserto de cada um é
     * diferente e "não deu" mandaria procurar no lugar errado. O terceiro é o que
     * nasceu de um túnel morto com forma perfeita.
     */
    videoRetornoConferindo: "conferindo o endereço de retorno…",
    videoRetornoMorto: {
      nao_configurado:
        "O endereço de retorno não está configurado. Sem ele o vídeo seria gerado e cobrado " +
        "sem nunca voltar — por isso nada foi enviado.",
      forma_invalida:
        "O endereço de retorno existe mas não aponta para o webhook desta casa. Nada foi " +
        "enviado: um trabalho com retorno errado é um trabalho pago que não volta.",
      sem_resposta:
        "O endereço de retorno não responde. Ele tem a forma certa, mas ninguém atende do " +
        "outro lado — um túnel que caiu, por exemplo. Nada foi enviado e nada foi cobrado.",
      unauthenticated: "Sua sessão expirou. Entre de novo antes de animar.",
    } as Record<string, string>,
    videoNoLote: "entra no lote",
    videoNoLoteHint: "Esta cena vai virar clipe assim que houver vaga na leva.",
    videoEsperaDe: (ordem: number) => `espera o clipe da cena ${ordem}`,
    videoEsperaDeHint: (ordem: number) =>
      `O primeiro quadro desta cena é o último do clipe da cena ${ordem}. Ela parte assim que ` +
      "aquele clipe ficar pronto — sozinha, sem mais nenhum clique.",
    videoCadeiaParadaHint: (ordem: number) =>
      `A cena ${ordem} não produziu clipe neste lote, e o primeiro quadro desta vem de lá. ` +
      "Resolva a cena de cima e anime de novo — esta espera não termina sozinha.",
    videoCadeiaSemAprovacaoHint: (ordem: number) =>
      `Esta cena não tem imagem própria: ela emenda no clipe da cena ${ordem}. Aprove a imagem ` +
      "daquela cena e as duas entram no lote juntas.",
    videoCadeiaParada: (ordem: number) => `a cena ${ordem} não tem clipe`,
    videoCadeiaSemAprovacao: (ordem: number) => `aprove a cena ${ordem}`,
    videoDuracaoFora: (segundos: number) => `${segundos}s fora do catálogo`,
    videoDuracaoForaHint: (segundos: number) =>
      `A duração desta cena (${segundos}s) não está no catálogo do modelo. Ajuste-a no Roteiro ` +
      "para uma duração que o modelo vende.",

    // ── A cláusula da 0.3 — a pausa com a causa nomeada ───────────────────
    pausaDaAba: "Aguardando a aba voltar",
    pausaDaAbaHint:
      "Para emendar um clipe no anterior é preciso ler o último quadro dele, e o navegador só " +
      "decodifica vídeo com a aba à frente. A cadeia retoma sozinha quando você voltar — nada " +
      "foi perdido, e nada foi cobrado por esta espera.",

    /** Um webhook que não chega travaria não um node, mas as cenas de baixo. */
    /** O clipe pronto abre no mesmo visualizador da /galeria. */
    videoAbrir: "Abrir o clipe",
    videoVerificar: "Verificar agora",
    videoVerificarHint:
      "Este clipe está demorando mais do que o normal. Perguntar ao provedor não custa Spark " +
      "nenhum — e enquanto ele não responde, as cenas que emendam nele ficam paradas.",
  },

  storyboardNode: {
    title: "Roteiro",
    remove: "Tirar este bloco do canvas. O roteiro gravado continua no banco.",
    sidebarHint: "Uma ideia vira fichas de cena, prontas para virar imagem",
    /**
     * A saída do roteiro INTEIRO — Ciclo 3 · Fase 1.
     *
     * Fica embaixo, e as das cenas ficam à direita, porque são gestos opostos: a
     * da direita leva UMA ficha a um bloco de imagem (a ponte da Fase 4), esta
     * entrega o roteiro TODO a quem vai reger as dez.
     */
    roteiroHandle: "Ligar este roteiro a uma Máquina de Storyboard",

    // ── A pergunta ─────────────────────────────────────────────────────────
    configTitle: "Configuração",
    modelLabel: "Modelo",
    canalLabel: "Canal",
    /** Os cinco do CHECK de `cta_library.canal`. Canal novo é decisão de produto. */
    canais: {
      tiktok: "TikTok",
      tiktok_shop: "TikTok Shop",
      reels: "Reels",
      shorts: "Shorts",
      shopee: "Shopee",
    } as Record<string, string>,
    cenasLabel: "Cenas",
    /** O teto dito na tela, antes de ser recusado no servidor. */
    cenasTetoHint: "Dez é o teto de um roteiro. Cada cena vira um clipe de 5 segundos.",
    personagemLabel: "Personagem",
    personagemNenhuma: "Sem personagem (roteiro de produto)",
    personagemVazia: "Nenhuma personagem trabalha neste projeto ainda.",
    produtoLabel: "Produto",
    produtoPlaceholder: "Ex.: biquíni Aurora terracota",
    /** A ficha guarda texto; foto é assunto do Input de Produto, e a tela diz. */
    produtoHint: "Só o nome. Fotos entram pelo card Input de Produto, no bloco de imagem.",

    modoIdeia: "Escrever de uma ideia",
    modoColar: "Colar um roteiro pronto",
    ideiaLabel: "Ideia da história",
    ideiaPlaceholder:
      "Ex.: ela recebe o biquíni, experimenta em casa e mostra o caimento na luz da janela",
    textoLabel: "Roteiro para estruturar",
    textoPlaceholder: "Cole aqui o roteiro que você já escreveu, do jeito que ele está.",
    /** Por que o nº de cenas some ao colar: quem conta as cenas do texto é o modelo. */
    colarHint: "Quantas cenas o texto tem é o modelo que conta. Acima de 10, ele condensa.",

    generate: "Escrever roteiro",
    generateEstruturar: "Estruturar roteiro",
    working: "Escrevendo…",
    /** Sob o botão, no futuro do indicativo — a anatomia da §3. */
    costWillPrefix: "Custará",
    balanceLabel: "Saldo",
    /** Substituir avisa antes, porque um roteiro gerado por cima apaga as fichas. */
    replaceWarning: "Gerar de novo substitui as fichas que já estão no trilho.",
    replaceWarningEdited: (quantas: number) =>
      quantas === 1
        ? "1 ficha foi editada à mão e será substituída."
        : `${quantas} fichas foram editadas à mão e serão substituídas.`,

    /**
     * O aviso de ritmo, dito ANTES de gastar — que é a única hora em que ele
     * vale. Heurística de ~4 cenas por bloco de 15 s, do registro de 15/08/2026.
     */
    ritmoAviso: (segundos: number) =>
      `${segundos}s de vídeo. Acima de ~45s o ritmo cai — considere menos cenas.`,
    duracaoTotal: (segundos: number) => `${segundos}s no total`,

    // ── A resposta ─────────────────────────────────────────────────────────
    trilhoTitle: "Fichas de cena",
    trilhoEmpty: "As fichas aparecem aqui depois que o roteiro for escrito.",
    trilhoLoading: "Lendo o roteiro…",
    statusRascunho: "rascunho",
    statusAprovada: "aprovada",
    transicaoCorte: "Corte seco: começa num plano novo.",
    transicaoContinuacao:
      "Continuação: começa exatamente no último quadro da cena anterior — é o que emenda os dois clipes.",
    editarFicha: "Abrir a ficha",
    editadaAMao: "Editada à mão",

    // ── A ponte (Fase 4) ───────────────────────────────────────────────────
    /**
     * O ▸, e a frase diz o que ele faz **antes** de ele fazer — inclusive que
     * não custa nada. É o único gesto grátis ao lado de um trilho onde o gesto
     * vizinho (regerar) custa 5 ⚡.
     */
    ponte: "Criar um bloco Gerar Imagem com esta cena. Não custa Sparks.",
    ponteHandle: "Arraste para reger um bloco Gerar Imagem com esta cena.",
    /** O rótulo de leitor de tela: qual das dez linhas é este ▸. */
    ponteAria: (ordem: number) => `Criar um bloco Gerar Imagem com a cena ${ordem}`,
    /** Um clique que destaca em vez de criar precisa dizer o que fez. */
    ponteExistente: (ordem: number) =>
      `A Cena ${ordem} já dirige um bloco. Ele está destacado no canvas.`,

    // ── O overlay ──────────────────────────────────────────────────────────
    ficha: {
      titulo: (ordem: number, total: number) => `Cena ${ordem} de ${total}`,
      close: "Fechar",
      acaoLabel: "Ação",
      /** A dureza 2 da receita, repetida para quem vai reescrever à mão. */
      acaoHint:
        'A ação dirige e carrega tempo: "ri por meio segundo, depois encara a câmera por dois".',
      cenarioLabel: "Cenário",
      cenarioHint: "Curto e próprio desta cena — cada cena vira uma imagem separada.",
      enquadramentoLabel: "Enquadramento",
      movimentoLabel: "Movimento",
      movimentoPlaceholder: "Ex.: câmera se aproxima devagar",
      personagemLabel: "Personagem",
      /** Read-only, e a frase diz por quê — um handle digitado à mão só falha depois. */
      personagemFixo: "Quem está em cena vem da configuração do bloco.",
      personagemNenhuma: "Ninguém em cena",
      produtoLabel: "Produto",
      falaLabel: "Fala",
      falaPlaceholder: "O que ela diz, curto e falado.",
      ctaLabel: "Chamada para ação",
      ctaNenhum: "Sem CTA nesta cena",
      ctaProprio: "Escrever um próprio",
      ctaTextoLabel: "Texto do CTA",
      ctaVazia: "Este canal ainda não tem biblioteca de CTA. Escreva um próprio.",
      duracaoLabel: "Duração",
      transicaoLabel: "Transição",
      transicaoCorte: "Corte",
      transicaoContinuacao: "Continuação",
      /** A trava do banco, dita na tela antes de ser recusada por CHECK. */
      transicaoPrimeira: "A cena 1 não pode ser continuação: não existe quadro anterior.",
      statusLabel: "Estado",
      save: "Salvar ficha",
      saving: "Salvando…",
      saved: "Ficha salva.",
      saveError: "Não foi possível salvar a ficha. Tente de novo.",
      /** Editar não é gerar, e os dois gestos moram a três centímetros um do outro. */
      saveFree: "Salvar não custa Spark nenhum.",
      /**
       * O único gesto pago do trilho, e ele mora AQUI — nunca na lista. Dez
       * botões de gastar numa lista de dez linhas fazem da rolagem um campo
       * minado, e o gesto que custa dinheiro fica mais fácil que o que só olha.
       */
      regenerateTitle: "Regerar esta cena",
      regenerateInstrucaoLabel: "O que mudar",
      regenerateInstrucaoPlaceholder: "Ex.: deixa ela mais animada e troca o cenário para a cozinha",
      regenerateHint: "As cenas vizinhas vão junto, para a emenda continuar fazendo sentido.",
      regenerateWorking: "Reescrevendo…",
      regenerateNeedsInstrucao: "Escreva o que mudar antes de regerar.",
      /**
       * O que a ponte leva para a imagem, e o que ela não leva — dito na ficha,
       * que é onde a pergunta nasce.
       *
       * Um campo preenchido que não aparece na imagem parece defeito da ponte. É
       * o mesmo remédio do `falaDormente`, aplicado aos quatro campos que são de
       * vídeo e de voz: o silêncio sobre eles seria lido como esquecimento.
       */
      pontePega: "Para a imagem vão a ação, o cenário, o movimento e o enquadramento.",
      ponteNaoPega:
        "Fala, CTA, duração e transição ficam de fora: são do vídeo — e a fala, da voz que ainda não existe.",
      /** A ponte não anexa foto: produto é card de canvas desde 10/08/2026. */
      ponteProduto:
        "O produto entra como texto no prompt. Para a foto dele entrar, conecte um Input de Produto ao bloco.",
    },

    /** As recusas, cada uma com o conserto dentro da própria frase. */
    errors: {
      invalid: "Não foi possível enviar este pedido. Recarregue a página e tente de novo.",
      unauthenticated: "Sua sessão expirou. Recarregue a página para continuar.",
      not_configured:
        "O fornecedor de roteiro não está configurado neste ambiente. Avise o administrador.",
      insufficient_balance: "Sparks insuficientes para este roteiro.",
      empty_request: "Escreva a ideia da história antes de gerar.",
      unknown_handle: "Não encontrei essa personagem no seu Arsenal.",
      /**
       * A recusa da Etapa D2, e a frase ensina o conserto em vez de só dizer
       * não — a tela é o manual. Nada foi cobrado: esta recusa acontece antes de
       * o provedor ser chamado.
       */
      not_linked:
        "Essa personagem ainda não trabalha neste projeto. Vincule-a no menu lateral e tente de novo.",
      no_version:
        "Essa personagem ainda não tem versão salva. Abra a ficha dela e salve uma versão antes de escrever o roteiro.",
      /** O catálogo não vende este trabalho neste modelo — e ninguém pagou por descobrir. */
      unsupported_job: "Este modelo não escreve esse tipo de roteiro.",
      storyboard_not_found: "Este bloco ainda não tem roteiro. Gere um antes de reescrever a cena.",
      scene_not_found: "Essa cena não está mais no roteiro. Recarregue a página.",
      /**
       * O modelo respondeu e o que veio não pode ser gravado. Dito assim, sem
       * culpar quem clicou: o erro foi do modelo, e a única ação útil é tentar
       * de novo. Nada foi cobrado.
       */
      invalid_answer:
        "O roteiro voltou fora do formato esperado e nada foi gravado. Tente de novo — você não foi cobrado.",
      refused:
        "O provedor recusou escrever este roteiro. Ajuste a ideia e tente de novo — você não foi cobrado.",
      error: "Não foi possível escrever o roteiro. Tente de novo.",
    },
    /**
     * O aviso de condensação, montado a partir da CONTA e não da frase do
     * modelo. `historia.ajuste` entra como explicação depois deste número — e só
     * quando ele de fato mudou.
     */
    condensou: (de: number, para: number) => `Condensei de ${de} para ${para} cenas.`,
    /** O que a coluna `fala` é hoje, dito em voz alta em vez de descoberto. */
    falaDormente:
      "Este campo ainda não é usado por nada: a voz chega numa fase futura. Escreva se quiser adiantar o texto.",
  },
  generation: {
    /** Quanto costuma levar — medido nesta conta, só informação (E5b). */
    timing: {
      estimate: (costuma: string, ultima: string, medidas: number) =>
        medidas === 1
          ? `A última levou ${ultima}`
          : `Costuma levar ~${costuma} · a última levou ${ultima}`,
      took: (tempo: string) => `levou ${tempo}`,
    },
    /** T1c — as peças do bloco de uma coluna, comuns à imagem e ao vídeo. */
    block: {
      /**
       * As portas com nome — T1e, 16/12/2026. O nome aparece enquanto a porta
       * está vazia; a recusa diz onde o card entra.
       */
      ports: {
        names: {
          personagem: "Personagem",
          cena: "Cena",
          produto: "Produto",
          cenario: "Cenário",
          pose: "Pose",
          referencia: "Referência",
          texto: "Texto",
          movimento: "Movimento",
          partida: "Imagem de partida",
          costas: "De costas",
        },
        /** O que cada porta recebe — a dica do buraquinho. */
        hints: {
          personagem: "Recebe um Input de Character Sheet. A personagem do @ entra sozinha, como imagem 1.",
          cena: "Recebe a ficha de uma cena do Roteiro, que escreve o prompt.",
          produto: "Recebe um Input de Produto: as fotos e o texto dele.",
          cenario: "Recebe um Input de Cenário: só o lugar, nunca as pessoas da foto.",
          pose: "Recebe um Input de Pose/Ângulo: o corpo e o ângulo.",
          referencia: "Recebe um Input de Imagem ou um Resultado.",
          texto: "Recebe um Input de Prompt, que soma ao prompt do bloco.",
          movimento: "Um vídeo de referência para copiar o movimento.",
          partida: "A imagem que o vídeo anima: um Resultado ou um Input de imagem.",
          costas: "A imagem de costas, para o modelo que aceita duas.",
        },
        add: (porta: string) => `Criar um card para ${porta}, já ligado`,
        /** Os cards, como a frase de recusa os nomeia. */
        cards: {
          "input-image": "Um Input de Imagem",
          "input-product": "Um Input de Produto",
          "input-pose": "Um Input de Pose/Ângulo",
          "input-scene": "Um Input de Cenário",
          "input-sheet": "Um Input de Character Sheet",
          "input-motion": "Um Input de Movimento",
          "input-prompt": "Um Input de Prompt",
          result: "Um Resultado",
          storyboard: "Uma ficha do Roteiro",
        } as Record<string, string>,
        wrongPort: (card: string, porta: string) => `${card} entra na porta ${porta}.`,
        character: "Este bloco não recebe o card da personagem: ela entra pelo @ no prompt, ou escolhida em Ajustes.",
        notTaken: "Este bloco não recebe este card.",
        /** A consequência da porta vazia — avisa, não trava. */
        noCharacter: "Sem personagem: se a cena tiver uma pessoa, o modelo inventa uma.",
      },
      ready: "Pronto",
      busy: "Gerando",
      blocked: "Falta algo",
      lowBalance: "Saldo insuficiente",
      available: "Disponível",
      required: "Custo do vídeo",
      missingSparks: "Faltam",
      statement: "Ver saldo e extrato",
      adjustments: "Ajustes",
      close: "Fechar",
      /** T1h (17/12/2026): a barra do motor do Gerar Imagem. */
      imageBar: {
        modelTitle: "Modelo de imagem",
        modelNote: (size: string) =>
          `O preço à direita é o de uma imagem em ${size}, a qualidade escolhida neste bloco.`,
        quantity: (n: number) => `${n}×`,
        adjustmentsNote: "Estilo, personagem e os ajustes da cena. Fechou, está valendo.",
      },
    },
    /** T1b — o que a moldura diz enquanto gera. Só etapas que acontecem de verdade. */
    progress: {
      queued: "Na fila",
      queuedDetail: "começa assim que houver vaga",
      running: "Gerando",
      runningDetail: "o provedor está trabalhando",
      many: (quantas: number) => ` · ${quantas} imagens`,
      elapsed: (tempo: string) => `há ${tempo}`,
      remaining: (tempo: string, medidas: number) =>
        medidas === 1
          ? `faltam cerca de ${tempo} · pela última`
          : `faltam cerca de ${tempo} · pela média de ${medidas}`,
      almost: "quase lá",
      overdue: (costuma: string) => `está levando mais que o normal (costuma ${costuma})`,
      steps: ["Na fila", "Gerando", "Pronto"] as const,
      moreRunning: (quantas: number) => (quantas === 1 ? "+1 gerando" : `+${quantas} gerando`),
    },
    node: {
      title: "Gerar Imagem",
      sidebarHint: "Escreva a cena e gere a imagem",
      promptLabel: "Prompt principal",
      promptPlaceholder: "Insira aqui sua instrução…",
      promptHint: "Digite @ para chamar uma personagem.",
      /** T1c — a caixa compacta do prompt. */
      promptPaste: "Colar",
      promptCopy: "Copiar",
      promptCopied: "Copiado",
      promptExpand: "Ampliar",
      promptShrink: "Reduzir",
      /**
       * The one warning that keeps 100 ⚡ from becoming a surprise: an empty
       * prompt is a legitimate, useful command — "show me her as she is" — and
       * it brings the canonical swimwear with it, because that is what her
       * defaults say. Better read before the click than discovered after.
       */
      emptyPromptWithCharacter:
        "Prompt vazio gera a personagem nos padrões dela (traje canônico).",
      emptyPromptAlone: "Escreva a cena ou chame uma personagem com @.",
      /** T1i: sem a caixa do bloco, a cena entra por card. */
      emptyPromptByCard:
        "Ligue um card de Prompt na porta amarela para escrever a cena, ou escolha a personagem nos Ajustes.",
      ownTextLabel: "Texto deste bloco",
      ownTextNote: "O texto agora entra por um card de Prompt, na porta amarela. Este continua valendo até você apagar.",

      // ── A ponte do Roteiro (Ciclo 2 · Fase 4) ────────────────────────────
      /**
       * A frase que explica um campo que muda sozinho.
       *
       * Sem ela, o fio vivo seria indistinguível de um defeito: o texto que a
       * pessoa está lendo se reescreve porque alguém corrigiu uma ficha do outro
       * lado do canvas. Com ela, o campo tem dono declarado — e o botão ao lado
       * diz como tomá-lo.
       */
      sceneBound: (ordem: number) => `Este prompt vem da Cena ${ordem}.`,
      /** O fio existe e a cena não: gerar o roteiro por cima com menos cenas. */
      sceneGone: (ordem: number) =>
        `A Cena ${ordem} não está mais no roteiro. Este prompt ficou como estava.`,
      sceneRelease: "Assumir o prompt",
      sceneReleaseHint:
        "Corta o fio da ficha. O texto continua aqui e passa a ser seu — a ficha para de reescrevê-lo.",
      /**
       * A limitação declarada desde a migration, dita onde ela atrapalha.
       *
       * `storyboard_scenes.produto` é texto livre porque produto virou card de
       * canvas em 10/08/2026 — não existe linha para uma FK apontar, e a ponte
       * não tem foto para anexar. Mandar conectar é a única coisa honesta a
       * fazer; fingir que resolveu seria pior que o silêncio.
       */
      sceneProduct: (nome: string) =>
        `Esta cena tem um produto: ${nome}. Conecte um Input de Produto para a foto dele entrar.`,
      /**
       * A emenda de 18/08/2026: substituir com confirmação, **contando a perda**.
       *
       * Aparece só quando há texto a perder — prompt vazio ou idêntico ao da
       * ficha passa em silêncio. Um aviso que aparece à toa é um aviso que se
       * aprende a fechar sem ler.
       */
      sceneOverwrite: (ordem: number) =>
        `O prompt escrito à mão será substituído pelo da Cena ${ordem}.`,
      sceneOverwriteConfirm: "Substituir",
      sceneOverwriteCancel: "Cancelar",
      modelLabel: "Modelo",
      formatLabel: "Formato",
      // «Visual» desde 15/12/2026: «Estilo» passou a ser o do conteúdo (POV,
      // Provador…), e dois campos com o mesmo nome no mesmo bloco não se explicam.
      styleLabel: "Visual",
      qualityLabel: "Qualidade",
      /**
       * Said inside the option itself, not in a tooltip.
       *
       * A resolution the chosen model does not sell stays on the list, greyed —
       * an option that is simply missing teaches nobody anything, while one that
       * is present and explains itself is the screen doing its job as the manual.
       */
      qualityUnavailable: "indisponível neste modelo",
      /**
       * O mesmo fato dito do outro lado da frase.
       *
       * No seletor de qualidade o sujeito é a resolução, e "indisponível neste
       * modelo" está certo. No seletor de modelo o sujeito já é o modelo, e
       * "Nano Banana Pro · indisponível neste modelo" seria o modelo falando de
       * si na terceira pessoa.
       */
      modelSizeUnavailable: "indisponível",
      quantityLabel: "Quantidade",
      quantityMore: "Mais uma imagem",
      quantityFewer: "Uma imagem a menos",
      /** Where the style came from — a property of the field, not of the value. */
      styleFromCharacter: "da personagem",
      styleFromDefault: "padrão",
      styleFromNode: "neste bloco",
      /** The collapsed creative controls — §6 rule 4, exercised with a value. */
      sceneAdjustments: "Ajustes de cena",
      sceneAdjustmentsOptional: "opcional",
      /** Suffix after the count while collapsed: "· 2 em uso". */
      sceneAdjustmentsCountSuffix: "em uso",
      cameraAngleLabel: "Ângulo de câmera",
      lightingLabel: "Iluminação",
      expressionLabel: "Expressão",
      adjustmentAuto: "Auto",
      /** O seletor cala quando um Input de Pose responde pelo mesmo eixo. */
      anglePaused: "em pausa",
      anglePausedHint:
        "Um Input de Pose está conectado, e a imagem dele decide o ponto de vista. Desconecte-o para voltar a escolher aqui.",
      sceneAdjustmentsHint:
        "Auto segue o padrão; o que você escolher aqui sobrescreve só aquele campo.",
      generate: "Gerar Conteúdo",
      /**
       * O botão não diz mais "Gerando…", e não fica mais desabilitado enquanto
       * a fila anda: gerar deixou de ser uma espera. Quem mostra o progresso são
       * as caixinhas, que sabem mostrar quatro de uma vez.
       */
      /** A fila cheia, dita **antes** do clique — teto descoberto depois não é teto. */
      queueFull:
        "A fila está cheia: 16 imagens esperando ou gerando. Assim que uma terminar, dá para enfileirar outra.",
      /** Cabe alguma coisa, mas não este clique inteiro — a fila é tudo ou nada. */
      queueNoRoomPrefix: "Ainda cabe",
      queueNoRoomSingular: "imagem na fila, e este clique pede",
      queueNoRoomPlural: "imagens na fila, e este clique pede",
      queueNoRoomSuffix: "Diminua a quantidade ou espere uma terminar.",
      /** O que a fila já compromete, quando o saldo pode não alcançar. */
      queueCommittedPrefix: "A fila já compromete",
      queueCommittedSuffix:
        "— as últimas podem ser recusadas por saldo, sem cobrança e sem derrubar as outras.",
      // Sem citar resolução desde que existem três: dizer "2K" era exato quando
      // 2K era a única, e viraria errado nas outras duas.
      generatingHint: "Uma imagem leva de 20 a 40 segundos — em 4K, um pouco mais.",
      /**
       * The cost, under the button and in the future tense — "custará", not
       * "custa". It moved out of the header for that reason: a number in the
       * corner of a card is a label, and a number under the button you are about
       * to press is a price.
       */
      costWillPrefix: "Custará",
      balanceLabel: "Saldo",
      /** The section above the prompt, where model, format and style live. */
      configTitle: "Configuração",
      /**
       * A inversão do cartão (13/08/2026).
       *
       * A geração deixou de nascer como cartão no canvas e passou a nascer na
       * moldura; o cartão virou ato deliberado, e este é o botão. O nome diz o
       * que a ação **serve para**, não o que ela cria: quem clica quer que a
       * imagem alimente o próximo bloco, e "criar cartão Resultado" descreveria
       * o mecanismo para alguém que só tem uma intenção.
       */
      useInFlow: "Usar no fluxo",
      useInFlowHint:
        "Põe esta imagem no canvas como um cartão conectado a este bloco, pronto para alimentar o próximo.",
      /** Já existe cartão desta imagem: ele é destacado, nunca duplicado. */
      useInFlowExisting: "Esta imagem já está no fluxo — o cartão dela foi destacado.",
      resultAlt: "Última imagem gerada neste bloco",
      /** The heading of the right-hand column, matching "Configuração". */
      resultTitle: "Resultado",
      emptyResult: "A imagem aparecerá aqui",
      outputHandle: "Liga ao resultado",
      inputHandle: "Referências — clique para escolher imagens",
      /** Says what leaves and what stays — the results already on the canvas do. */
      remove: "Tirar este bloco do canvas (os resultados ficam)",
      approximatedPrefix: "O modelo não tem",
      approximatedMiddle: "exato; saiu em",
      noSheetImagePrefix: "A",
      noSheetImageSuffix:
        "não tem folha completa — a identidade entrou só por texto. Gere a folha para ancorar o rosto.",
    },
    mention: {
      /** The autocomplete that opens on `@`. */
      title: "Personagens",
      empty: "Nenhuma personagem com versão salva.",
      emptyHint: "Salve a v1 de uma personagem para poder chamá-la com @.",
      versionPrefix: "v",
      noVersionSuffix: "sem versão",
      noVersionTooltip: "Salve a v1 desta personagem para poder chamá-la com @.",
    },
    /** The strip of attached images inside the block (N1). */
    /**
     * De onde uma referência veio, nas duas formas que as duas telas pedem.
     *
     * A **curta** entra numa lista que já disse "Imagem 2 ·", onde repetir a
     * palavra "Input" a cada linha só ocupa espaço. A **longa** entra num
     * tooltip, que aparece sozinho e sem contexto nenhum — ali "Character
     * Sheet" poderia ser o tipo da imagem, e "Input de Character Sheet" é o
     * card que está no canvas, com esse nome, a um fio de distância.
     *
     * As duas saem da mesma tabela porque são a mesma coisa dita para dois
     * públicos. Duas tabelas seriam duas chances de a faixa e o histórico
     * chamarem o mesmo card por nomes diferentes.
     */
    /**
     * §4 da D1 — a grade de resultados do bloco e a Galeria do projeto.
     *
     * Nasceu como "faixa de recentes" e virou a grade de dezesseis caixinhas de
     * 13/08/2026, onde a mesma caixinha mostra o trabalho gerando e a imagem
     * pronta. O título na tela continua "Recentes" porque continua sendo isso
     * que a pessoa vê ali: o que este bloco produziu, do mais novo ao mais
     * velho — a fila apenas ocupa o topo da lista antes de virar imagem.
     */
    /** T1f: baixar o que entrou e o que saiu. */
    download: {
      action: "Baixar",
      busy: "Preparando…",
      hint: "Baixar o arquivo",
    },
    recent: {
      title: "Recentes",
      seeAll: "Ver todas",
      seeAllHint: "Abrir a galeria deste projeto",
      showSixteen: "Ver as 16",
      showLess: "Mostrar menos",
      promoteHint: "Ver esta imagem na moldura",
      /** O que a caixinha com a barra está dizendo, para quem passa o mouse. */
      runningHint: "Gerando esta imagem…",
      /**
       * A caixinha reservada.
       *
       * "Ainda não começou" é a metade que interessa a quem olha; a outra metade
       * — que por isso ainda não custou nada — é a regra da casa dita em cinco
       * palavras, no único lugar onde ela é visível.
       */
      queuedHint: "Na fila — ainda não começou, e ainda não custou nada.",
      /** O estado promovido é de leitura: o que o projeto guarda não muda. */
      promoted: "vendo uma imagem anterior",
      back: "Voltar ao último resultado",
    },

    gallery: {
      title: "Galeria do projeto",
      subtitle: "Tudo que este projeto gerou, mais recente primeiro.",
      sidebar: "Galeria",
      sidebarHint: "Ver tudo que este projeto gerou",
      empty: "Este projeto ainda não gerou nenhuma imagem.",
      emptyHint:
        "As folhas das personagens não entram aqui: elas nascem no editor, não no canvas.",
      loading: "Carregando…",
      loadMore: "Carregar mais",
      openHint: "Clique para ampliar",
      untitled: "Sem legenda",
      close: "Fechar",
      /**
       * "arquivos", e não "imagens" — 04/09/2026.
       *
       * A galeria passou a listar `assets` em vez de `generations`, e com isso
       * entraram **vídeos**: os clipes de cena e o filme montado. Um rodapé que
       * diz *"8 imagens"* embaixo de uma grade com cinco vídeos conta o número
       * certo e dá o nome errado — e o rodapé é justamente onde a casa já foi
       * mordida duas vezes na prateleira.
       *
       * "Arquivos" cobre os dois sem precisar contar por tipo, que seria uma
       * frase mais longa para dizer a mesma coisa.
       */
      countSuffix: "arquivos",
      countOne: "arquivo",
    },

    referenceSources: {
      sheet: "Character Sheet",
      sheetLong: "Input de Character Sheet",
      product: "Produto",
      productLong: "Input de Produto",
      image: "Imagem",
      imageLong: "Input de Imagem",
      pose: "Pose/Ângulo",
      poseLong: "Input de Pose/Ângulo",
      scene: "Cenário",
      sceneLong: "Input de Cenário",
      /** Um Resultado do canvas ligado por fio: não é card de input, mas tem node. */
      result: "Resultado",
      resultLong: "Resultado conectado",
      /** A folha que a menção traz. Não é input de ninguém — é a âncora do @. */
      anchorPrefix: "Folha da @",
      anchorSuffix: "âncora",

      /**
       * As vagas que uma referência ocupa: "Imagem 2", "Imagens 3 e 4".
       *
       * Aqui e não em cada tela porque o número é a única coisa que o prompt
       * compilado e a miniatura têm em comum — "the product shown in reference
       * image 2" só é conferível se a tela disser 2 nos dois lugares.
       */
      imageOne: "Imagem",
      imageMany: "Imagens",
      and: "e",
    },

    references: {
      /**
       * As aspas são de propósito: o rótulo nomeia a chave, e a chave se chama
       * "Referências". Sem elas, "Input Referências" lê como duas palavras
       * soltas em vez do nome de uma coisa.
       */
      title: 'Input "Referências"',
      /** O selo ao lado do título quando há referências e a chave está desligada. */
      muted: "mudo",
      switchLabel: 'Ativar Input "Referências"',
      switchHint:
        "Desligado, as referências continuam conectadas e não entram nesta geração.",
      helpLabel: "Como funcionam os inputs",
      helpBody:
        "Os inputs — produto, imagem, pose, ficha — ficam na seção Inputs do menu " +
        "lateral. Arraste um para o canvas, conecte na borda esquerda deste bloco e " +
        "ligue a chave para ele entrar na geração.",
      ofPrefix: "de",
      sheetCounts: "a folha conta uma",
      add: "Adicionar referência",
      imagePrefix: "Imagem",
      hasDirective: "Tem tipo ou instrução",
      fullPrefix: "Este modelo aceita até",
      fullSuffix: "imagens por geração.",
      remove: "Remover",
      instructionPlaceholder: "desta imagem, pegue apenas o cenário",
      instructionHint: "Opcional. Traduzido na hora de gerar.",
      /** Várias fotos de uma coisa só são uma coisa só na faixa, como no prompt. */
      groupUnknown: "Sem nome",
      removeGroup: "Remover o card inteiro",
      /**
       * O que veio por um card é decidido **no card** — inclusive o chip. Esta
       * linha dizia "Tipo fixo: Produto" para tudo, porque todo input carimba o
       * id do node como id de grupo; agora ela nomeia o card de origem.
       */
      fixedByCard: "Definido no card:",
      groupInstructionHint: "Vale para todas as fotos deste card, só nesta geração.",
    },

    /** The gallery modal (§4) — used by a generating block and by the product editor. */
    picker: {
      /**
       * The half of the copy that depends on who opened it. Everything else is
       * the same sentence for both, which is the point of there being one modal.
       */
      scopes: {
        geracao: {
          title: "Escolher referências",
          remainingSuffix: "nesta geração — o limite deste modelo é",
          limitPrefix: "Este modelo aceita até",
          limitSuffix: "imagens por geração.",
        },
        produto: {
          title: "Escolher fotos do produto",
          remainingSuffix: "neste produto — o limite é",
          limitPrefix: "Um produto guarda até",
          limitSuffix: "fotos.",
        },
        input: {
          title: "Escolher a imagem do input",
          remainingSuffix: "neste input — o limite é",
          limitPrefix: "Um input de imagem guarda",
          limitSuffix: "imagem.",
        },
        avatar: {
          title: "Escolher a foto de perfil",
          remainingSuffix: "como foto de perfil — o limite é",
          limitPrefix: "A foto de perfil é",
          limitSuffix: "imagem.",
        },
      },
      close: "Fechar",
      remainingPrefix: "Você pode acrescentar",
      chooseOne: "Escolha uma imagem.",
      filters: {
        todas: "Todas",
        geradas: "Geradas",
        enviadas: "Enviadas",
      },
      searchPlaceholder: "Buscar por nome…",
      upload: "Enviar imagem",
      uploading: "Enviando…",
      loading: "Carregando…",
      empty: "Nenhuma imagem aqui ainda.",
      emptyHint:
        "Envie uma imagem ou gere a primeira: tudo o que você gera fica nesta galeria.",
      untitled: "Sem nome",
      /**
       * O selo do quadro derivado, lido de `derivedFromAssetId` — do dado, e
       * nunca do rótulo ou do `source`.
       *
       * Numa miniatura de 100px o quadro final de um vídeo é indistinguível de
       * uma foto qualquer, e a diferença importa antes do clique: quem escolhe
       * uma referência precisa saber que aquilo veio de um clipe.
       */
      derivedBadge: "quadro de vídeo",
      loadMore: "Carregar mais",
      selected: "selecionadas",
      cancel: "Cancelar",
      confirm: "Adicionar",
    },

    /**
     * O envio de imagem — F1a, 27/09/2026. **Um caminho, um limite, uma frase:**
     * o botão «Enviar imagem», o colar (Ctrl+V) e o soltar arquivo no canvas
     * recusam com as MESMAS frases, porque passam pela mesma função
     * (`lib/assets/upload-client.ts`).
     *
     * Toda recusa de gesto termina dizendo que **nada foi enviado**: o gesto
     * inteiro é conferido antes do primeiro byte subir, e quem lê precisa saber
     * que não sobrou meia remessa na galeria.
     */
    upload: {
      unsupported: (name: string, format: string | null) =>
        format
          ? `«${name}» é ${format} — só entram JPEG, PNG ou WebP. Nada foi enviado.`
          : `«${name}» não é JPEG, PNG nem WebP. Nada foi enviado.`,
      tooLarge: (name: string, megabytes: string) =>
        `«${name}» tem ${megabytes} MB — o limite é 10 MB por imagem. Nada foi enviado.`,
      tooMany: (count: number) =>
        `${count} imagens de uma vez — o limite é 5 por gesto. Nada foi enviado.`,
      failed: "Não foi possível enviar a imagem.",
      /** Um passo do envio passou do teto: a tela desistiu de esperar, e o que subiu é apagado. */
      stalled: "O envio não terminou a tempo e foi cancelado.",
      /** O botão ao lado de uma falha que tentar de novo pode resolver (a rede, não o arquivo). */
      retry: "Tentar de novo",
      /** Fecha o aviso que não some sozinho — o que oferece «Tentar de novo». */
      dismiss: "Fechar",
      notSignedIn: "Sua sessão expirou. Entre de novo para enviar imagens.",
      /** O servidor leu os bytes e eles desmentiram o tipo — não entra na galeria. */
      typeMismatch: "O arquivo não é o que diz ser, e não entrou na galeria.",
      /** Um link arrastado de outra aba: buscar endereço de terceiros seria um segundo caminho. */
      link: "Isso é um link, não um arquivo. Salve a imagem e solte o arquivo — ou copie a imagem e cole aqui.",
      /** Colou o ENDEREÇO da imagem: no menu do navegador, é o item vizinho de «Copiar imagem». */
      pastedAddress: "Isso é o endereço da imagem, não a imagem. No site, use «Copiar imagem» e cole aqui.",
      sending: (count: number) => (count === 1 ? "Enviando 1 imagem…" : `Enviando ${count} imagens…`),
      /** No cabeçalho da prévia: a foto já está na tela, e o arquivo ainda está a caminho. */
      previewSending: "Enviando…",
      stillSending: "Ainda enviando as imagens anteriores — espere terminar e tente de novo.",
      /** Colar ou soltar num card de Produto: dito só quando o card foi escolhido por estar marcado. */
      inCard: (name: string) => `Foto em «${name}».`,
      leftOut: (count: number) => (count === 1 ? "1 foto ficou de fora." : `${count} fotos ficaram de fora.`),
      /** O card mudou enquanto a foto viajava: ela subiu, e não entrou em lugar nenhum. */
      keptInGallery: "A foto ficou na galeria.",
      partialCard: (placed: number, total: number) => `${placed} de ${total} fotos entraram no card; as outras falharam no envio. Tente de novo com elas.`,
      done: (count: number) =>
        count === 1
          ? "A imagem entrou no canvas como Input de Imagem. Conecte-a a um bloco para usá-la."
          : `${count} imagens entraram no canvas como Inputs de Imagem. Conecte-as a um bloco para usá-las.`,
      partial: (sent: number, total: number) =>
        `${sent} de ${total} imagens entraram no canvas; as outras falharam no envio. Tente de novo com elas.`,
    },

    result: {
      title: "Resultado",
      loading: "Carregando imagem…",
      missing: "Imagem indisponível.",
      missingHint: "O arquivo pode ter sido removido da galeria.",
      alt: "Imagem gerada",
      inputHandle: "Vem do bloco que gerou",
      outputHandle: "Ligue a um bloco para usar como referência",
      download: "Baixar",
      downloading: "Preparando…",
      /** A imagem de costas (E5c). O botão prepara; quem gera é a pessoa, no bloco. */
      backView: {
        prepare: "Preparar a imagem de costas",
        mismatch: "Confira se este resultado é frontal e se o bloco original mantém o mesmo Produto e as mesmas fotos. Nada foi gerado.",
        video: "Vista traseira · Ligue em De costas no Gerar Vídeo, se o modelo aceitar.",
        show: "Ver o bloco da imagem de costas",
        hint: "Cria um Gerar Imagem já ligado para a mesma pessoa, de costas. Não gera nem gasta nada.",
        noBackPhoto: "Para a imagem de costas, ponha a foto de costas no Input de Produto.",
      },
      useAsReference: "Usar como referência",
      useAsReferenceHint: "Cria um novo bloco Gerar Imagem já usando esta imagem",
      seePrompt: "Ver prompt",
      noGeneration: "Esta imagem não guarda o registro da geração.",
      remove: "Tirar do canvas (a imagem continua na galeria)",
      /**
       * The one card where duplicating would create nothing. Said as a reason
       * rather than hidden, so the header is the same header everywhere.
       */
      noDuplicate: "A imagem já está na galeria — duplicar o cartão não cria nada novo.",

      /**
       * A linhagem do filme montado — Fase 4 · item 2.
       *
       * «peça removida» e não «cena apagada»: o que sumiu foi o **clipe**, e a
       * cena continua no roteiro. Dizer "cena" mandaria a pessoa procurar no
       * lugar errado.
       */
      linhagemTitulo: "Peças do filme",
      linhagemRemovida: "peça removida",
      linhagemRemovidaHint:
        "O clipe desta posição foi apagado. O filme continua inteiro — os bytes dele são dele.",
    },

    lightbox: {
      title: "Imagem ampliada",
      videoTitle: "Vídeo",
      close: "Fechar",
      loading: "Carregando…",
      hint: "Clique na imagem para ampliar · Esc para fechar",
      zoomedHint: "Clique na imagem para reduzir · arraste para percorrer · Esc para fechar",
      // Vídeo não amplia — então a dica não pode prometer ampliar. Ela fala do
      // que existe ali: os controles do player e a saída.
      /**
     * A fila de clipes — Fase 2 do «vídeo final».
     *
     * O rótulo e a posição existem porque uma fila que avança sozinha precisa
     * dizer onde chegou; sem isso, o vídeo troca de conteúdo no meio e quem
     * assiste não sabe se aquilo é a cena seguinte ou um defeito desta.
     */
    filaPosicao: (n: number, total: number) => `· ${n} de ${total}`,
    filaHint: "As cenas tocam em sequência. ← → para voltar e pular, Esc para fechar.",
    filaAnterior: "Cena anterior",
    filaProximo: "Próxima cena",
    videoHint: "Use os controles para assistir · Esc para fechar",
      openHint: "Ver ampliada",
    },

    /** "Ver prompt usado" — the stored recipe, read back (§6 regra 3). */
    inspector: {
      title: "Prompt usado nesta imagem",
      close: "Fechar",
      loading: "Carregando…",
      missing: "Não foi possível carregar o registro desta geração.",
      written: "O que você escreveu",
      nothingWritten: "Nada — a personagem foi gerada nos padrões dela.",
      style: "Visual",
      styleOrigin: {
        node: "escolhido neste bloco",
        personagem: "herdado da personagem",
        padrao: "padrão do sistema",
      },
      character: "Personagem",
      noCharacter: "Nenhuma personagem foi mencionada.",
      anchoredBySheet: "ancorada na folha completa",
      textOnly: "só por texto, sem folha",
      /**
       * O item 3d, lido de volta. A cena compilada não contém mais a menção —
       * ela virou sujeito antes de traduzir —, então sem esta linha nada no
       * registro consegue dizer quais palavras da cena eram a personagem.
       */
      mentionSubjectPrefix: "Na cena,",
      mentionSubjectMiddle: "virou",
      mentionSubjectSuffix: "antes da tradução.",
      /** O item 3b: quantos "seu/sua" viraram "dela/dele" na mesma passada. */
      mentionPossessiveOne: "possessivo também virou",
      mentionPossessiveMany: "possessivos também viraram",
      director: "Regra do diretor",
      directed: "Você dirigiu a cena — os padrões da personagem não entraram.",
      directedByStyle:
        "O estilo dirigiu a cena — os padrões da personagem e o traje canônico não entraram.",
      recipe: "Receita do estilo",
      recipeVersion: "Catálogo",
      recipePaused: "em pausa:",
      defaults: "Prompt vazio — entraram os padrões da personagem, inclusive o traje canônico.",
      sceneAdjustments: "Ajustes de cena",
      /** The Portuguese name of each adjustable field, keyed by `campo`. */
      adjustmentField: {
        angulo_camera: "Ângulo de câmera",
        iluminacao: "Iluminação",
        expressao: "Expressão",
      },
      /**
       * A folha da menção, lida de volta como a imagem 1 que ela é.
       *
       * Ela nunca esteve nesta lista — só em `personagem.folha_asset_id` —, e
       * por isso a lista começava em "Imagem 2" sem nada explicando o 1.
       */
      anchorHint: "Entra como imagem 1 e ancora a identidade. Não é input: vem com a menção.",
      pausedAngle: "Ângulo em pausa",
      pausedAngleWhy: "o Input de Pose respondeu por ele",
      /**
       * Frente 1 · F2 — as palavras do card de produto, lidas de volta com a
       * origem do inglês: o da leitura da foto, a tradução feita na geração, ou
       * o Nome, quando a Descrição estava vazia.
       */
      productName: "Nome do produto",
      productText: "Descrição do produto",
      productTextOrigin: {
        leitura: "inglês da leitura da foto",
        traducao: "traduzida nesta geração",
        nome: "o Nome — a Descrição estava vazia",
      },
      mutedReferences: "Referências mudas",
      /** T1j: a folha que um card repetia, enviada uma vez só. */
      repeatedReferences: "Imagem repetida",
      repeatedNote: "A folha da personagem chegou também por um card e foi enviada uma vez só.",
      mutedSingular: "imagem estava conectada e não entrou nesta geração.",
      mutedPlural: "imagens estavam conectadas e não entraram nesta geração.",
      restrictions: "Restrições",
      sent: "O que foi para o modelo",
      noText: "Sem texto registrado.",
      noStructure:
        "Esta geração é anterior ao registro estruturado — só o texto final foi guardado.",
      fromVersion: "versão congelada",
      copy: "Copiar prompt",
      copied: "Copiado",
    },
    errors: {
      noModel: "Nenhum modelo de imagem disponível. Configure a chave do fornecedor.",
      notConfigured: "A chave deste fornecedor não está configurada no servidor.",
      invalid: "Não foi possível gerar com esses dados.",
      emptyRequest: "Escreva a cena ou chame uma personagem com @.",
      emptyCharacter:
        "Esta versão não tem folha completa nem campos confirmados — não há o que ancorar. Confirme campos ou gere a folha antes.",
      unknownVisualPrefix: "Este visual não existe na versão de",
      unknownVisualSuffix: "que vai na geração. Escolha outro em Ajustes.",
      unknownHandlePrefix: "Não existe personagem",
      unknownHandleSuffix: "no seu arsenal.",
      // Diz as duas coisas que a pessoa precisa: ela não sumiu, e onde fica o
      // conserto. Uma recusa que só diz não obriga a adivinhar.
      notLinkedPrefix: "A personagem",
      notLinkedSuffix:
        "não está vinculada a este projeto. Traga-a por “Adicionar existente”, no menu lateral — ela continua nos outros projetos.",
      noVersionPrefix: "A personagem",
      noVersionSuffix: "ainda não tem versão salva. Salve a v1 para poder chamá-la.",
      unknownVersionPrefix: "A personagem",
      unknownVersionSuffix: "não tem essa versão.",
      multipleCharacters: "Uma personagem por geração nesta versão. Deixe só uma menção @.",
      unsupportedSize:
        "Este modelo não gera nessa resolução. Escolha outra qualidade ou outro modelo.",
      unauthenticated: "Sua sessão expirou. Recarregue a página e entre de novo.",
      tooManyReferencesPrefix: "Este modelo aceita até",
      tooManyReferencesSuffix: "imagens de referência por geração.",
      /** The wire a product could not fit through, said before it is drawn. */
      productOverLimitPrefix: "Este produto ocupa",
      productOverLimitMiddle: "referências e só resta espaço para",
      productOverLimitSuffix:
        "Tire uma referência do bloco ou escolha um modelo com teto maior.",
      missingReference: "Uma das imagens de referência não está mais disponível.",
      translationFailed:
        "Não consegui traduzir seu texto agora — nada foi gerado nem cobrado. Tente de novo.",
      insufficientPrefix: "Saldo insuficiente: precisa de",
      insufficientMiddle: "e você tem",
      /** Only a positive moderation signal warrants a policy message. */
      refused: "O provedor bloqueou a geração por política de conteúdo. Confira a cena e as fotos. Nenhum crédito foi cobrado.",
      blocked: "O provedor bloqueou a geração sem informar o motivo. Nenhum crédito foi cobrado.",
      noImage: "O provedor respondeu sem entregar uma imagem. Nenhum crédito foi cobrado.",
      invalidImage: "O provedor indicou uma imagem inválida. Confira o formato e as fotos de referência.",
      providerTimeout: "A resposta do provedor demorou demais. Confira o histórico antes de tentar novamente.",
      providerFailure: "O provedor não conseguiu concluir a geração. Nenhum crédito foi cobrado.",
      failed: "Não foi possível gerar a imagem.",
    },
  },

  /**
   * O Mapa do sistema (/mapa) — só a moldura. O conteúdo dos cartões vem de
   * docs/mapa/mapa.json, que já é escrito em português. Plano: docs/plano-mapa-sistema.md.
   */
  systemMap: {
    title: "Mapa do sistema",
    navLabel: "Mapa",
    back: "Projetos",
    layersLabel: "Leituras do mapa",
    howToRead: "Como ler este mapa",
    howToReadText:
      "Cada cartão é uma peça do sistema, e as linhas mostram o que passa de uma para outra. Clique num cartão para ver o que ele faz, onde mora no código e o que falta.",
    legend: "Legenda",
    moneyMark: "Encosta em dinheiro",
    journeysTitle: "Caminhos",
    journeysHint: "Clique num caminho para acender as peças, passo a passo.",
    clearJourney: "Limpar o caminho",
    after: "Depois",
    missingButton: "O que falta",
    missingTitle: "O que falta nesta leitura",
    missingEmpty: "Nada pendente nesta leitura.",
    close: "Fechar",
    open: "Abrir a tela",
    viewSource: "Ver no GitHub",
    sections: {
      what: "O que é",
      how: "Como usar",
      notes: "Saber antes",
      missing: "Falta",
      incoming: "Recebe de",
      outgoing: "Entrega para",
      code: "Código",
      db: "Banco",
      docs: "Documentos",
      front: "Frente",
      layers: "Aparece em",
    },
    counts: (pieces: number, edges: number) => `${pieces} peças · ${edges} ligações`,
    source: "Fonte: docs/mapa/mapa.json · conferida por npm run mapa:conferir",
  },
} as const;
