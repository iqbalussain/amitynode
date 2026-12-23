// Serves embedded media (lib/media-data) for files that could not be
// pushed as binaries through the text-only GitHub snapshot route.
// Rewrites in next.config.mjs map the original public URLs here only
// when the real file is absent (afterFiles), so uploading the real
// binaries later automatically takes over; then delete lib/media-data.

const LOADERS: Record<string, () => Promise<{ default: string }>> = {
  "images/nodedesk/dashboard.webp": () => import("../../../lib/media-data/images/nodedesk/dashboard.webp"),
  "images/nodedesk/launcher.webp": () => import("../../../lib/media-data/images/nodedesk/launcher.webp"),
  "images/nodedesk/invoice.webp": () => import("../../../lib/media-data/images/nodedesk/invoice.webp"),
  "images/nodedesk/daybook.webp": () => import("../../../lib/media-data/images/nodedesk/daybook.webp"),
  "images/nodedesk/vat.webp": () => import("../../../lib/media-data/images/nodedesk/vat.webp"),
  "images/nodedesk/stock.webp": () => import("../../../lib/media-data/images/nodedesk/stock.webp"),
  "images/nodedesk/mobile.webp": () => import("../../../lib/media-data/images/nodedesk/mobile.webp"),
  "og-image.png": () => import("../../../lib/media-data/og-image.png"),
  "images/coverage-office-wifi.webp": () => import("../../../lib/media-data/images/coverage-office-wifi.webp"),
  "images/cutouts/android-apps.webp": () => import("../../../lib/media-data/images/cutouts/android-apps.webp"),
  "images/cutouts/automation.webp": () => import("../../../lib/media-data/images/cutouts/automation.webp"),
  "images/cutouts/business-software.webp": () => import("../../../lib/media-data/images/cutouts/business-software.webp"),
  "images/cutouts/hosting.webp": () => import("../../../lib/media-data/images/cutouts/hosting.webp"),
  "images/cutouts/maintenance.webp": () => import("../../../lib/media-data/images/cutouts/maintenance.webp"),
  "images/cutouts/networks-cctv.webp": () => import("../../../lib/media-data/images/cutouts/networks-cctv.webp"),
  "images/cutouts/other.webp": () => import("../../../lib/media-data/images/cutouts/other.webp"),
  "images/cutouts/repairs-support.webp": () => import("../../../lib/media-data/images/cutouts/repairs-support.webp"),
  "images/cutouts/vps-cloud.webp": () => import("../../../lib/media-data/images/cutouts/vps-cloud.webp"),
  "images/cutouts/web-apps.webp": () => import("../../../lib/media-data/images/cutouts/web-apps.webp"),
  "images/cutouts/websites.webp": () => import("../../../lib/media-data/images/cutouts/websites.webp"),
  "images/everything-connected-desk.webp": () => import("../../../lib/media-data/images/everything-connected-desk.webp"),
  "images/products/cctv-camera-cutout.webp": () => import("../../../lib/media-data/images/products/cctv-camera-cutout.webp"),
  "images/products/server-rack.webp": () => import("../../../lib/media-data/images/products/server-rack.webp"),
  "images/products/wifi-router.webp": () => import("../../../lib/media-data/images/products/wifi-router.webp"),
  "images/secured-supported-monitoring.webp": () => import("../../../lib/media-data/images/secured-supported-monitoring.webp"),
  "images/services/android-apps.webp": () => import("../../../lib/media-data/images/services/android-apps.webp"),
  "images/services/automation.webp": () => import("../../../lib/media-data/images/services/automation.webp"),
  "images/services/business-software.webp": () => import("../../../lib/media-data/images/services/business-software.webp"),
  "images/services/repairs-support.webp": () => import("../../../lib/media-data/images/services/repairs-support.webp"),
  "videos/services/android-apps-poster.jpg": () => import("../../../lib/media-data/videos/services/android-apps-poster.jpg"),
  "videos/services/android-apps.mp4": () => import("../../../lib/media-data/videos/services/android-apps.mp4"),
  "videos/services/automation-poster.jpg": () => import("../../../lib/media-data/videos/services/automation-poster.jpg"),
  "videos/services/automation.mp4": () => import("../../../lib/media-data/videos/services/automation.mp4"),
  "videos/services/business-software-poster.jpg": () => import("../../../lib/media-data/videos/services/business-software-poster.jpg"),
  "videos/services/business-software.mp4": () => import("../../../lib/media-data/videos/services/business-software.mp4"),
  "videos/services/hosting-poster.jpg": () => import("../../../lib/media-data/videos/services/hosting-poster.jpg"),
  "videos/services/hosting.mp4": () => import("../../../lib/media-data/videos/services/hosting.mp4"),
  "videos/services/maintenance-poster.jpg": () => import("../../../lib/media-data/videos/services/maintenance-poster.jpg"),
  "videos/services/maintenance.mp4": () => import("../../../lib/media-data/videos/services/maintenance.mp4"),
  "videos/services/networks-cctv-poster.jpg": () => import("../../../lib/media-data/videos/services/networks-cctv-poster.jpg"),
  "videos/services/networks-cctv.mp4": () => import("../../../lib/media-data/videos/services/networks-cctv.mp4"),
  "videos/services/other-poster.jpg": () => import("../../../lib/media-data/videos/services/other-poster.jpg"),
  "videos/services/other.mp4": () => import("../../../lib/media-data/videos/services/other.mp4"),
  "videos/services/repairs-support-poster.jpg": () => import("../../../lib/media-data/videos/services/repairs-support-poster.jpg"),
  "videos/services/repairs-support.mp4": () => import("../../../lib/media-data/videos/services/repairs-support.mp4"),
  "videos/services/vps-cloud-poster.jpg": () => import("../../../lib/media-data/videos/services/vps-cloud-poster.jpg"),
  "videos/services/vps-cloud.mp4": () => import("../../../lib/media-data/videos/services/vps-cloud.mp4"),
  "videos/services/web-apps-poster.jpg": () => import("../../../lib/media-data/videos/services/web-apps-poster.jpg"),
  "videos/services/web-apps.mp4": () => import("../../../lib/media-data/videos/services/web-apps.mp4"),
  "videos/services/websites-poster.jpg": () => import("../../../lib/media-data/videos/services/websites-poster.jpg"),
  "videos/services/websites.mp4": () => import("../../../lib/media-data/videos/services/websites.mp4"),
};

