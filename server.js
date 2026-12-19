import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import path from "node:path";
import express from "express";
import { bootstrap } from "@mercuryworkshop/proxy-bootstrap";
import { baremuxPath } from "@mercuryworkshop/bare-mux/node";
import { epoxyPath } from "@mercuryworkshop/epoxy-transport";
import { uvPath } from "@titaniumnetwork-dev/ultraviolet";
import { server as wisp } from "@mercuryworkshop/wisp-js/server";

const root = path.dirname(fileURLToPath(import.meta.url));
const publicPath = path.join(root, "public");
const port = Number.parseInt(process.env.PORT ?? "4173", 10);
const { routeRequest, routeUpgrade } = await bootstrap();
wisp.options.port_whitelist = [80, 443];
wisp.options.allow_private_ips = false;
wisp.options.allow_loopback_ips = false;

const app = express();

app.use((req, res, next) => {
  if (routeRequest(req, res)) return;
  next();
});
app.use(express.static(publicPath));
app.get("/settings", (req, res) => {
  res.sendFile(path.join(publicPath, "index.html"));
});
app.use("/uv/", express.static(uvPath));
app.use("/epoxy/", express.static(epoxyPath));
app.use("/baremux/", express.static(baremuxPath));
app.use("/sortablejs", express.static(path.join(root, "node_modules", "sortablejs")));

const server = createServer(app);

server.on("upgrade", (req, socket, head) => {
  if (req.url?.startsWith("/uv-wisp/")) {
    wisp.routeRequest(req, socket, head);
    return;
  }
  if (!routeUpgrade(req, socket, head)) socket.destroy();
});

server.listen(port, "0.0.0.0", () => {
  console.log(`SchoolBypass is running at http://localhost:${port}`);
});
