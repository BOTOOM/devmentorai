import { act, cleanup, renderHook } from '@testing-library/react';
import { IMAGE_CONSTANTS } from '@devmentorai/shared';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useImageAttachments } from '../src/hooks/useImageAttachments';

const PNG_DATA_URL = 'data:image/png;base64,iVBORw0KGgo=';

class MockImage {
  naturalWidth = 1;
  naturalHeight = 1;
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;

  set src(_value: string) {
    queueMicrotask(() => this.onload?.());
  }
}

describe('useImageAttachments', () => {
  beforeEach(() => {
    vi.stubGlobal('Image', MockImage);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('enforces the image limit when the same callback instance is reused', async () => {
    const { result } = renderHook(() => useImageAttachments());

    for (let index = 0; index < IMAGE_CONSTANTS.MAX_IMAGES_PER_MESSAGE - 1; index++) {
      await act(async () => {
        await expect(result.current.addImage(PNG_DATA_URL, 'drop')).resolves.toBe(true);
      });
    }

    const reusedAddImage = result.current.addImage;

    await act(async () => {
      await expect(reusedAddImage(PNG_DATA_URL, 'drop')).resolves.toBe(true);
    });
    await act(async () => {
      await expect(reusedAddImage(PNG_DATA_URL, 'drop')).resolves.toBe(false);
    });

    expect(result.current.images).toHaveLength(IMAGE_CONSTANTS.MAX_IMAGES_PER_MESSAGE);
    expect(result.current.lastError).toBe(
      `Maximum ${IMAGE_CONSTANTS.MAX_IMAGES_PER_MESSAGE} images allowed`
    );
  });
});
