import { NextRequest, NextResponse } from 'next/server';
import { getPrismaClient } from '@/lib/db';
import { connectToDatabase, getMongoLastError } from '@/lib/mongodb';
import { CourseModel } from '@/lib/models/Course';
import { StudentQueryModel } from '@/lib/models/StudentQuery';
import { SiteSettingsModel } from '@/lib/models/SiteSettings';
import { StaffUserModel } from '@/lib/models/StaffUser';
import { CategoryModel } from '@/lib/models/Category';
import { INITIAL_COURSES, INITIAL_QUERIES } from '@/lib/data';
import { DEFAULT_SITE_SETTINGS, DEFAULT_STAFF_USERS, DEFAULT_CATEGORIES } from '@/lib/storage';

function getActiveDBEngine(): 'prisma' | 'mongodb' | 'local' {
  if (process.env.DATABASE_URL && process.env.DATABASE_URL.trim() !== '') {
    return 'prisma';
  }
  if (process.env.MONGODB_URI && process.env.MONGODB_URI.trim() !== '') {
    return 'mongodb';
  }
  return 'local';
}

export async function GET() {
  const engine = getActiveDBEngine();

  // -------------------------------------------------------------
  // 1. PRISMA ENGINE (PostgreSQL, Supabase, MySQL, MariaDB, SQLite)
  // -------------------------------------------------------------
  if (engine === 'prisma') {
    const prisma = getPrismaClient();
    if (!prisma) {
      return NextResponse.json({
        status: 'local_fallback',
        engine: 'local',
        message: 'Prisma client could not be initialized.',
      });
    }

    try {
      let courses = await prisma.course.findMany();
      let queries = await prisma.studentQuery.findMany();
      let siteSettings = await prisma.siteSettings.findFirst({ where: { id: 'default' } });
      let staffUsers = await prisma.staffUser.findMany();
      let categories = await prisma.categoryItem.findMany();

      if (courses.length === 0) {
        await prisma.course.createMany({
          data: INITIAL_COURSES.map((c) => ({
            id: c.id,
            title: c.title,
            category: c.category,
            duration: c.duration,
            eligibility: c.eligibility,
            description: c.description,
            isPopular: c.isFeatured ?? false,
          })),
        });
        courses = await prisma.course.findMany();
      }

      if (queries.length === 0) {
        await prisma.studentQuery.createMany({
          data: INITIAL_QUERIES.map((q) => ({
            id: q.id,
            name: q.name,
            mobile: q.mobile,
            email: q.email,
            courseInterested: q.courseInterested,
            currentQualification: q.currentQualification,
            serviceNeeded: q.serviceNeeded,
            status: q.status,
            message: q.message,
            counselorNotes: q.counselorNotes,
          })),
        });
        queries = await prisma.studentQuery.findMany();
      }

      if (!siteSettings) {
        siteSettings = await prisma.siteSettings.create({
          data: {
            id: 'default',
            instituteName: DEFAULT_SITE_SETTINGS.instituteName,
            tagline: DEFAULT_SITE_SETTINGS.instituteTagline,
            helplinePhone: DEFAULT_SITE_SETTINGS.helplinePhone,
            altHelplinePhone: DEFAULT_SITE_SETTINGS.secondaryPhone || '',
            emailAddress: DEFAULT_SITE_SETTINGS.helplineEmail,
            officeAddress: DEFAULT_SITE_SETTINGS.officeAddress || '',
            whatsappNumber: DEFAULT_SITE_SETTINGS.whatsappNumber || '',
            whatsappSupportAgentName: DEFAULT_SITE_SETTINGS.whatsappSupportAgentName || '',
            whatsappSupportAgentRole: DEFAULT_SITE_SETTINGS.whatsappSupportAgentRole || '',
            whatsappDefaultMessage: DEFAULT_SITE_SETTINGS.whatsappDefaultMessage || '',
            announcementBar: DEFAULT_SITE_SETTINGS.announcementBar || '',
            emergencyNotice: DEFAULT_SITE_SETTINGS.emergencyNotice || '',
            heroImageUrl: DEFAULT_SITE_SETTINGS.heroImageUrl || '',
            themeMode: DEFAULT_SITE_SETTINGS.themeMode || 'light',
            seoTitle: DEFAULT_SITE_SETTINGS.seoTitle || '',
            seoDescription: DEFAULT_SITE_SETTINGS.seoDescription || '',
            seoKeywords: DEFAULT_SITE_SETTINGS.seoKeywords || '',
            seoAuthor: DEFAULT_SITE_SETTINGS.seoAuthor || '',
            ogImageUrl: DEFAULT_SITE_SETTINGS.ogImageUrl || '',
          },
        });
      }

      if (staffUsers.length === 0) {
        await prisma.staffUser.createMany({
          data: DEFAULT_STAFF_USERS.map((s) => ({
            id: s.id,
            name: s.name,
            username: s.username,
            email: s.email,
            role: s.role,
            canManageLeads: s.permissions.canManageLeads,
            canManageCourses: s.permissions.canManageCourses,
            canManageMedia: s.permissions.canManageMedia,
            canManageSiteContent: s.permissions.canManageSiteContent,
            canManageStaff: s.permissions.canManageStaff,
          })),
        });
        staffUsers = await prisma.staffUser.findMany();
      }

      if (categories.length === 0) {
        await prisma.categoryItem.createMany({
          data: DEFAULT_CATEGORIES.map((cat) => ({
            id: cat.id,
            name: cat.name,
            type: cat.type,
            description: cat.description || '',
          })),
        });
        categories = await prisma.categoryItem.findMany();
      }

      return NextResponse.json({
        status: 'success',
        engine: 'prisma',
        data: {
          courses,
          queries,
          siteSettings,
          staffUsers,
          categories,
        },
      });
    } catch (error: any) {
      console.error('Prisma DB error:', error);
      return NextResponse.json(
        { status: 'error', error: error?.message || 'Prisma Database Error' },
        { status: 500 }
      );
    }
  }

  // -------------------------------------------------------------
  // 2. MONGOOSE / MONGODB ENGINE
  // -------------------------------------------------------------
  if (engine === 'mongodb') {
    try {
      const db = await connectToDatabase();

      if (!db) {
        const lastErr = getMongoLastError();
        return NextResponse.json({
          status: 'local_fallback',
          message: lastErr ? `MongoDB: ${lastErr}` : 'MongoDB URI not set or server unavailable',
        });
      }

      let courses = await CourseModel.find({}).lean();
      let queries = await StudentQueryModel.find({}).lean();
      let siteSettings = await SiteSettingsModel.findOne({ settingId: 'default_site_config' }).lean();
      let staffUsers = await StaffUserModel.find({}).lean();
      let categories = await CategoryModel.find({}).lean();

      if (courses.length === 0) {
        await CourseModel.insertMany(INITIAL_COURSES);
        courses = await CourseModel.find({}).lean();
      }
      if (queries.length === 0) {
        await StudentQueryModel.insertMany(INITIAL_QUERIES);
        queries = await StudentQueryModel.find({}).lean();
      }
      if (!siteSettings) {
        await SiteSettingsModel.create({ settingId: 'default_site_config', ...DEFAULT_SITE_SETTINGS });
        siteSettings = await SiteSettingsModel.findOne({ settingId: 'default_site_config' }).lean();
      }
      if (staffUsers.length === 0) {
        await StaffUserModel.insertMany(DEFAULT_STAFF_USERS);
        staffUsers = await StaffUserModel.find({}).lean();
      }
      if (categories.length === 0) {
        await CategoryModel.insertMany(DEFAULT_CATEGORIES);
        categories = await CategoryModel.find({}).lean();
      }

      return NextResponse.json({
        status: 'success',
        engine: 'mongodb',
        data: { courses, queries, siteSettings, staffUsers, categories },
      });
    } catch (error: any) {
      console.error('MongoDB Error:', error);
      return NextResponse.json({ status: 'error', error: error?.message || 'Database error' }, { status: 500 });
    }
  }

  // -------------------------------------------------------------
  // 3. LOCAL FALLBACK
  // -------------------------------------------------------------
  return NextResponse.json({
    status: 'local_fallback',
    engine: 'local',
    message: 'No DATABASE_URL or MONGODB_URI configured. Running in Local Storage fallback mode.',
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, payload } = body;
    const engine = getActiveDBEngine();

    // -------------------------------------------------------------
    // PRISMA (PostgreSQL / Supabase / MySQL / SQLite)
    // -------------------------------------------------------------
    if (engine === 'prisma') {
      const prisma = getPrismaClient();
      if (!prisma) {
        return NextResponse.json({
          status: 'local_fallback',
          engine: 'local',
          message: 'Prisma client unavailable.',
        });
      }

      if (action === 'check_health') {
        try {
          await prisma.$queryRaw`SELECT 1`;
          const coursesCount = await prisma.course.count();
          const queriesCount = await prisma.studentQuery.count();
          const settingsCount = await prisma.siteSettings.count();
          const staffCount = await prisma.staffUser.count();
          const catCount = await prisma.categoryItem.count();

          return NextResponse.json({
            status: 'success',
            connected: true,
            engine: 'prisma',
            dbName: 'Relational Database (PostgreSQL/MySQL/Supabase)',
            counts: {
              courses: coursesCount,
              queries: queriesCount,
              siteSettings: settingsCount > 0,
              staffUsers: staffCount,
              categories: catCount,
            },
            message: 'Database connection verified via Prisma.',
          });
        } catch (e: any) {
          return NextResponse.json({
            status: 'error',
            connected: false,
            message: `Prisma connection failed: ${e.message}`,
          });
        }
      }

      if (action === 'migrate_all' && payload) {
        const { courses, queries, siteSettings, staffUsers, categories } = payload;
        if (Array.isArray(courses)) {
          await prisma.course.deleteMany();
          await prisma.course.createMany({
            data: courses.map((c: any) => ({
              id: c.id,
              title: c.title,
              category: c.category,
              duration: c.duration,
              eligibility: c.eligibility,
              description: c.description,
              isPopular: c.isFeatured ?? false,
            })),
          });
        }
        if (Array.isArray(queries)) {
          await prisma.studentQuery.deleteMany();
          await prisma.studentQuery.createMany({
            data: queries.map((q: any) => ({
              id: q.id,
              name: q.name,
              mobile: q.mobile,
              email: q.email,
              courseInterested: q.courseInterested,
              currentQualification: q.currentQualification,
              serviceNeeded: q.serviceNeeded,
              status: q.status,
              message: q.message,
              counselorNotes: q.counselorNotes,
            })),
          });
        }
        if (siteSettings) {
          await prisma.siteSettings.upsert({
            where: { id: 'default' },
            update: {
              instituteName: siteSettings.instituteName,
              tagline: siteSettings.instituteTagline,
              helplinePhone: siteSettings.helplinePhone,
              altHelplinePhone: siteSettings.secondaryPhone || '',
              emailAddress: siteSettings.helplineEmail,
              officeAddress: siteSettings.officeAddress || '',
              whatsappNumber: siteSettings.whatsappNumber || '',
              announcementBar: siteSettings.announcementBar || '',
              emergencyNotice: siteSettings.emergencyNotice || '',
              heroImageUrl: siteSettings.heroImageUrl || '',
            },
            create: {
              id: 'default',
              instituteName: siteSettings.instituteName,
              tagline: siteSettings.instituteTagline,
              helplinePhone: siteSettings.helplinePhone,
              altHelplinePhone: siteSettings.secondaryPhone || '',
              emailAddress: siteSettings.helplineEmail,
              officeAddress: siteSettings.officeAddress || '',
              whatsappNumber: siteSettings.whatsappNumber || '',
              announcementBar: siteSettings.announcementBar || '',
              emergencyNotice: siteSettings.emergencyNotice || '',
              heroImageUrl: siteSettings.heroImageUrl || '',
            },
          });
        }
        return NextResponse.json({
          status: 'success',
          engine: 'prisma',
          message: 'Data migrated successfully via Prisma!',
        });
      }

      if (action === 'save_courses' && Array.isArray(payload)) {
        await prisma.course.deleteMany();
        await prisma.course.createMany({
          data: payload.map((c: any) => ({
            id: c.id,
            title: c.title,
            category: c.category,
            duration: c.duration,
            eligibility: c.eligibility,
            description: c.description,
            isPopular: c.isFeatured ?? false,
          })),
        });
        return NextResponse.json({ status: 'success', engine: 'prisma', message: 'Courses synced via Prisma' });
      }

      if (action === 'save_queries' && Array.isArray(payload)) {
        await prisma.studentQuery.deleteMany();
        await prisma.studentQuery.createMany({
          data: payload.map((q: any) => ({
            id: q.id,
            name: q.name,
            mobile: q.mobile,
            email: q.email,
            courseInterested: q.courseInterested,
            currentQualification: q.currentQualification,
            serviceNeeded: q.serviceNeeded,
            status: q.status,
            message: q.message,
            counselorNotes: q.counselorNotes,
          })),
        });
        return NextResponse.json({ status: 'success', engine: 'prisma', message: 'Student queries synced via Prisma' });
      }

      if (action === 'reset') {
        await prisma.course.deleteMany();
        await prisma.studentQuery.deleteMany();
        await prisma.siteSettings.deleteMany();
        await prisma.staffUser.deleteMany();
        await prisma.categoryItem.deleteMany();
        return NextResponse.json({ status: 'success', engine: 'prisma', message: 'Prisma tables reset.' });
      }
    }

    // -------------------------------------------------------------
    // MONGOOSE / MONGODB
    // -------------------------------------------------------------
    if (engine === 'mongodb') {
      const db = await connectToDatabase(true);
      if (!db) {
        return NextResponse.json({ status: 'local_fallback', message: getMongoLastError() || 'MongoDB unavailable' });
      }

      if (action === 'check_health') {
        const coursesCount = await CourseModel.countDocuments();
        const queriesCount = await StudentQueryModel.countDocuments();
        return NextResponse.json({
          status: 'success',
          connected: true,
          engine: 'mongodb',
          dbName: db.connection.name || 'default',
          counts: { courses: coursesCount, queries: queriesCount },
          message: 'MongoDB connected.',
        });
      }

      if (action === 'save_courses' && Array.isArray(payload)) {
        await CourseModel.deleteMany({});
        await CourseModel.insertMany(payload);
        return NextResponse.json({ status: 'success', engine: 'mongodb', message: 'Courses synced to MongoDB' });
      }

      if (action === 'save_queries' && Array.isArray(payload)) {
        await StudentQueryModel.deleteMany({});
        await StudentQueryModel.insertMany(payload);
        return NextResponse.json({ status: 'success', engine: 'mongodb', message: 'Queries synced to MongoDB' });
      }
    }

    return NextResponse.json({ status: 'local_fallback', engine: 'local', message: 'Running in Local Storage fallback mode' });
  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json({ status: 'error', error: error?.message || 'Internal Error' }, { status: 500 });
  }
}
