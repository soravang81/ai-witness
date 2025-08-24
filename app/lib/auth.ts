import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import type { NextApiRequest } from 'next';

const prisma = new PrismaClient();

export async function authenticateUser(req: NextApiRequest) {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return null;

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId }
    });

    return user;
  } catch {
    return null;
  }
}