import { PrismaClient } from '@prisma/client';

declare global {
  // allow global `var` declarations
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

const prisma =
  globalThis.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'info', 'warn', 'error'] : ['error'],
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
    errorFormat: 'pretty',
  });

if (process.env.NODE_ENV !== 'production') globalThis.prisma = prisma;

export default prisma;

// Utility functions for database operations
export const dbUtils = {
  // Generic disconnect function
  async disconnect() {
    await prisma.$disconnect();
  },

  // Health check with detailed connection info
  async healthCheck() {
    try {
      await prisma.$connect();
      console.log('✅ MySQL Database connected successfully via XAMPP');

      // Test with a simple query
      const result = await prisma.$queryRaw`SELECT 1 as connected`;
      console.log('✅ Database query test successful:', result);

      return { connected: true, result };
    } catch (error) {
      console.error('❌ Database connection failed:', error);
      console.error('Make sure XAMPP MySQL server is running and database "calex_optic" exists');
      return { connected: false, error: error.message };
    }
  },

  // Create database if it doesn't exist
  async createDatabaseIfNotExists() {
    try {
      // Connect to MySQL without specifying database
      const connectionUrl = process.env.DATABASE_URL?.replace('/calex_optic', '');
      const tempClient = new PrismaClient({
        datasources: {
          db: {
            url: connectionUrl,
          },
        },
      });

      await tempClient.$executeRawUnsafe('CREATE DATABASE IF NOT EXISTS `calex_optic`');
      await tempClient.$disconnect();
      console.log('✅ Database "calex_optic" created or already exists');
      return true;
    } catch (error) {
      console.error('❌ Failed to create database:', error);
      return false;
    }
  },

  // Initialize database with comprehensive seed data
  async initializeDatabase() {
    try {
      console.log('🚀 Initializing MySQL database with seed data...');

      // Check if users exist
      const userCount = await prisma.user.count();

      if (userCount === 0) {
        console.log('📥 Creating default users...');
        // Create default users
        const users = await prisma.user.createMany({
          data: [
            {
              email: 'admin@calexoptic.com',
              firstName: 'Dr',
              lastName: 'CALEX',
              role: 'admin',
              isActive: true,
            },
            {
              email: 'commercial@calexoptic.com',
              firstName: 'Pierre',
              lastName: 'Laurent',
              role: 'commercial',
              isActive: true,
            },
            {
              email: 'doctor@calexoptic.com',
              firstName: 'Dr. Marie',
              lastName: 'Bernard',
              role: 'doctor',
              isActive: true,
            },
            {
              email: 'receptionist@calexoptic.com',
              firstName: 'Sophie',
              lastName: 'Moreau',
              role: 'receptionist',
              isActive: true,
            },
            {
              email: 'technician@calexoptic.com',
              firstName: 'Jean',
              lastName: 'Dupont',
              role: 'technician',
              isActive: true,
            },
            {
              email: 'cashier@calexoptic.com',
              firstName: 'Marie',
              lastName: 'Tagne',
              role: 'cashier',
              isActive: true,
            },
            {
              email: 'insurance@calexoptic.com',
              firstName: 'Paul',
              lastName: 'Fokou',
              role: 'insurance_manager',
              isActive: true,
            }
          ]
        });
        console.log(`✅ Created ${users.count} users`);

        console.log('📥 Creating default suppliers...');
        // Create default suppliers
        const suppliers = await prisma.supplier.createMany({
          data: [
            {
              name: 'Essilor Cameroun',
              contact: 'Service Commercial',
              email: 'cameroun@essilor.com',
              phone: '+237 6 80 12 34 56',
              address: 'Douala, Akwa Nord, Rue Joffre',
              specialties: ['Verres progressifs', 'Anti-reflet', 'Transitions', 'Crizal'],
              isActive: true,
            },
            {
              name: 'Zeiss Vision Care Afrique',
              contact: 'Marie Mballa',
              email: 'contact@zeiss-afrique.com',
              phone: '+237 6 77 88 99 00',
              address: 'Yaoundé, Bastos, Avenue Charles de Gaulle',
              specialties: ['Verres haute précision', 'SmartLife', 'DuraVision'],
              isActive: true,
            },
            {
              name: 'Hoya Lens Cameroun',
              contact: 'Jean Fomba',
              email: 'cameroun@hoya.com',
              phone: '+237 6 55 44 33 22',
              address: 'Douala, Bonanjo, Boulevard de la Liberté',
              specialties: ['Verres unifocaux', 'MyoSmart', 'Phoenix'],
              isActive: true,
            }
          ]
        });
        console.log(`✅ Created ${suppliers.count} suppliers`);

        console.log('📥 Creating sample patients...');
        // Create sample patients
        const patients = await prisma.patient.createMany({
          data: [
            {
              firstName: 'Marie',
              lastName: 'Dupont',
              email: 'marie.dupont@email.com',
              phone: '+237 6 91 23 45 67',
              city: 'YAOUNDÉ',
              neighborhood: 'Bastos',
              age: 35,
              isInsured: true,
              dateOfBirth: new Date('1989-03-15'),
              address: '123 Rue de la Paix, Bastos'
            },
            {
              firstName: 'Jean',
              lastName: 'Martin',
              email: 'jean.martin@email.com',
              phone: '+237 6 77 88 99 12',
              city: 'DOUALA',
              neighborhood: 'Akwa',
              age: 42,
              isInsured: false,
              dateOfBirth: new Date('1982-07-22'),
              address: '456 Avenue de la Liberté, Akwa'
            },
            {
              firstName: 'Sophie',
              lastName: 'Moreau',
              email: 'sophie.moreau@email.com',
              phone: '+237 6 55 44 33 22',
              city: 'BAFOUSSAM',
              neighborhood: 'Centre-ville',
              age: 28,
              isInsured: true,
              dateOfBirth: new Date('1996-11-08'),
              address: '789 Rue Principale, Centre-ville'
            }
          ]
        });
        console.log(`✅ Created ${patients.count} patients`);

        console.log('✅ Database initialized successfully with comprehensive seed data');
      } else {
        console.log('ℹ️  Database already contains data, skipping initialization');
      }
    } catch (error) {
      console.error('❌ Failed to initialize database:', error);
      throw error;
    }
  },

  // Reset database (for testing purposes)
  async resetDatabase() {
    try {
      console.log('🔄 Resetting database...');

      // Delete in reverse order of dependencies
      await prisma.lensOrder.deleteMany();
      await prisma.prescription.deleteMany();
      await prisma.exam.deleteMany();
      await prisma.insuranceClaim.deleteMany();
      await prisma.consultation.deleteMany();
      await prisma.payment.deleteMany();
      await prisma.insuranceInfo.deleteMany();
      await prisma.patient.deleteMany();
      await prisma.prospect.deleteMany();
      await prisma.supplier.deleteMany();
      await prisma.user.deleteMany();

      console.log('✅ Database reset completed');

      // Re-initialize with seed data
      await this.initializeDatabase();
    } catch (error) {
      console.error('❌ Failed to reset database:', error);
      throw error;
    }
  }
};
