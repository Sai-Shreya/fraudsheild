import { NextRequest, NextResponse } from "next/server";
import { execFile } from "child_process";
import { writeFile, unlink, mkdir } from "fs/promises";
import path from "path";
import os from "os";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const tempDir = path.join(os.tmpdir(), "fraudshield");
    await mkdir(tempDir, { recursive: true });
    
    const fileExt = path.extname(file.name) || ".tmp";
    const tempFilePath = path.join(tempDir, `${Date.now()}_${Math.random().toString(36).substring(7)}${fileExt}`);

    await writeFile(tempFilePath, buffer);

    const inferenceScriptPath = path.join(process.cwd(), "inference.py");

    const result = await new Promise<string>((resolve, reject) => {
      execFile("python", [inferenceScriptPath, tempFilePath], (error, stdout, stderr) => {
        if (error) {
          reject(new Error(stderr || error.message));
        } else {
          resolve(stdout.trim());
        }
      });
    });

    await unlink(tempFilePath).catch((err) => console.error("Temp file cleanup failed:", err));

    const inferenceResult = JSON.parse(result);

    if (inferenceResult.error) {
      return NextResponse.json({ error: inferenceResult.error }, { status: 500 });
    }

    return NextResponse.json(inferenceResult);

  } catch (error) {
    console.error("Inference route error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
