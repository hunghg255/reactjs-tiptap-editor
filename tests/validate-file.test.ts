import assert from 'node:assert/strict';
import { test } from 'node:test';

import { validateFiles } from '../src/utils/validateFile';

test('upload accept rules ignore case and surrounding whitespace', () => {
  const image = new File(['png'], 'Photo.PnG', { type: 'image/png' });
  const pdf = new File(['pdf'], 'Notes.pdf', { type: 'application/pdf' });
  for (const accept of ['.PNG', ' Image/PNG ', 'IMAGE/*', '.png']) {
    const rejected: string[] = [];
    const accepted = validateFiles([image, pdf], {
      acceptMimes: [accept],
      maxSize: 1024,
      t: (key) => key,
      toast: () => assert.fail('unexpected toast'),
      onError: ({ file }) => rejected.push(file!.name),
    });
    assert.deepEqual(accepted, [image], accept);
    assert.deepEqual(rejected, ['Notes.pdf']);
  }
});
