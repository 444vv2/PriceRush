import 'dotenv/config';
import { Kafka } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'pricerush-collector',
  brokers: [process.env.KAFKA_BROKERS ?? 'localhost:9092'],
});

export const consumer = kafka.consumer({ groupId: 'collector-group' });
