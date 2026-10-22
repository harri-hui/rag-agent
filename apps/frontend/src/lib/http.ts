import ky, { HTTPError, TimeoutError } from 'ky';

// Ky 2 uses baseUrl. Keep a trailing slash so relative paths extend /api/.
const baseUrl = import.meta.env.VITE_API_BASE_URL || '/api/';
export const api = ky.create({
  baseUrl: baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`,
  timeout: 15_000,
  retry: 0,
});

// Demo assets stay independent of the backend API base URL.
export const demoApi = ky.create({
  baseUrl: '/demo/',
  timeout: 10_000,
  retry: 0,
});

export function getErrorMessage(error: unknown): string {
  if (error instanceof HTTPError)
    return `请求失败（HTTP ${error.response.status}），请检查接口和服务状态。`;
  if (error instanceof TimeoutError) return '请求超时，请检查服务后重试。';
  if (error instanceof Error && error.name === 'AbortError')
    return '请求已停止。';
  if (error instanceof TypeError)
    return '无法连接服务，请检查网络及后端是否启动。';
  return error instanceof Error ? error.message : '发生未知错误，请重试。';
}
