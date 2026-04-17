import clsx from "clsx";
import { formatDistanceToNow } from "date-fns";

export function cn(...values: Array<string | false | null | undefined>) {
  return clsx(values);
}

export function timeAgo(date: Date | string) {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function slugToTitle(value: string) {
  return value
    .split(/[-_/]/g)
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}

export type FileTreeNode = {
  name: string;
  path: string;
  children?: FileTreeNode[];
  isDirectory: boolean;
};

export function buildFileTree(paths: Array<{ path: string; isDirectory: boolean }>) {
  const root: FileTreeNode[] = [];

  for (const item of paths) {
    const parts = item.path.split("/");
    let currentLevel = root;
    let currentPath = "";

    for (let index = 0; index < parts.length; index += 1) {
      const part = parts[index];
      currentPath = currentPath ? `${currentPath}/${part}` : part;
      const isLeaf = index === parts.length - 1;

      let node = currentLevel.find((entry) => entry.name === part);
      if (!node) {
        node = {
          name: part,
          path: currentPath,
          isDirectory: isLeaf ? item.isDirectory : true,
          children: isLeaf && !item.isDirectory ? undefined : []
        };
        currentLevel.push(node);
      }

      if (!node.children) {
        node.children = [];
      }

      currentLevel = node.children;
    }
  }

  return root;
}
