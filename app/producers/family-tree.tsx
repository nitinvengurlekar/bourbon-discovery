"use client";

import Link from "next/link";
import { useState } from "react";
import type { EntityExplorerRecord, EntityBottleConnection } from "@/lib/data/discovery";
import { formatLabel } from "@/lib/format";

interface FamilyTreeProps {
  record: EntityExplorerRecord;
}

interface TreeNode {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

const styleColors: Record<string, string> = {
  bourbon: "#D8A373",
  rye: "#92B883",
  wheated_bourbon: "#EAC48E",
  finished_bourbon: "#C58B7A",
  finished_rye: "#7FAEB8",
  other: "#B7B0A8",
};

const treeWidth = 860;
const producerX = 16;
const producerWidth = 218;
const producerHeight = 76;
const styleX = 306;
const styleWidth = 156;
const styleHeight = 42;
const bottleX = 540;
const bottleWidth = 300;
const bottleHeight = 40;
const bottleRowHeight = 50;
const groupGap = 22;
const topPadding = 22;

function groupByStyle(connections: EntityBottleConnection[]) {
  const groups = new Map<string, EntityBottleConnection[]>();

  connections.forEach((connection) => {
    const style = connection.bottle.style ?? "other";
    const current = groups.get(style) ?? [];
    groups.set(style, [...current, connection]);
  });

  return Array.from(groups.entries()).sort(([left], [right]) => left.localeCompare(right));
}

function makePath(from: TreeNode, to: TreeNode) {
  const startX = from.x + from.width;
  const startY = from.y + from.height / 2;
  const endX = to.x;
  const endY = to.y + to.height / 2;
  const curve = Math.max(80, (endX - startX) / 2);

  return `M ${startX} ${startY} C ${startX + curve} ${startY}, ${endX - curve} ${endY}, ${endX} ${endY}`;
}

function splitLabel(label: string, maxLength = 24, maxLines = 2) {
  if (label.length <= maxLength) {
    return [label];
  }

  const words = label.split(" ");
  const lines: string[] = [];
  let current = "";

  words.forEach((word) => {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxLength && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  });

  if (current) {
    lines.push(current);
  }

  if (lines.length <= maxLines) {
    return lines;
  }

  const visibleLines = lines.slice(0, maxLines);
  const finalLine = visibleLines[maxLines - 1];
  visibleLines[maxLines - 1] =
    finalLine.length >= maxLength ? `${finalLine.slice(0, Math.max(0, maxLength - 1))}...` : `${finalLine}...`;

  return visibleLines;
}

function NodeLabel({
  node,
  align = "start",
  fill = "#25211D",
  fontSize = 13,
  fontWeight = 600,
  lineHeight = 15,
  maxLength = 24,
  maxLines = 2,
  yOffset = 18,
}: {
  node: TreeNode;
  align?: "start" | "middle";
  fill?: string;
  fontSize?: number;
  fontWeight?: number;
  lineHeight?: number;
  maxLength?: number;
  maxLines?: number;
  yOffset?: number;
}) {
  const lines = splitLabel(node.label, maxLength, maxLines);
  const textX = align === "middle" ? node.x + node.width / 2 : node.x + 10;
  const textAnchor = align === "middle" ? "middle" : "start";

  return (
    <text fill={fill} fontSize={fontSize} fontWeight={fontWeight} textAnchor={textAnchor} x={textX} y={node.y + yOffset}>
      {lines.map((line, index) => (
        <tspan dy={index === 0 ? 0 : lineHeight} key={`${node.id}-${line}-${index}`} x={textX}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

export function FamilyTree({ record }: FamilyTreeProps) {
  const [showMobileTree, setShowMobileTree] = useState(false);
  const styleGroups = groupByStyle(record.connections);

  if (!styleGroups.length) {
    return null;
  }

  const bottleRows = record.connections.length;
  const height = Math.max(230, bottleRows * bottleRowHeight + styleGroups.length * groupGap + 36);
  const producerNode: TreeNode = {
    id: record.id,
    label: record.name,
    x: producerX,
    y: height / 2 - producerHeight / 2,
    width: producerWidth,
    height: producerHeight,
  };

  let nextBottleY = topPadding;
  const styleNodes: Array<{ node: TreeNode; color: string; connections: EntityBottleConnection[] }> = [];
  const bottleNodes: Array<{ node: TreeNode; color: string; connection: EntityBottleConnection }> = [];

  styleGroups.forEach(([style, connections], groupIndex) => {
    const groupStartY = nextBottleY;
    connections.forEach((connection) => {
      bottleNodes.push({
        node: {
          id: connection.bottle.id,
          label: connection.bottle.name,
          x: bottleX,
          y: nextBottleY,
          width: bottleWidth,
          height: bottleHeight,
        },
        color: styleColors[style] ?? styleColors.other,
        connection,
      });
      nextBottleY += bottleRowHeight;
    });

    const groupEndY = nextBottleY - bottleRowHeight;
    styleNodes.push({
      node: {
        id: style,
        label: formatLabel(style),
        x: styleX,
        y: (groupStartY + groupEndY) / 2 - styleHeight / 2,
        width: styleWidth,
        height: styleHeight,
      },
      color: styleColors[style] ?? styleColors.other,
      connections,
    });

    if (groupIndex < styleGroups.length - 1) {
      nextBottleY += groupGap;
    }
  });

  return (
    <section className="mt-4 border-t border-charcoal/10 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-charcoal">Family Tree</p>
          <p className="text-xs text-charcoal/55">Producer to style to bottle</p>
        </div>
        <button
          aria-expanded={showMobileTree}
          className="rounded border border-charcoal/15 bg-paper px-3 py-2 text-xs font-semibold text-charcoal transition hover:border-copper md:hidden"
          onClick={() => setShowMobileTree((current) => !current)}
          type="button"
        >
          {showMobileTree ? "Hide tree" : "View tree"}
        </button>
      </div>
      <div className="mt-3 grid gap-3 md:hidden">
        <div className="rounded border border-charcoal/10 bg-charcoal p-3 text-paper">
          <p className="break-words text-base font-semibold leading-tight">{record.name}</p>
          <p className="mt-1 text-sm text-paper/70">
            {record.connections.length} connected bottle{record.connections.length === 1 ? "" : "s"}
          </p>
        </div>
        {styleGroups.map(([style, connections]) => {
          const color = styleColors[style] ?? styleColors.other;

          return (
            <div className="rounded border border-charcoal/10 bg-paper p-3" key={style}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: color }} />
                  <p className="break-words text-sm font-semibold text-charcoal">{formatLabel(style)}</p>
                </div>
                <span className="shrink-0 text-xs text-charcoal/55">
                  {connections.length} bottle{connections.length === 1 ? "" : "s"}
                </span>
              </div>
              <div className="mt-3 grid gap-2">
                {connections.map((connection) => (
                  <Link
                    className="rounded border border-charcoal/10 bg-white p-3 transition hover:border-copper"
                    href={`/bottles/${connection.bottle.id}`}
                    key={connection.relationship.id}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="min-w-0 break-words text-sm font-semibold leading-tight text-charcoal">
                        {connection.bottle.name}
                      </p>
                      <span className="shrink-0 rounded bg-paper px-2 py-1 text-xs text-charcoal/65">
                        {connection.relationship.confidence}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div
        className={`mt-3 overflow-x-auto rounded border border-charcoal/10 bg-paper ${
          showMobileTree ? "block" : "hidden"
        } md:block`}
      >
        <svg
          aria-label={`${record.name} family tree`}
          className="min-w-[860px]"
          height={height}
          role="img"
          viewBox={`0 0 ${treeWidth} ${height}`}
          width="100%"
        >
          <rect className="fill-white" height={height} width={treeWidth} />

          {styleNodes.map(({ node, color }) => (
            <path
              d={makePath(producerNode, node)}
              fill="none"
              key={`${producerNode.id}-${node.id}`}
              opacity="0.7"
              stroke={color}
              strokeLinecap="round"
              strokeWidth="14"
            />
          ))}

          {bottleNodes.map(({ node, color, connection }) => {
            const styleNode = styleNodes.find((styleNodeItem) => styleNodeItem.node.id === (connection.bottle.style ?? "other"));
            if (!styleNode) {
              return null;
            }

            return (
              <path
                d={makePath(styleNode.node, node)}
                fill="none"
                key={`${styleNode.node.id}-${node.id}`}
                opacity="0.75"
                stroke={color}
                strokeLinecap="round"
                strokeWidth="8"
              />
            );
          })}

          <rect fill="#25211D" height={producerNode.height} rx="4" width={producerNode.width} x={producerNode.x} y={producerNode.y} />
          <NodeLabel fill="#FFFFFF" fontSize={13} lineHeight={14} maxLength={22} maxLines={2} node={producerNode} yOffset={24} />
          <text fill="#D8D1C7" fontSize="11" x={producerNode.x + 10} y={producerNode.y + producerNode.height - 16}>
            {record.connections.length} connected bottles
          </text>

          {styleNodes.map(({ node, color, connections }) => (
            <g key={node.id}>
              <rect fill={color} height={node.height} opacity="0.95" rx="4" width={node.width} x={node.x} y={node.y} />
              <NodeLabel align="middle" fontSize={12} maxLength={18} maxLines={1} node={node} yOffset={16} />
              <text fill="#5F554C" fontSize="10" textAnchor="middle" x={node.x + node.width / 2} y={node.y + 31}>
                {connections.length} bottle{connections.length === 1 ? "" : "s"}
              </text>
            </g>
          ))}

          {bottleNodes.map(({ node, color, connection }) => (
            <a href={`/bottles/${connection.bottle.id}`} key={node.id}>
              <g>
                <rect fill="#FAF7F1" height={node.height} rx="4" stroke={color} strokeWidth="2" width={node.width} x={node.x} y={node.y} />
                <NodeLabel fontSize={11} lineHeight={12} maxLength={28} maxLines={2} node={node} yOffset={15} />
                <text fill="#7D756C" fontSize="10" x={node.x + node.width - 10} y={node.y + 23} textAnchor="end">
                  {connection.relationship.confidence}
                </text>
              </g>
            </a>
          ))}
        </svg>
      </div>
    </section>
  );
}
