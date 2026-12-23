import 'dotenv/config';
import { Kafka } from 'kafkajs';
import process from 'process';

const kafka = new Kafka({
  clientId: 'pricerush-normalizer',
  brokers: [process.env.KAFKA_BROKERS ?? 'localhost:9092'],
});

export const consumer = kafka.consumer({ groupId: 'normalizer-group' });
