# Plano · O vídeo que nasce do texto

> **Status: a parte 1 virou a base do bloco «Criar um clipe»** (27/12/2026). O dono aprovou os [módulos do Arsenal](plano-modulos.md), e
> o Gerar Vídeo não muda: **o §1 abaixo foi substituído**. O código pronto saiu do Gerar Vídeo e está guardado em
> `scratchpad/trabalho/modulos/base-criar-um-clipe/`; ele entra na fase 3 daquele plano. As partes 2 e 3 não começaram.

**De onde veio.** No primeiro teste do projeto bíblico, o dono ligou só um Input de Prompt no Gerar Vídeo e o bloco recusou.
Nas palavras dele: «Se o modelo aceita gerar um vídeo a partir de um prompt, o nosso sistema também deveria aceitar». E quem faz
vídeo de bichos ou de bonecos 3D abria os Ajustes e só encontrava ações de provador de roupa.

## 1. A decisão de 26/12: um bloco só, que se adapta ao que está ligado (substituída)

| O que está ligado | Como o Gerar Vídeo fica |
|---|---|
| **Só texto** | gera direto do texto, sem falar em produto, costas ou provador |
| **Uma imagem** | anima a imagem, como sempre |
| **Um movimento** | copia o movimento, como sempre |

Dois blocos obrigariam a pessoa a adivinhar qual usar.

## 2. As partes

| Parte | O que entrega | Situação |
|---|---|---|
| **1** | gerar só com texto; a fala entre aspas no idioma original; os Ajustes de provador só com imagem | guardada, para «Criar um clipe» |
| **2** | o Muse Video 2 (Meta, pela fal), com texto, imagem e fala | desenho com a equipe |
| **3** | Ajustes para todo tipo de vídeo: animais, bonecos 3D, paisagens | sem data: no bloco novo, quem diz o tipo é o texto |

## 3. O que a parte 1 faz

- **A rota de texto é irmã da de imagem.** O catálogo continua com uma linha por modelo; o adaptador da fal sabe a rota de texto de cada
  um e as proporções que ela aceita. **Sem migration.** Lido na fal em 26/12/2026: o preço por segundo é igual nas duas rotas, nos onze
  modelos. O Kling 2.1 Standard não tem rota de texto e continua pedindo imagem.
- **A proporção é sempre dita.** Sem imagem não existe «Da imagem»: o bloco começa em 9:16 e só oferece as que a rota aceita. O servidor
  recusa pedido só de texto sem proporção.
- **Fio de imagem ligado é intenção de imagem.** Com um card de imagem vazio, um resultado que ainda não saiu ou só a imagem de costas,
  o bloco espera a imagem. Nunca troca em silêncio para «só texto».
- **Sem imagem, estilo e ação do provador não entram.** As receitas de hoje descrevem uma imagem de partida. O botão Ajustes some, a
  escolha guardada fica em pausa e volta quando a imagem volta. O servidor recusa quem mandar assim mesmo.
- **O que está entre aspas não é traduzido.** Vale para `"…"`, `“…”` e `«…»`, com ou sem imagem. O trecho sai do texto antes da tradução
  e volta igual; **desde 27/12, só em «Criar um clipe»**; se o tradutor perder a marca, o pedido é recusado, sem cobrança. O pedido leva uma frase curta pedindo que as palavras
  entre aspas fiquem como foram escritas.
- **A falha apareceu num vídeo de verdade** (26/12, 12:01, Veo 3.1 Fast, 670 ⚡): o dono escreveu a fala em português, entre aspas, e o
  pedido saiu do site com «Forget what has passed. Look, I am doing something new!».
- **Fala com o som desligado** ganha um aviso no bloco, antes do clique.

**Pior caso de um clique:** o preço que está no botão, uma vez. A submissão continua sendo uma por clique, sem reenvio automático.

## 4. O que só um vídeo pago responde

Se cada modelo fala bem em português a partir do texto. O primeiro clique é do dono, num vídeo para valer.
