// 李垚飞 · 24001010723 · 2026-12-01 · 原目录、英文归档均校验真实内置资料标题。
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { seedKnowledge } from '../rag.js';

test('all built-in knowledge titles are preserved independently of archive paths', async () => {
  const liyaofeiLabels=JSON.parse(await readFile(new URL('../knowledge-labels.json',import.meta.url),'utf8'));
  const liyaofeiDocuments=[];
  await seedKnowledge({addDocument: async doc=>liyaofeiDocuments.push(doc)});
  assert.equal(liyaofeiDocuments.length,Object.keys(liyaofeiLabels).length);
  assert.deepEqual(liyaofeiDocuments.map(doc=>doc.name).sort(),Object.values(liyaofeiLabels).sort());
  for(const doc of liyaofeiDocuments){
    assert.equal(doc.kind,'builtin');
    assert(doc.pages[0].text.trim());
    assert.equal(doc.bytes,Buffer.byteLength(doc.pages[0].text));
  }
});
