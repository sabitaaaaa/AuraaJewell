import axios from 'axios';
import { CircuitBreaker } from '@aura-gems/shared';

const breaker = new CircuitBreaker();
const baseURL = process.env.PRODUCT_SERVICE_URL || 'http://localhost:3002';

export async function getProduct(productId: string, token?: string) {
  return breaker.execute(async () => {
    const { data } = await axios.get(`${baseURL}/products/${productId}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    return data.data;
  });
}

export async function reserveStock(productId: string, quantity: number, token: string) {
  return breaker.execute(async () => {
    await axios.post(
      `${baseURL}/internal/reserve`,
      { productId, quantity },
      { headers: { Authorization: `Bearer ${token}`, 'X-Internal': 'true' } }
    );
  });
}
