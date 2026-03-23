// src/shared/container.ts
import 'reflect-metadata';
import { container } from 'tsyringe';
import { DynamoDBOrderRepository } from '@/infrastructure/repositories/dynamodb-order.repository';

// We export a function that returns the container (lazy init)
let initialized = false;

function initializeContainer() {
  if (initialized) return;

  container.registerSingleton('IOrderRepository', DynamoDBOrderRepository);
  // Add more registrations here when you have them

  initialized = true;
}

export function getContainer() {
  initializeContainer();
  return container;
}