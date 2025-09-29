import path from "node:path";
import alchemy from "alchemy";
import { Vite } from "alchemy/cloudflare";
import { config } from "dotenv";

config({ path: path.join(import.meta.dirname, ".env") });

const app = await alchemy("web");

export const web = await Vite("web", {
	cwd: import.meta.dirname,
	assets: path.join(import.meta.dirname, "dist"),
	bindings: {
		VITE_SERVER_URL: process.env.VITE_SERVER_URL || "",
	},
	dev: {
		command: "bun run dev",
	},
});

console.log({ url: web.url });

await app.finalize();
