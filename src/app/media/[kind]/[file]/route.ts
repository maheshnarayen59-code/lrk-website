import { IMAGE_TYPES, isUploadPath } from "@/lib/images";
import { getMedia } from "@/lib/media";

type Context = { params: Promise<{ kind: string; file: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { kind, file } = await params;
  const notFound = new Response("Picture not found", { status: 404 });
  if (!isUploadPath(`/media/${kind}/${file}`)) return notFound;

  const body = await getMedia(`${kind}/${file}`);
  if (!body) return notFound;

  const extension = file.slice(file.lastIndexOf(".") + 1);
  const mime = Object.keys(IMAGE_TYPES).find((type) => IMAGE_TYPES[type] === extension)!;
  return new Response(body, {
    headers: {
      "Content-Type": mime,
      // Every upload gets a new name, so a picture never changes once published.
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
