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

function splitLabel(label: string, maxLength = 24) {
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

  return lines.slice(0, 2);
}

function NodeLabel({ node, align = "start" }: { node: TreeNode; align?: "start" | "middle" }) {
  const lines = splitLabel(node.label);
  const textX = align === "middle" ? node.x + node.width / 2 : node.x + 10;
  const textAnchor = align === "middle" ? "middle" : "start";

  return (
    <text className="fill-charcoal text-[13px] font-semibold" textAnchor={textAnchor} x={textX} y={node.y + 18}>
      {lines.map((line, index) => (
        <tspan dy={index === 0 ? 0 : 15} key={line} x={textX}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

export function FamilyTree({ record }: FamilyTreeProps) {
  const styleGroups = groupByStyle(record.connections);

  if (!styleGroups.length) {
    return null;
  }

  const bottleRows = record.connections.length;
  const height = Math.max(260, bottleRows * 48 + styleGroups.length * 22 + 36);
  const producerNode: TreeNode = {
    id: record.id,
    label: record.name,
    x: 20,
    y: height / 2 - 38,
    width: 180,
    height: 76,
  };

  let nextBottleY = 26;
  const styleNodes: Array<{ node: TreeNode; color: string; connections: EntityBottleConnection[] }> = [];
  const bottleNodes: Array<{ node: TreeNode; color: string; connection: EntityBottleConnection }> = [];

  styleGroups.forEach(([style, connections], groupIndex) => {
    const groupStartY = nextBottleY;
    connections.forEach((connection) => {
      bottleNodes.push({
        node: {
          id: connection.bottle.id,
          label: connection.bottle.name,
          x: 720,
          y: nextBottleY,
          width: 250,
          height: 34,
        },
        color: styleColors[style] ?? styleColors.other,
        connection,
      });
      nextBottleY += 48;
    });

    const groupEndY = nextBottleY - 48;
    styleNodes.push({
      node: {
        id: style,
        label: formatLabel(style),
        x: 360,
        y: (groupStartY + groupEndY) / 2 - 20,
        width: 180,
        height: 40,
      },
      color: styleColors[style] ?? styleColors.other,
      connections,
    });

    if (groupIndex < styleGroups.length - 1) {
      nextBottleY += 26;
    }
  });

  return (
    <section className="mt-4 border-t border-charcoal/10 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-charcoal">Family Tree</p>
        <p className="text-xs text-charcoal/55">Producer to style to bottle</p>
      </div>
      <div className="mt-3 overflow-x-auto rounded border border-charcoal/10 bg-paper">
        <svg aria-label={`${record.name} family tree`} className="min-w-[1000px]" height={height} role="img" viewBox={`0 0 1000 ${height}`} width="100%">
          <rect className="fill-white" height={height} width="1000" />

          {styleNodes.map(({ node, color }) => (
            <path
              d={makePath(producerNode, node)}
              fill="none"
              key={`${producerNode.id}-${node.id}`}
              opacity="0.7"
              stroke={color}
              strokeLinecap="round"
              strokeWidth="18"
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
                strokeWidth="10"
              />
            );
          })}

          <rect fill="#25211D" height={producerNode.height} rx="4" width={producerNode.width} x={producerNode.x} y={producerNode.y} />
          <text className="fill-white text-[15px] font-semibold" x={producerNode.x + 12} y={producerNode.y + 32}>
            {producerNode.label}
          </text>
          <text className="fill-white/70 text-[12px]" x={producerNode.x + 12} y={producerNode.y + 52}>
            {record.connections.length} connected bottles
          </text>

          {styleNodes.map(({ node, color, connections }) => (
            <g key={node.id}>
              <rect fill={color} height={node.height} opacity="0.95" rx="4" width={node.width} x={node.x} y={node.y} />
              <NodeLabel align="middle" node={node} />
              <text className="fill-charcoal/70 text-[11px]" textAnchor="middle" x={node.x + node.width / 2} y={node.y + 34}>
                {connections.length} bottle{connections.length === 1 ? "" : "s"}
              </text>
            </g>
          ))}

          {bottleNodes.map(({ node, color, connection }) => (
            <a href={`/bottles/${connection.bottle.id}`} key={node.id}>
              <g>
                <rect fill="#FAF7F1" height={node.height} rx="4" stroke={color} strokeWidth="2" width={node.width} x={node.x} y={node.y} />
                <NodeLabel node={node} />
                <text className="fill-charcoal/55 text-[11px]" x={node.x + node.width - 10} y={node.y + 22} textAnchor="end">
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
