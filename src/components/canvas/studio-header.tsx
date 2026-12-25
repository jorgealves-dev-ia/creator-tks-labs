"use client";

import Link from "next/link";

import { BrandIcon } from "@/components/brand/brand";
import { TikTokAccounts } from "@/components/social/tiktok-accounts";
import { signOut } from "@/lib/auth/actions";
import { useCanvasStore } from "@/lib/canvas/store";
import { useSaveWorkflow } from "@/lib/canvas/use-autosave";
import { liveCount, useQueue } from "@/lib/generation/queue";
import { t } from "@/lib/i18n/pt-BR";
import { useProjectStatusFeed, useSeedFlowStatus } from "@/lib/projects/status-feed";
import { formatBRL, formatSparks, sparksToCents } from "@/lib/sparks";
import { useBalance } from "@/lib/sparks/balance-store";
import { useWalletFeed } from "@/lib/sparks/wallet-feed";

import { FlowTabs, type FlowTabData } from "./flow-tabs";
import { ProjectTab, type ProjectTabData } from "./project-tab";
import { SaveIndicator } from "./save-indicator";

type StudioHeaderProps = {
  /** O cliente aberto — o único que esta barra mostra. */
  project: ProjectTabData;
  /** Os fluxos dele, na ordem da barra (C2). */
  flows: FlowTabData[];
  /** O fluxo aberto. */
  activeFlowId: string;
  balanceCents: number;
  /** De quem é o cliente — o filtro do canal que mantém o ponto ao vivo. */
  userId: string;
  /** Só a conta dona liga o TikTok; quem recusa os outros é o servidor. */
  isOwner: boolean;
};

/**
 * Floats above the canvas rather than sitting in a layout row, so the canvas
 * keeps the full viewport underneath it.
 */
export function StudioHeader({
  project,
  flows,
  activeFlowId,
  balanceCents,
  userId,
  isOwner,
}: StudioHeaderProps) {
  /**
   * A barra é a leitora de `projects` nesta tela, então é ela quem abre o canal.
   *
   * O canal escuta o usuário, não o cliente, e a semeadura leva só o cliente
   * aberto — é o único ponto desenhado aqui.
   */
  useProjectStatusFeed(userId, [project]);
  // E a bolinha de cada fluxo, no mesmo canal: o servidor semeia, o banco avisa.
  useSeedFlowStatus(project.id, project.flow_status);

  /**
   * O saldo, ao vivo — e o cabeçalho passa a ler o store, não a `prop`.
   *
   * Ler a prop era o que o deixava surdo: ela só muda quando o servidor
   * renderiza de novo, e a cobrança de um vídeo acontece no webhook, sem
   * resposta nenhuma voltando para o navegador. O número ficava parado com o
   * dinheiro já debitado — a tela mentindo sobre dinheiro, que é a única
   * mentira que este produto não pode contar.
   *
   * A prop continua sendo o lastro do primeiro quadro: a semeadura acontece num
   * efeito, então antes dela quem responde é o que o servidor renderizou.
   */
  useWalletFeed(userId);

  const liveSparks = useBalance((state) => state.sparks);

  // De volta a centavos, que é a unidade de tudo que é dinheiro aqui e a que o
  // `formatBRL` do título espera. A ida e volta é exata: `CENTS_PER_SPARK` é a
  // única definição da taxa, e mudá-la já obriga a varrer todas as telas.
  const cents = liveSparks === null ? balanceCents : sparksToCents(liveSparks);

  const save = useSaveWorkflow();

  /**
   * What the canvas does before the TikTok window leaves it. Leaving drops the image queue:
   * what waits is lost, what runs may be charged and never reach the canvas. Then it saves;
   * unsaved, nobody leaves.
   */
  async function leaveCanvas() {
    const rendering = () => Object.values(useQueue.getState().byNode).some((slots) => liveCount(slots) > 0);
    if (rendering()) return "rendering";

    try {
      if (useCanvasStore.getState().saveStatus !== "saved") await save();
    } catch {
      // The status below says it did not save.
    }

    // Asked again: an image may have been queued while the canvas was being saved.
    if (rendering()) return "rendering";
    return useCanvasStore.getState().saveStatus === "saved" ? null : "saveFailed";
  }

  return (
    <header
      data-studio-header
      className="absolute inset-x-3 top-3 z-20 flex h-14 items-center gap-3 rounded-xl
                 border border-line bg-surface/70 px-3 shadow-lg shadow-black/30
                 backdrop-blur-xl"
    >
      {/* A chama é o caminho de volta ao vestíbulo. Era enfeite (`aria-hidden`)
          enquanto o canvas era a única tela; virou navegação no dia em que
          passou a existir um lugar para onde voltar. */}
      <Link
        href="/"
        title={t.dashboard.backHint}
        className="shrink-0 rounded-[22%] transition-[box-shadow] hover:shadow-[0_0_0_1px_var(--color-accent),0_0_14px_var(--color-accent)]"
      >
        <BrandIcon size={30} />
        <span className="sr-only">{t.dashboard.backHint}</span>
      </Link>

      <div className="h-6 w-px shrink-0 bg-line" />

      {/* O cliente aberto e, à direita, os fluxos dele (C2, 10/12/2026). Os
          outros clientes moram na tela inicial, e o caminho até eles é a chama —
          ver o comentário de `ProjectTab`. O «+» cria **fluxo**, nunca cliente. */}
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <nav aria-label={t.studio.clientNav} className="flex shrink-0 items-center">
          <ProjectTab project={project} />
        </nav>

        {isOwner ? (
          <TikTokAccounts
            key={activeFlowId}
            project={{ id: project.id, flowId: activeFlowId }}
            prepare={leaveCanvas}
            hint={t.tiktokAccounts.buttonHint}
            // On a phone the bar has no room left: the button hangs just below it.
            className="shrink-0 rounded-lg border border-line px-2 py-1 text-xs text-ink-muted transition-colors
                       hover:bg-surface-hover hover:text-ink max-md:absolute max-md:right-0 max-md:top-full
                       max-md:mt-2 max-md:bg-surface"
          />
        ) : null}

        <span aria-hidden className="shrink-0 text-ink-faint">
          /
        </span>

        <FlowTabs projectId={project.id} flows={flows} activeId={activeFlowId} />
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <SaveIndicator />

        <div
          title={`${t.studio.sparksTooltip} — ${formatBRL(cents)}`}
          className="flex items-center gap-1.5 rounded-lg border border-line
                     bg-surface-raised px-2.5 py-1"
        >
          <span aria-hidden className="text-xs">
            ⚡
          </span>
          <span className="text-xs font-medium tabular-nums text-ink">
            {formatSparks(cents)}
          </span>
          <span className="sr-only">{t.studio.sparksLabel}</span>
        </div>

        <form action={signOut}>
          <button
            type="submit"
            className="rounded-lg px-2 py-1 text-xs text-ink-muted transition-colors
                       hover:bg-surface-hover hover:text-ink"
          >
            {t.auth.signOut}
          </button>
        </form>
      </div>
    </header>
  );
}
