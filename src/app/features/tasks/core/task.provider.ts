import { TASK_GATEWAY } from './domain/task-gateway.token';
import { ImplTaskGateway } from './infrastructure/task-gateway-impl.service';

export const taskGatewayProvider = {
  provide: TASK_GATEWAY,
  useExisting: ImplTaskGateway,
};
