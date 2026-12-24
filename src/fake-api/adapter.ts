import {
  AxiosError,
  AxiosHeaders,
  CanceledError,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'

import { ApiError, handleRequest } from '@/fake-api/handlers'

const isTest = import.meta.env.MODE === 'test'

// Long enough to see loading states, short enough not to annoy; tests do not wait.
const latency = () => (isTest ? 0 : 300 + Math.random() * 400)

function wait(config: InternalAxiosRequestConfig) {
  return new Promise<void>((resolve, reject) => {
    const signal = config.signal
    const abort = () => {
      clearTimeout(timer)
      reject(new CanceledError(undefined, undefined, config))
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener?.('abort', abort)
      resolve()
    }, latency())
    if (signal?.aborted) abort()
    else signal?.addEventListener?.('abort', abort)
  })
}

// Answers Axios requests from memory, with real status codes and cancellation.
export async function fakeApiAdapter(config: InternalAxiosRequestConfig): Promise<AxiosResponse> {
  await wait(config)
  const respond = (status: number, data: unknown): AxiosResponse => ({
    status,
    statusText: '',
    data,
    headers: new AxiosHeaders(),
    config,
  })

  try {
    const data = handleRequest({
      method: (config.method ?? 'get').toUpperCase(),
      path: config.url ?? '/',
      query: config.params ?? {},
      body: typeof config.data === 'string' ? JSON.parse(config.data) : config.data,
    })
    return respond(200, structuredClone(data))
  } catch (error) {
    if (!(error instanceof ApiError)) throw error
    const response = respond(error.status, { message: error.message })
    throw new AxiosError(
      `Request failed with status code ${error.status}`,
      AxiosError.ERR_BAD_REQUEST,
      config,
      null,
      response,
    )
  }
}
