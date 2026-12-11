// Salem 3D Walk: desktop app shell (Electron).
// The game itself is the same static web build as dist/3d. This shell serves it from the app's own
// files under a private salem:// address, so ES modules, fetch() of the GIS cells and localStorage
// (saved quality and game clock) work without a web server, and nothing is fetched from the internet.
const { app, BrowserWindow, Menu, protocol, net, shell } = require("electron");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

// Desktop GPU: use the discrete card on laptops, ignore Chromium's GPU blocklist, keep frames
// coming when the window is behind another one (the game clock keeps running anyway).
app.commandLine.appendSwitch("force_high_performance_gpu");
app.commandLine.appendSwitch("ignore-gpu-blocklist");
app.commandLine.appendSwitch("disable-renderer-backgrounding");
app.commandLine.appendSwitch("disable-background-timer-throttling");

protocol.registerSchemesAsPrivileged([{
  scheme: "salem",
  privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, corsEnabled: true },
}]);

const GAME = path.join(__dirname, "game"); // holds 3d/ and data/, copied from dist/ at build time
const START = "salem://app/3d/index.html";

if (!app.requestSingleInstanceLock()) app.quit();

let win = null;
function createWindow() {
  win = new BrowserWindow({
    width: 1600, height: 900, minWidth: 960, minHeight: 540, show: false,
    backgroundColor: "#101824", title: "Salem 3D Walk", autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true, backgroundThrottling: false, spellcheck: false },
  });
  win.once("ready-to-show", () => { win.maximize(); win.show(); });
  // Links to the web (data credits) open in the normal browser; the game window never leaves the game.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://")) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => { if (!url.startsWith("salem://app/")) e.preventDefault(); });
  // F11 toggles full screen as in a browser (the game's own F key works too); Ctrl+R reloads.
  win.webContents.on("before-input-event", (e, input) => {
    if (input.type !== "keyDown") return;
    if (input.key === "F11") { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    else if (input.control && input.key.toLowerCase() === "r") { win.webContents.reload(); e.preventDefault(); }
  });
  win.loadURL(START);
}

app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  protocol.handle("salem", req => {
    const url = new URL(req.url);
    if (url.host !== "app") return new Response("Not found", { status: 404 });
    const file = path.normalize(path.join(GAME, decodeURIComponent(url.pathname)));
    if (!file.startsWith(GAME + path.sep)) return new Response("Forbidden", { status: 403 });
    return net.fetch(pathToFileURL(file).toString());
  });
  createWindow();
});

app.on("window-all-closed", () => app.quit());
