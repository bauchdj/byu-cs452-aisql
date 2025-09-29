import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { user } from "./auth";

export const driver = sqliteTable("driver", {
	id: text("id").primaryKey(),
	userId: text("user_id")
		.notNull()
		.references(() => user.id),
	licenseNumber: text("license_number").notNull(),
	vehicleId: text("vehicle_id").notNull(),
	createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
	updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const vehicle = sqliteTable("vehicle", {
	id: text("id").primaryKey(),
	userId: text("user_id")
		.notNull()
		.references(() => user.id),
	make: text("make").notNull(),
	model: text("model").notNull(),
	year: text("year").notNull(),
	licensePlate: text("license_plate").notNull(),
	availableSeats: integer("available_seats").notNull(),
	createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
	updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const rider = sqliteTable("rider", {
	id: text("id").primaryKey(),
	userId: text("user_id")
		.notNull()
		.references(() => user.id),
	createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
	updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const route = sqliteTable("route", {
	id: text("id").primaryKey(),
	driverId: text("driver_id")
		.notNull()
		.references(() => driver.id),
	polyline: text("polyline").notNull(),
	pricePerSeat: real("price_per_seat").notNull(),
	origin: text("origin").notNull(),
	destination: text("destination").notNull(),
	departureTime: integer("departure_time", { mode: "timestamp" }).notNull(),
	availableSeats: integer("available_seats").notNull(),
	createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
	updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const trip = sqliteTable("trip", {
	id: text("id").primaryKey(),
	riderId: text("rider_id")
		.notNull()
		.references(() => rider.id),
	routeId: text("route_id"),
	polyline: text("polyline").notNull(),
	origin: text("origin").notNull(),
	destination: text("destination").notNull(),
	departureTime: integer("departure_time", { mode: "timestamp" }).notNull(),
	createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
	updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const matchRequest = sqliteTable("match_request", {
	id: text("id").primaryKey(),
	initiatorUserId: text("initiator_user_id")
		.notNull()
		.references(() => user.id),
	receiverUserId: text("receiver_user_id")
		.notNull()
		.references(() => user.id),
	routeId: text("route_id")
		.notNull()
		.references(() => route.id),
	tripId: text("trip_id")
		.notNull()
		.references(() => trip.id),
	status: text("status").notNull(), // 'pending', 'accepted', 'rejected'
	createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
	updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});
