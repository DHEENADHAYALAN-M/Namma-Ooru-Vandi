import { pgTable, text, serial, integer, real, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Static Data Constants
export const STATIC_STOPS = [
  { id: 1, name: "Central Bus Stand", lat: 10.7905, lng: 78.7047 },
  { id: 2, name: "Chatram Bus Stop", lat: 10.7841, lng: 78.7032 },
  { id: 3, name: "College Stop", lat: 10.8012, lng: 78.7203 },
  { id: 4, name: "Market Stop", lat: 10.7989, lng: 78.7101 },
];

export const BUS_ID = "101"; // Hardcoded for single bus demo

export const buses = pgTable("buses", {
  id: serial("id").primaryKey(),
  busNumber: text("bus_number").notNull(),
  status: text("status").notNull().default("inactive"), // active, inactive
  lat: real("lat"),
  lng: real("lng"),
  speed: real("speed").default(0),
  crowdLevel: integer("crowd_level").default(0), // Count of people
  lastUpdated: timestamp("last_updated").defaultNow(),
});

export const insertBusSchema = createInsertSchema(buses);

export type Bus = typeof buses.$inferSelect;
export type InsertBus = z.infer<typeof insertBusSchema>;

// MQTT Message Types
export const mqttSchemas = {
  location: z.object({
    lat: z.number(),
    lon: z.number(),
    speed: z.number(),
    timestamp: z.number(),
  }),
  crowd: z.object({
    count: z.number(),
  }),
};

export type LocationUpdate = z.infer<typeof mqttSchemas.location>;
export type CrowdUpdate = z.infer<typeof mqttSchemas.crowd>;
