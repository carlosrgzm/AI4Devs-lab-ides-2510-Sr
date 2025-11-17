/**
 * Script para crear un usuario de prueba
 * Ejecutar con: npx ts-node scripts/create-test-user.ts
 */

import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/utils/password';

const prisma = new PrismaClient();

async function createTestUser() {
  try {
    const email = 'test@example.com';
    const password = 'test123';
    const name = 'Usuario de Prueba';
    const role = 'reclutador';

    // Check if user already exists
    const existing = await prisma.user.findUnique({
      where: { email }
    });

    if (existing) {
      console.log('⚠️  Usuario ya existe:', email);
      console.log('   Puedes hacer login con este usuario.');
      return;
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true
      }
    });

    console.log('✅ Usuario creado exitosamente:');
    console.log('   Email:', user.email);
    console.log('   Nombre:', user.name);
    console.log('   Rol:', user.role);
    console.log('   Password:', password);
    console.log('');
    console.log('🔑 Para obtener un token, ejecuta:');
    console.log(`   curl -X POST http://localhost:3010/api/auth/login \\`);
    console.log(`     -H "Content-Type: application/json" \\`);
    console.log(`     -d '{"email":"${email}","password":"${password}"}'`);
  } catch (error) {
    console.error('❌ Error creando usuario:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestUser();



