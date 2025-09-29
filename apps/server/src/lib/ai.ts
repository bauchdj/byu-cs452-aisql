import { env } from "cloudflare:workers";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { convertToModelMessages, streamText } from "ai";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { dataPrompt, schemaPrompt, sqlDelimiter } from "../constants/sql";

// Interfaces for uiMessages
interface TextPart {
	type: "text";
	text: string;
}

interface StepStartPart {
	type: "step-start";
}

interface TextPartWithState extends TextPart {
	state: "done";
}

type MessagePart = TextPart | StepStartPart | TextPartWithState;

interface BaseMessage {
	id: string;
	role: "user" | "assistant";
	parts: MessagePart[];
}

interface UserMessage extends BaseMessage {
	role: "user";
	parts: MessagePart[];
}

interface AssistantMessage extends BaseMessage {
	role: "assistant";
	parts: MessagePart[];
}

type UIMessage = UserMessage | AssistantMessage;

type UIMessages = UIMessage[];

function splitSql(sql: string) {
	return sql.split(sqlDelimiter);
}

async function getDatabaseEntriesFromAiSql(aiSqlString: string) {
	const sqlStatements = splitSql(aiSqlString);
	const results = [];

	for (const sqlStatement of sqlStatements) {
		const trimmedStatement = sqlStatement.trim();
		if (!trimmedStatement) continue;

		// Clean SQL statement by removing markdown code blocks
		const cleanStatement = trimmedStatement
			.replace(/```sql\n?/g, "")
			.replace(/```\n?/g, "")
			.trim();

		if (!cleanStatement) continue;

		try {
			// For Drizzle D1, we need to use the underlying D1 database
			const result = await db.run(sql.raw(cleanStatement));
			results.push(result.results || result);
		} catch (error) {
			console.error("SQL execution error:", error);
			results.push({ error: (error as Error).message, sql: cleanStatement });
		}
	}
	return results;
}

export async function aiSql(uiMessages: UIMessages) {
	// store question
	const lastUserMessage = uiMessages.filter((msg) => msg.role === "user").pop();
	if (!lastUserMessage) {
		throw new Error("No user message found");
	}
	const userQuestion =
		lastUserMessage.parts.find((part) => part.type === "text")?.text || "";

	// add schemaPrompt to first message
	const messagesWithSchema = [
		{
			role: "user" as const,
			parts: [{ type: "text" as const, text: schemaPrompt + userQuestion }],
		},
	];

	// get sql response and query database with all those queries
	const google = createGoogleGenerativeAI({
		apiKey: env.GOOGLE_GENERATIVE_AI_API_KEY,
	});

	const sqlResult = await streamText({
		model: google("gemini-2.5-flash"),
		messages: convertToModelMessages(messagesWithSchema),
	});

	const sqlResponse = await sqlResult.text;
	const databaseResults = await getDatabaseEntriesFromAiSql(sqlResponse);

	// send the database data to AI with the initial question
	const finalMessages = [
		...uiMessages,
		{
			role: "assistant" as const,
			parts: [{ type: "text" as const, text: sqlResponse }],
		},
		{
			role: "user" as const,
			parts: [
				{
					type: "text" as const,
					text: dataPrompt + JSON.stringify(databaseResults),
				},
				{
					type: "text" as const,
					text: `Answer the original question: ${userQuestion}`,
				},
			],
		},
	];

	// return the final response to question
	const finalResult = streamText({
		model: google("gemini-2.5-flash"),
		messages: convertToModelMessages(finalMessages),
	});

	return finalResult.toUIMessageStreamResponse();
}

export async function ai(messages: UIMessages) {
	const google = createGoogleGenerativeAI({
		apiKey: env.GOOGLE_GENERATIVE_AI_API_KEY,
	});

	const result = streamText({
		model: google("gemini-2.5-flash"),
		messages: convertToModelMessages(messages),
	});

	return result.toUIMessageStreamResponse();
}
