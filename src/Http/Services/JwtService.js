import jwt from 'jsonwebtoken';

export class JwtService {
  constructor({ secret, expiresIn }) {
    if (!secret) throw new Error('JwtService: secret requerido');
    this.secret = secret;
    this.expiresIn = expiresIn;
  }

  sign(payload) {
    return jwt.sign(payload, this.secret, { 
        expiresIn: this.expiresIn 
    });
  }

  verify(token) {
    return jwt.verify(token, this.secret);
  }
}
