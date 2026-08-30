import {
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import Redis from 'ioredis';

@WebSocketGateway({
  cors: { origin: '*' },
})
export class BoardsGateway
  implements OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit
{
  @WebSocketServer()
  server!: Server;

  afterInit(server: Server) {
    const pubClient = new Redis(process.env.REDIS_URL!, {
      tls: {}, // Upstash ko TLS chahiye hota hai explicitly
    });
    const subClient = pubClient.duplicate();

    pubClient.on('error', (err) =>
      console.error('Redis Pub Client Error:', err),
    );
    subClient.on('error', (err) =>
      console.error('Redis Sub Client Error:', err),
    );
    pubClient.on('connect', () => console.log('Redis Pub Client connected'));

    server.adapter(createAdapter(pubClient, subClient));
    console.log('Redis adapter attached to Socket.io server');
  }
  handleConnection(client: Socket) {
    console.log('Client connected:', client.id);
  }

  handleDisconnect(client: Socket) {
    console.log('Client disconnected:', client.id);
  }
  @SubscribeMessage('joinBoard')
  handleJoinBoard(client: Socket, boardId: string) {
    void client.join(`board-${boardId}`);
    console.log(`Client ${client.id} joined board-${boardId}`);
  }
}
