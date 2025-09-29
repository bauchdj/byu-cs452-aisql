import { env } from "cloudflare:workers";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { convertToModelMessages, streamText } from "ai";
import { db } from "@/db";
import { schemaPrompt, sqlDelimiter } from "../constants/sql";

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

function getDatabaseEntriesFromAiSql(sql: string) {
	const sqlStatements = splitSql(sql);
	const results = [];
	for (const sqlStatement of sqlStatements) {
		const result = db.run(sqlStatement);
		results.push(result);
	}
	return results;
}

export async function aiSql(uiMessages: UIMessages) {
	// store question
	// add schemaPrompt to first message
	// get sql response and query database with all those queries
	// send the database data to AI with the initial question
	// return the final response to question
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
