import { Job } from '../types';

export const generateCombinedMarkdown = (jobs: Job[]) => {
  const validJobs = jobs.filter(j => j.result);
  if (validJobs.length === 0) return;

  const timestamp = new Date().toLocaleString();
  let markdown = `# Combined Transcript Report
Generated: ${timestamp}
Total Documents: ${validJobs.length}

---

## Table of Contents
`;

  // Generate Table of Contents
  validJobs.forEach((job, i) => {
    if (!job.result) return;
    // Create a safe anchor link
    markdown += `${i + 1}. [${job.result.title}](#doc-${i + 1})\n`;
  });

  markdown += `\n---\n\n`;

  // Generate Content
  validJobs.forEach((job, i) => {
    if (!job.result) return;
    
    markdown += `<div id="doc-${i + 1}"></div>\n\n`;
    markdown += `## ${i + 1}. ${job.result.title}\n\n`;
    markdown += `**Source URL:** ${job.result.url}\n\n`;
    markdown += `**Analysis Type:** ${job.result.isExact ? 'Exact Transcript' : 'AI Summary'}\n\n`;
    markdown += `### Content\n\n`;
    markdown += `${job.result.content}\n\n`;
    markdown += `---\n\n`;
  });

  // Create and trigger download
  const blob = new Blob([markdown], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `TubeScript_Combined_Report_${new Date().toISOString().slice(0, 10)}.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};