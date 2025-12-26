import { buses, type Bus, type InsertBus, STATIC_STOPS } from "@shared/schema";

export interface IStorage {
  getBuses(): Promise<Bus[]>;
  getBus(id: number): Promise<Bus | undefined>;
  getBusByNumber(busNumber: string): Promise<Bus | undefined>;
  updateBus(id: number, updates: Partial<InsertBus>): Promise<Bus>;
  createBus(bus: InsertBus): Promise<Bus>;
  initializeBuses(): Promise<void>;
}

export class MemStorage implements IStorage {
  private buses: Map<number, Bus>;
  private currentId: number;

  constructor() {
    this.buses = new Map();
    this.currentId = 1;
    this.initializeBuses();
  }

  async initializeBuses() {
    // Initialize the demo bus "101"
    const demoBus: Bus = {
      id: this.currentId++,
      busNumber: "101",
      status: "inactive",
      lat: STATIC_STOPS[0].lat, // Start at Central Bus Stand
      lng: STATIC_STOPS[0].lng,
      speed: 0,
      crowdLevel: 0,
      lastUpdated: new Date(),
    };
    this.buses.set(demoBus.id, demoBus);
  }

  async getBuses(): Promise<Bus[]> {
    return Array.from(this.buses.values());
  }

  async getBus(id: number): Promise<Bus | undefined> {
    return this.buses.get(id);
  }

  async getBusByNumber(busNumber: string): Promise<Bus | undefined> {
    return Array.from(this.buses.values()).find(b => b.busNumber === busNumber);
  }

  async createBus(insertBus: InsertBus): Promise<Bus> {
    const id = this.currentId++;
    const bus: Bus = { ...insertBus, id, lastUpdated: new Date() };
    this.buses.set(id, bus);
    return bus;
  }

  async updateBus(id: number, updates: Partial<InsertBus>): Promise<Bus> {
    const bus = this.buses.get(id);
    if (!bus) throw new Error("Bus not found");
    const updatedBus = { ...bus, ...updates, lastUpdated: new Date() };
    this.buses.set(id, updatedBus);
    return updatedBus;
  }
}

export const storage = new MemStorage();
