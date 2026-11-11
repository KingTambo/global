import fs from "fs";

const html = fs.readFileSync("index.html", "utf8");
const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
let body = bodyMatch ? bodyMatch[1] : "";
body = body.replace(
  /<script type="module" src="\/_astro\/private-jet-rental[^"]+"><\/script>\s*$/,
  "",
);
body = body.replace(/href="\/private-jet-rental\/\?from=/g, 'href="/?from=');
body = body.replace(/href="\/private-jet-rental\/"/g, 'href="/"');
fs.writeFileSync("components/body-content.html", body);
console.log("body length:", body.length);
