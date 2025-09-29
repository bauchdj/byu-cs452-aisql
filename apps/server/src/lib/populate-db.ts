import { db } from "../db";
import { user } from "../db/schema/auth";
import {
	driver,
	matchRequest,
	rider,
	route,
	trip,
	vehicle,
} from "../db/schema/carpool";

// Helper function to create timestamps
const now = new Date();
const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
const twoDaysAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);
const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
const dayAfterTomorrow = new Date(now.getTime() + 48 * 60 * 60 * 1000);

// Dummy users
const usersData = [
	{
		id: "user_1",
		name: "Alice Johnson",
		email: "alice@example.com",
		emailVerified: true,
		image: "https://example.com/avatars/alice.jpg",
		createdAt: twoDaysAgo,
		updatedAt: now,
	},
	{
		id: "user_2",
		name: "Bob Smith",
		email: "bob@example.com",
		emailVerified: true,
		image: "https://example.com/avatars/bob.jpg",
		createdAt: twoDaysAgo,
		updatedAt: now,
	},
	{
		id: "user_3",
		name: "Carol Davis",
		email: "carol@example.com",
		emailVerified: true,
		image: "https://example.com/avatars/carol.jpg",
		createdAt: oneDayAgo,
		updatedAt: now,
	},
	{
		id: "user_4",
		name: "David Wilson",
		email: "david@example.com",
		emailVerified: true,
		image: "https://example.com/avatars/david.jpg",
		createdAt: oneDayAgo,
		updatedAt: now,
	},
	{
		id: "user_5",
		name: "Emma Brown",
		email: "emma@example.com",
		emailVerified: false,
		image: "https://example.com/avatars/emma.jpg",
		createdAt: now,
		updatedAt: now,
	},
];

// Vehicles
const vehiclesData = [
	{
		id: "vehicle_1",
		userId: "user_1",
		make: "Toyota",
		model: "Camry",
		year: "2020",
		licensePlate: "ABC123",
		availableSeats: 4,
		createdAt: twoDaysAgo,
		updatedAt: now,
	},
	{
		id: "vehicle_2",
		userId: "user_2",
		make: "Honda",
		model: "Civic",
		year: "2019",
		licensePlate: "XYZ789",
		availableSeats: 3,
		createdAt: oneDayAgo,
		updatedAt: now,
	},
	{
		id: "vehicle_3",
		userId: "user_4",
		make: "Ford",
		model: "Escape",
		year: "2021",
		licensePlate: "DEF456",
		availableSeats: 5,
		createdAt: now,
		updatedAt: now,
	},
];

// Drivers
const driversData = [
	{
		id: "driver_1",
		userId: "user_1",
		licenseNumber: "D12345678",
		vehicleId: "vehicle_1",
		createdAt: twoDaysAgo,
		updatedAt: now,
	},
	{
		id: "driver_2",
		userId: "user_2",
		licenseNumber: "D87654321",
		vehicleId: "vehicle_2",
		createdAt: oneDayAgo,
		updatedAt: now,
	},
	{
		id: "driver_3",
		userId: "user_4",
		licenseNumber: "D11223344",
		vehicleId: "vehicle_3",
		createdAt: now,
		updatedAt: now,
	},
];

// Riders
const ridersData = [
	{
		id: "rider_1",
		userId: "user_3",
		createdAt: oneDayAgo,
		updatedAt: now,
	},
	{
		id: "rider_2",
		userId: "user_5",
		createdAt: now,
		updatedAt: now,
	},
	{
		id: "rider_3",
		userId: "user_1",
		createdAt: now,
		updatedAt: now,
	},
];

// Routes
const routesData = [
	{
		id: "route_1",
		driverId: "driver_1",
		polyline: "_p~iF~ps|U_ulLnnqC_mqNvxq`@",
		pricePerSeat: 15.5,
		origin: "Downtown Seattle",
		destination: "Bellevue",
		departureTime: tomorrow,
		availableSeats: 3,
		createdAt: oneDayAgo,
		updatedAt: now,
	},
	{
		id: "route_2",
		driverId: "driver_2",
		polyline: "_p~iF~ps|U_ulLnnqC_mqNvxq`@_ulLnnqC_mqNvxq`@",
		pricePerSeat: 12.0,
		origin: "Capitol Hill",
		destination: "University District",
		departureTime: dayAfterTomorrow,
		availableSeats: 2,
		createdAt: now,
		updatedAt: now,
	},
	{
		id: "route_3",
		driverId: "driver_3",
		polyline: "_p~iF~ps|U_ulLnnqC_mqNvxq`@_ulLnnqC_mqNvxq`@_mqNvxq`@",
		pricePerSeat: 18.75,
		origin: "Redmond",
		destination: "Seattle Airport",
		departureTime: tomorrow,
		availableSeats: 4,
		createdAt: now,
		updatedAt: now,
	},
];

