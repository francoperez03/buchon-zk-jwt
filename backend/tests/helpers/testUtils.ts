import { app } from '../../src/app';
import request from 'supertest';

export const testServer = () => request(app);

export const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
