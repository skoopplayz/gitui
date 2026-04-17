import Link from "next/link";
import { Box, NavList } from "@primer/react";
import { GitPullRequestIcon, IssueOpenedIcon, CodeIcon, RepoIcon } from "@primer/octicons-react";

export function RepoSidebar({ owner, repo }: { owner: string; repo: string }) {
  return (
    <Box
      sx={{
        border: "1px solid",
        borderColor: "border.default",
        borderRadius: 2,
        p: 2,
        position: "sticky",
        top: 88
      }}
    >
      <NavList>
        <NavList.Item as={Link} href={`/${owner}/${repo}`}>
          <NavList.LeadingVisual>
            <CodeIcon />
          </NavList.LeadingVisual>
          Code
        </NavList.Item>
        <NavList.Item as={Link} href={`/${owner}/${repo}/issues`}>
          <NavList.LeadingVisual>
            <IssueOpenedIcon />
          </NavList.LeadingVisual>
          Issues
        </NavList.Item>
        <NavList.Item as={Link} href={`/${owner}/${repo}/pulls`}>
          <NavList.LeadingVisual>
            <GitPullRequestIcon />
          </NavList.LeadingVisual>
          Pull requests
        </NavList.Item>
        <NavList.Item as={Link} href={`/${owner}/${repo}`}>
          <NavList.LeadingVisual>
            <RepoIcon />
          </NavList.LeadingVisual>
          Insights
        </NavList.Item>
      </NavList>
    </Box>
  );
}
