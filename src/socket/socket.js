import { JwtService } from '../Http/Services/JwtService.js';
import { RefreshTokenService } from '../Http/Services/RefreshTokenService.js';
import { TokenService } from '../Http/Services/TokenService.js';

export function setupSocket(io, db) {
  const jwtService = new JwtService({
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

  const refreshTokenService = new RefreshTokenService({
    RefreshToken: db.RefreshToken,
  });

  const tokenService = new TokenService({ jwtService, refreshTokenService });

  io.use((socket, next) => {
    try {
      const authToken = socket.handshake.auth?.token;
      if (!authToken) return next(new Error('No token'));

      const raw = authToken.startsWith('Bearer ') ? authToken.slice(7) : authToken;
      const payload = tokenService.verifyToken(raw);

      socket.user = {
        id: payload.sub,
        roleId: payload.roleId,
        username: payload.username,
        email: payload.email,
      };

      next();
    } catch (e) {
      next(new Error('Unauthorized'));
      
    }
  });

  const onlineUsers = new Map();

  io.on('connection', (socket) => {
    const user = socket.user;
    onlineUsers.set(socket.id, user);

    socket.join(`user:${user.id}`);
    socket.join(`role:${user.roleId}`);

    io.emit('online-users', Array.from(onlineUsers.values()));

    socket.on('disconnect', () => {
      onlineUsers.delete(socket.id);
      io.emit('online-users', Array.from(onlineUsers.values()));
    });
  });
}
