import path from "node:path";
import alchemy from "alchemy";
import { D1Database, Worker } from "alchemy/cloudflare";
import { Exec } from "alchemy/os";
import { config } from "dotenv";

config({ path: path.join(import.meta.dirname, "../.env") });
config({ path: path.join(import.meta.dirname, ".env") });

const app = await alchemy("server");

await Exec("db-generate", {
	cwd: import.meta.dirname,
	command: "bun run db:generate",
});

const db = await D1Database("database", {
	migrationsDir: path.join(import.meta.dirname, "src", "db", "migrations"),
});

export const server = await Worker("worker", {
	entrypoint: path.join(import.meta.dirname, "src", "index.ts"),
	compatibility: "node",
	bindings: {
		DB: db,
		CORS_ORIGIN: process.env.CORS_ORIGIN || "",
		BETTER_AUTH_SECRET: alchemy.secret(process.env.BETTER_AUTH_SECRET),
		BETTER_AUTH_URL: process.env.BETTER_AUTH_URL || "",
		GOOGLE_GENERATIVE_AI_API_KEY: alchemy.secret(
			process.env.GOOGLE_GENERATIVE_AI_API_KEY,
		),
		POLAR_ACCESS_TOKEN: alchemy.secret(process.env.POLAR_ACCESS_TOKEN),
		POLAR_SUCCESS_URL: process.env.POLAR_SUCCESS_URL || "",
	},
	dev: {
		port: 3000,
	},
});

console.log({ url: server.url });

await app.finalize();
