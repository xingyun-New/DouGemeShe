import "dotenv/config";
import { createApp } from "./app.js";
import { MemoryStore } from "./store/MemoryStore.js";

const port = Number(process.env.PORT ?? 8787);
const store = new MemoryStore();
const app = createApp(store);

app.listen(port, () => {
  console.log(`山海一条蛇 API listening on http://127.0.0.1:${port}`);
});