const TYPES: Record<string, string> = {
  webp: "image/webp",
  png: "image/png",
  jpg: "image/jpeg",
  mp4: "video/mp4",
};

export async function GET(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path } = await params;
  const key = path.join("/");
  const loader = LOADERS[key];
  if (!loader) return new Response("Not found", { status: 404 });
  const { default: base64 } = await loader();
  const bytes = Buffer.from(base64, "base64");
  const ext = key.split(".").pop() ?? "";
  const headers: Record<string, string> = {
    "Content-Type": TYPES[ext] ?? "application/octet-stream",
    "Cache-Control": "public, max-age=31536000, immutable",
    "Accept-Ranges": "bytes",
  };
  const range = request.headers.get("range");
  const match = range?.match(/^bytes=(\d*)-(\d*)$/);
  if (match) {
    const start = match[1] ? parseInt(match[1], 10) : 0;
    const end = match[2] ? Math.min(parseInt(match[2], 10), bytes.length - 1) : bytes.length - 1;
    if (start > end || start >= bytes.length) {
      return new Response(null, {
        status: 416,
        headers: { "Content-Range": `bytes */${bytes.length}` },
      });
    }
    const slice = bytes.subarray(start, end + 1);
    return new Response(new Uint8Array(slice), {
      status: 206,
      headers: {
        ...headers,
        "Content-Range": `bytes ${start}-${end}/${bytes.length}`,
        "Content-Length": String(slice.length),
      },
    });
  }
  return new Response(new Uint8Array(bytes), {
    headers: { ...headers, "Content-Length": String(bytes.length) },
  });
}
