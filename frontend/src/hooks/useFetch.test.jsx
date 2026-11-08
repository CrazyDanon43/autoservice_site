import { describe, expect, it } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import useFetch from './useFetch.js';

describe('useFetch', () => {
  it('загружает данные', async () => {
    const { result } = renderHook(() => useFetch(() => Promise.resolve([1, 2, 3])));
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.data).toEqual([1, 2, 3]));
    expect(result.current.loading).toBe(false);
  });

  it('передаёт текст ошибки', async () => {
    const { result } = renderHook(() => useFetch(() => Promise.reject(new Error('сбой'))));
    await waitFor(() => expect(result.current.error).toBe('сбой'));
  });
});
