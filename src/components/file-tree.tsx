import Link from "next/link";
import { Box, Link as PrimerLink, Text } from "@primer/react";
import { FileIcon, FileDirectoryIcon } from "@primer/octicons-react";
import type { FileTreeNode } from "@/lib/utils";

export function FileTree({
  nodes,
  owner,
  repo,
  branch
}: {
  nodes: FileTreeNode[];
  owner: string;
  repo: string;
  branch: string;
}) {
  return (
    <Box as="ul" sx={{ listStyle: "none", p: 0, m: 0 }}>
      {nodes.map((node) => (
        <Box as="li" key={node.path} sx={{ py: 1 }}>
          <PrimerLink
            as={Link}
            href={`/${owner}/${repo}?branch=${branch}&path=${encodeURIComponent(node.path)}`}
            muted
            sx={{ display: "flex", alignItems: "center", gap: 2 }}
          >
            {node.isDirectory ? <FileDirectoryIcon /> : <FileIcon />}
            <Text>{node.name}</Text>
          </PrimerLink>
          {node.children?.length ? (
            <Box sx={{ pl: 3, borderLeft: "1px solid", borderColor: "border.muted", ml: 2, mt: 1 }}>
              <FileTree nodes={node.children} owner={owner} repo={repo} branch={branch} />
            </Box>
          ) : null}
        </Box>
      ))}
    </Box>
  );
}
