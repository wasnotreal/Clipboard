import Fastify from 'fastify';
import cors from '@fastify/cors';
import { addClipboardItem, getAllItems, togglePin, deleteItem, clearAll } from './db.js';

const server = Fastify({ logger: true });

// Health check
server.get('/health', async () => {
  return { status: 'ok' };
});

// Get all clipboard items
server.get('/api/clipboard', async (request) => {
  const { search, type, pinned } = request.query as {
    search?: string;
    type?: string;
    pinned?: string;
  };

  let items = getAllItems();

  // Filter by type
  if (type && type !== 'all') {
    items = items.filter(item => item.type === type);
  }

  // Filter by pinned status
  if (pinned !== undefined) {
    const isPinned = pinned === 'true';
    items = items.filter(item => item.pinned === isPinned);
  }

  // Filter by search
  if (search) {
    const searchLower = search.toLowerCase();
    items = items.filter(item => 
      item.content.toLowerCase().includes(searchLower)
    );
  }

  return { items };
});

// Add new clipboard item
server.post('/api/clipboard', async (request) => {
  const { content } = request.body as { content: string };
  
  if (!content || typeof content !== 'string') {
    return server.httpErrors.badRequest('Content is required');
  }

  const item = addClipboardItem(content);
  return { item };
});

// Toggle pin status
server.patch('/api/clipboard/:id/pin', async (request) => {
  const { id } = request.params as { id: string };
  const pinned = togglePin(id);
  return { pinned };
});

// Delete item
server.delete('/api/clipboard/:id', async (request) => {
  const { id } = request.params as { id: string };
  const deleted = deleteItem(id);
  if (!deleted) {
    return server.httpErrors.notFound('Item not found');
  }
  return { success: true };
});

// Clear all items
server.delete('/api/clipboard', async () => {
  clearAll();
  return { success: true };
});

const start = async () => {
  try {
    await server.register(cors, {
      origin: true,
      methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS']
    });

    const port = Number(process.env.PORT) || 3001;
    await server.listen({ port, host: '127.0.0.1' });
    console.log(`🚀 Server running on http://127.0.0.1:${port}`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};

start();
