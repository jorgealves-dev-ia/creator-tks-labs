"use client";

import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";

import { NodeHeader } from "@/components/nodes/node-header";
import { PromptField } from "@/components/nodes/prompt-field";
import { useCanvasStore } from "@/lib/canvas/store";
import { t } from "@/lib/i18n/pt-BR";

/**
 * "Input de Prompt" — words kept on the canvas, to be wired where they are needed.
 *
 * The same sentence can feed an image and the video after it, or three images at
 * once, and is written in one place. The field is the one of the generating block,
 * `@` included, because this text becomes part of that one.
 */

const copy = t.inputs.prompt;

export type InputPromptNodeData = { text?: string };

export type InputPromptNodeType = Node<InputPromptNodeData, "input-prompt">;

export function InputPromptNode({ id, data, selected }: NodeProps<InputPromptNodeType>) {
  const updateNodeData = useCanvasStore((state) => state.updateNodeData);

  return (
    <div
      className={`group/node w-72 rounded-xl border bg-surface-raised shadow-lg shadow-black/30
                  transition-colors ${selected ? "border-accent" : "border-line"}`}
    >
      <NodeHeader nodeId={id} kind="input-prompt" title={copy.title} removeHint={copy.remove} />

      <div className="p-3">
        <PromptField
          id={`prompt-card-${id}`}
          value={data.text ?? ""}
          onChange={(text) => updateNodeData(id, { text })}
        />

        <p className="mt-1.5 text-[10px] leading-relaxed text-ink-faint">{copy.hint}</p>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        title={copy.outputHandle}
        className="!size-2.5 !border-2 !border-canvas !bg-accent"
      />
    </div>
  );
}
