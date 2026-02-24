export const endpoints = {
  overviewMetrics: (projectId: string) =>
    `/projects/${projectId}/metrics/overview`,
  chartData: (projectId: string, chartName: string) =>
    `/projects/${projectId}/charts/${chartName}`,
  chartOptions: (projectId: string, chartName: string) =>
    `/projects/${projectId}/charts/${chartName}/options`,
} as const;
