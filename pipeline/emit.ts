// pipeline/emit.ts
import { writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import type { Artifact } from '../shared/types';

export async function writeArtifact(path: string, artifact: Artifact): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, JSON.stringify(artifact, null, 2) + '\n', 'utf8');
}
