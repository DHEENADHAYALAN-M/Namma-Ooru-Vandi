import { useState, useEffect, useRef } from "react";
import mqtt from "mqtt";
import { mqttSchemas, type LocationUpdate, type CrowdUpdate } from "@shared/schema";

// Public broker for demo purposes
const MQTT_BROKER = "ws://broker.emqx.io:8083/mqtt";
const BUS_TOPIC_PREFIX = "namma_ooru/bus";

export function useBusMqtt(busId: string) {
  const [location, setLocation] = useState<LocationUpdate | null>(null);
  const [crowd, setCrowd] = useState<CrowdUpdate | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const clientRef = useRef<mqtt.MqttClient | null>(null);

  useEffect(() => {
    console.log(`Connecting to MQTT broker at ${MQTT_BROKER}...`);
    
    const client = mqtt.connect(MQTT_BROKER, {
      clean: true,
      clientId: `client_${Math.random().toString(16).slice(2, 8)}`,
    });

    clientRef.current = client;

    client.on("connect", () => {
      console.log("MQTT Connected");
      setIsConnected(true);
      client.subscribe(`${BUS_TOPIC_PREFIX}/${busId}/location`);
      client.subscribe(`${BUS_TOPIC_PREFIX}/${busId}/crowd`);
    });

    client.on("message", (topic, message) => {
      try {
        const payload = JSON.parse(message.toString());
        
        if (topic.endsWith("/location")) {
          const parsed = mqttSchemas.location.safeParse(payload);
          if (parsed.success) setLocation(parsed.data);
        } else if (topic.endsWith("/crowd")) {
          const parsed = mqttSchemas.crowd.safeParse(payload);
          if (parsed.success) setCrowd(parsed.data);
        }
      } catch (err) {
        console.error("MQTT Message Parse Error:", err);
      }
    });

    client.on("error", (err) => {
      console.error("MQTT Error:", err);
      setIsConnected(false);
    });

    return () => {
      client.end();
    };
  }, [busId]);

  const publishLocation = (data: LocationUpdate) => {
    if (clientRef.current?.connected) {
      clientRef.current.publish(
        `${BUS_TOPIC_PREFIX}/${busId}/location`,
        JSON.stringify(data)
      );
    }
  };

  const publishCrowd = (data: CrowdUpdate) => {
    if (clientRef.current?.connected) {
      clientRef.current.publish(
        `${BUS_TOPIC_PREFIX}/${busId}/crowd`,
        JSON.stringify(data)
      );
    }
  };

  return { location, crowd, isConnected, publishLocation, publishCrowd };
}
