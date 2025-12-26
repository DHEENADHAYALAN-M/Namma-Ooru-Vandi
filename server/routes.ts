import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";
import mqtt from "mqtt";
import { mqttSchemas } from "@shared/schema";

const MQTT_BROKER_URL = "mqtt://broker.emqx.io";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // MQTT Setup
  console.log("Connecting to MQTT broker...");
  const client = mqtt.connect(MQTT_BROKER_URL);

  client.on("connect", () => {
    console.log("Connected to MQTT broker");
    // Subscribe to all bus topics
    client.subscribe("bus/+/location");
    client.subscribe("bus/+/crowd");
  });

  client.on("message", async (topic, message) => {
    try {
      const parts = topic.split("/");
      const busNumber = parts[1]; // bus/101/location -> 101
      const type = parts[2]; // location or crowd

      const bus = await storage.getBusByNumber(busNumber);
      if (!bus) {
        console.warn(`Received update for unknown bus: ${busNumber}`);
        return;
      }

      const payloadString = message.toString();
      const payload = JSON.parse(payloadString);

      if (type === "location") {
        const data = mqttSchemas.location.parse(payload);
        await storage.updateBus(bus.id, {
          lat: data.lat,
          lng: data.lon,
          speed: data.speed,
          status: "active",
        });
      } else if (type === "crowd") {
        const data = mqttSchemas.crowd.parse(payload);
        await storage.updateBus(bus.id, {
          crowdLevel: data.count,
        });
      }
    } catch (err) {
      console.error("Error processing MQTT message:", err);
    }
  });

  // API Routes
  app.get(api.buses.list.path, async (req, res) => {
    const buses = await storage.getBuses();
    res.json(buses);
  });

  app.get(api.buses.get.path, async (req, res) => {
    const bus = await storage.getBus(Number(req.params.id));
    if (!bus) {
      return res.status(404).json({ message: "Bus not found" });
    }
    res.json(bus);
  });

  app.put(api.buses.update.path, async (req, res) => {
    try {
      const input = api.buses.update.input.parse(req.body);
      const bus = await storage.updateBus(Number(req.params.id), input);
      res.json(bus);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join("."),
        });
      }
      res.status(404).json({ message: "Bus not found" });
    }
  });

  return httpServer;
}
