// Pages' static redirect rules cannot distinguish the two custom hostnames.
export function onRequest({ request, next }) {
  const url = new URL(request.url);
  if (url.hostname !== "www.atheon.xyz") return next();
  url.host = "atheon.xyz";
  url.protocol = "https:";
  url.port = "";
  return Response.redirect(url, 301);
}