// Trips
const tripsData = [
	{
		id: "trip_1",
		riderId: "rider_1",
		routeId: "route_1",
		polyline: "_p~iF~ps|U_ulLnnqC_mqNvxq`@",
		origin: "Downtown Seattle",
		destination: "Bellevue",
		departureTime: tomorrow,
		createdAt: oneDayAgo,
		updatedAt: now,
	},
	{
		id: "trip_2",
		riderId: "rider_2",
		routeId: "route_2",
		polyline: "_p~iF~ps|U_ulLnnqC_mqNvxq`@_ulLnnqC_mqNvxq`@",
		origin: "Capitol Hill",
		destination: "University District",
		departureTime: dayAfterTomorrow,
		createdAt: now,
		updatedAt: now,
	},
];

// Match requests
const matchRequestsData = [
	{
		id: "match_1",
		initiatorUserId: "user_3",
		receiverUserId: "user_1",
		routeId: "route_1",
		tripId: "trip_1",
		status: "pending",
		createdAt: oneDayAgo,
		updatedAt: now,
	},
	{
		id: "match_2",
		initiatorUserId: "user_5",
		receiverUserId: "user_2",
		routeId: "route_2",
		tripId: "trip_2",
		status: "accepted",
		createdAt: now,
		updatedAt: now,
	},
];

export async function populateDatabase() {
	try {
		console.log("Starting database population...");

		// Insert users
		console.log("Inserting users...");
		for (const userData of usersData) {
			await db.insert(user).values(userData);
		}

		// Insert vehicles
		console.log("Inserting vehicles...");
		for (const vehicleData of vehiclesData) {
			await db.insert(vehicle).values(vehicleData);
		}

		// Insert drivers
		console.log("Inserting drivers...");
		for (const driverData of driversData) {
			await db.insert(driver).values(driverData);
		}

		// Insert riders
		console.log("Inserting riders...");
		for (const riderData of ridersData) {
			await db.insert(rider).values(riderData);
		}

		// Insert routes
		console.log("Inserting routes...");
		for (const routeData of routesData) {
			await db.insert(route).values(routeData);
		}

		// Insert trips
		console.log("Inserting trips...");
		for (const tripData of tripsData) {
			await db.insert(trip).values(tripData);
		}

		// Insert match requests
		console.log("Inserting match requests...");
		for (const matchData of matchRequestsData) {
			await db.insert(matchRequest).values(matchData);
		}

		console.log("Database populated successfully!");
	} catch (error) {
		console.error("Error populating database:", error);
		throw error;
	}
}

export async function getDatabaseEntries() {
	try {
		console.log("Getting database entries...");
		const users = await db.select().from(user);
		const vehicles = await db.select().from(vehicle);
		const drivers = await db.select().from(driver);
		const riders = await db.select().from(rider);
		const routes = await db.select().from(route);
		const trips = await db.select().from(trip);
		const matchRequests = await db.select().from(matchRequest);
		console.log("Database entries retrieved successfully!");
		return {
			users,
			vehicles,
			drivers,
			riders,
			routes,
			trips,
			matchRequests,
		};
	} catch (error) {
		console.error("Error getting database entries:", error);
		throw error;
	}
}

// Function to clear all data (useful for testing)
export async function clearDatabase() {
	try {
		console.log("Clearing database...");

		await db.delete(matchRequest);
		await db.delete(trip);
		await db.delete(route);
		await db.delete(rider);
		await db.delete(driver);
		await db.delete(vehicle);
		await db.delete(user);

		console.log("Database cleared successfully!");
	} catch (error) {
		console.error("Error clearing database:", error);
		throw error;
	}
}
