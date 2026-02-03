import { injectable, inject } from 'inversify'
import { UserRepository } from '../repositories/userRepository'
import bcrypt from 'bcrypt'
import { redisClient } from '../redis/redis.client';

@injectable()
export class AuthService {
    constructor(
        @inject(UserRepository) public readonly userRepository: UserRepository
    ){}

    async login(email: string, password: string, sessionId: string): Promise<boolean>{
        const user = await this.userRepository.getUserByEmail(email);
        if(!user) {
            throw new Error('User doesn`t exist')
        }
        const salt = await bcrypt.genSalt();
        const hashedPassword = await bcrypt.hash(password, salt);
        if(user.password !== hashedPassword) {
            throw new Error('Incorrect password')
        }
        const redis = redisClient;
        redis.set(sessionId, user.id);

        return true;
    }
}