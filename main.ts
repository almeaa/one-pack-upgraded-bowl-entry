import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { entry } from "./line.ts";

const outputDirectory = join(process.cwd(), "output");
await mkdir(outputDirectory, { recursive: true });
await writeFile(join(outputDirectory, "entry.txt"), entry, "utf8");
