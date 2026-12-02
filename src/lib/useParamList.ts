import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

function safeDecode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

/**
 * A multi-value filter stored as repeated URL query parameters (e.g. `?severity=high&severity=medium`),
 * avoiding double-encoding while still reading legacy comma-separated links gracefully.
 */
export function useParamList(name: string): [string[], (next: string[]) => void] {
  const [params, setParams] = useSearchParams();
  const key = params.getAll(name).join('\0');
  const values = useMemo(() => {
    const all = key ? key.split('\0') : [];
    if (all.length === 1 && (all[0].includes(',') || /%[0-9a-f]{2}/i.test(all[0]))) {
      return all[0].split(',').map(safeDecode).filter(Boolean);
    }
    return all.filter(Boolean);
  }, [key]);
  const setValues = useCallback(
    (next: string[]) => {
      setParams(
        (prev) => {
          const updated = new URLSearchParams(prev);
          updated.delete(name);
          for (const v of next) updated.append(name, v);
          return updated;
        },
        { replace: true },
      );
    },
    [name, setParams],
  );
  return [values, setValues];
}

/** Query string for a drill-down link into a filtered list. */
export function listQuery(filters: Record<string, string[]>): string {
  const params = new URLSearchParams();
  for (const [name, values] of Object.entries(filters)) {
    for (const v of values) params.append(name, v);
  }
  const text = params.toString();
  return text ? `?${text}` : '';
}

export const pipelineHref = (pipelineKey: string) => `/pipelines/${encodeURIComponent(pipelineKey)}`;

/** The page for trying an edit to a pipeline, optionally opening one function (by index) for editing. */
export const pipelineTestHref = (pipelineKey: string, fnIndex?: number) =>
  `${pipelineHref(pipelineKey)}/test${fnIndex === undefined ? '' : `?fn=${fnIndex}`}`;

/**
 * The pipeline's page in the Cribl UI. Absolute, because the app runs in an iframe (and in live
 * preview on another origin entirely), so the Cribl host is taken from the API base URL.
 */
export function criblPipelineUrl(group: { id: string; type: string }, pipeline: { id: string; pack?: string }): string {
  const product = group.type === 'edge' ? 'edge' : 'stream';
  const pack = pipeline.pack ? `/p/${encodeURIComponent(pipeline.pack)}` : '';
  const path = `/${product}/m/${encodeURIComponent(group.id)}${pack}/pipelines/${encodeURIComponent(pipeline.id)}`;
  try {
    return new URL(path, window.CRIBL_API_URL).toString();
  } catch {
    return path;
  }
}
