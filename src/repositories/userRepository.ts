import { prisma } from '../database/prisma'
import { injectable } from 'inversify'
import { User } from '../types/user.types';

@injectable()
export class UserRepository {
    async getUserByEmail(email: string): Promise<User> {
        const userData = await prisma.user.findFirstOrThrow({
            where: {
                email
            }
        })
        return userData;
    }
}