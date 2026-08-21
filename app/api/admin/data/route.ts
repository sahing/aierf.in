import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, getMongoLastError } from '@/lib/mongodb';
import { CourseModel } from '@/lib/models/Course';
import { StudentQueryModel } from '@/lib/models/StudentQuery';
import { SiteSettingsModel } from '@/lib/models/SiteSettings';
import { StaffUserModel } from '@/lib/models/StaffUser';
import { CategoryModel } from '@/lib/models/Category';
import { INITIAL_COURSES, INITIAL_QUERIES } from '@/lib/data';
import { DEFAULT_SITE_SETTINGS, DEFAULT_STAFF_USERS, DEFAULT_CATEGORIES } from '@/lib/storage';

export async function GET() {
  try {
    const db = await connectToDatabase();

    if (!db) {
      const lastErr = getMongoLastError();
      return NextResponse.json({ 
        status: 'local_fallback', 
        message: lastErr ? `MongoDB: ${lastErr}` : 'MongoDB URI not set or server unavailable' 
      });
    }

    // Fetch collections
    let courses = await CourseModel.find({}).lean();
    let queries = await StudentQueryModel.find({}).lean();
    let siteSettings = await SiteSettingsModel.findOne({ settingId: 'default_site_config' }).lean();
    let staffUsers = await StaffUserModel.find({}).lean();
    let categories = await CategoryModel.find({}).lean();

    // Auto-seed if database collections are empty
    if (courses.length === 0) {
      await CourseModel.insertMany(INITIAL_COURSES);
      courses = await CourseModel.find({}).lean();
    }

    if (queries.length === 0) {
      await StudentQueryModel.insertMany(INITIAL_QUERIES);
      queries = await StudentQueryModel.find({}).lean();
    }

    if (!siteSettings) {
      await SiteSettingsModel.create({
        settingId: 'default_site_config',
        ...DEFAULT_SITE_SETTINGS,
      });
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
      data: {
        courses,
        queries,
        siteSettings,
        staffUsers,
        categories,
      },
    });
  } catch (error: any) {
    console.error('Error fetching data from MongoDB:', error);
    return NextResponse.json(
      { status: 'error', error: error?.message || 'Database error' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, payload } = body;

    // Force retry connection check if user explicitly requests health check or migration
    const isExplicitAction = action === 'check_health' || action === 'migrate_all';
    const db = await connectToDatabase(isExplicitAction);

    if (!db) {
      const lastErr = getMongoLastError();
      return NextResponse.json({ 
        status: 'local_fallback', 
        message: lastErr ? `MongoDB: ${lastErr}` : 'MongoDB URI not set or server unavailable' 
      });
    }

    if (action === 'check_health') {
      const coursesCount = await CourseModel.countDocuments();
      const queriesCount = await StudentQueryModel.countDocuments();
      const settingsCount = await SiteSettingsModel.countDocuments();
      const staffCount = await StaffUserModel.countDocuments();
      const catCount = await CategoryModel.countDocuments();

      return NextResponse.json({
        status: 'success',
        connected: true,
        dbName: db.connection.name || 'default',
        counts: {
          courses: coursesCount,
          queries: queriesCount,
          siteSettings: settingsCount > 0,
          staffUsers: staffCount,
          categories: catCount,
        },
        message: 'MongoDB is connected and operational.',
      });
    }

    if (action === 'migrate_all' && payload) {
      const { courses, queries, siteSettings, staffUsers, categories } = payload;

      let migratedCourses = 0;
      let migratedQueries = 0;
      let migratedSettings = false;
      let migratedStaff = 0;
      let migratedCategories = 0;

      if (Array.isArray(courses) && courses.length > 0) {
        await CourseModel.deleteMany({});
        await CourseModel.insertMany(courses);
        migratedCourses = courses.length;
      }

      if (Array.isArray(queries) && queries.length > 0) {
        await StudentQueryModel.deleteMany({});
        await StudentQueryModel.insertMany(queries);
        migratedQueries = queries.length;
      }

      if (siteSettings) {
        await SiteSettingsModel.findOneAndUpdate(
          { settingId: 'default_site_config' },
          { ...siteSettings, settingId: 'default_site_config' },
          { upsert: true, new: true }
        );
        migratedSettings = true;
      }

      if (Array.isArray(staffUsers) && staffUsers.length > 0) {
        await StaffUserModel.deleteMany({});
        await StaffUserModel.insertMany(staffUsers);
        migratedStaff = staffUsers.length;
      }

      if (Array.isArray(categories) && categories.length > 0) {
        await CategoryModel.deleteMany({});
        await CategoryModel.insertMany(categories);
        migratedCategories = categories.length;
      }

      return NextResponse.json({
        status: 'success',
        message: 'Migration complete! All local datasets successfully migrated to MongoDB.',
        migrated: {
          courses: migratedCourses,
          queries: migratedQueries,
          siteSettings: migratedSettings,
          staffUsers: migratedStaff,
          categories: migratedCategories,
        },
      });
    }

    if (action === 'save_courses' && Array.isArray(payload)) {
      await CourseModel.deleteMany({});
      await CourseModel.insertMany(payload);
      return NextResponse.json({ status: 'success', message: 'Courses synced to MongoDB' });
    }

    if (action === 'save_queries' && Array.isArray(payload)) {
      await StudentQueryModel.deleteMany({});
      await StudentQueryModel.insertMany(payload);
      return NextResponse.json({ status: 'success', message: 'Student queries synced to MongoDB' });
    }

    if (action === 'save_settings' && payload) {
      await SiteSettingsModel.findOneAndUpdate(
        { settingId: 'default_site_config' },
        { ...payload, settingId: 'default_site_config' },
        { upsert: true, new: true }
      );
      return NextResponse.json({ status: 'success', message: 'Site settings synced to MongoDB' });
    }

    if (action === 'save_staff' && Array.isArray(payload)) {
      await StaffUserModel.deleteMany({});
      await StaffUserModel.insertMany(payload);
      return NextResponse.json({ status: 'success', message: 'Staff users synced to MongoDB' });
    }

    if (action === 'save_categories' && Array.isArray(payload)) {
      await CategoryModel.deleteMany({});
      await CategoryModel.insertMany(payload);
      return NextResponse.json({ status: 'success', message: 'Categories synced to MongoDB' });
    }

    if (action === 'reset') {
      await CourseModel.deleteMany({});
      await StudentQueryModel.deleteMany({});
      await SiteSettingsModel.deleteMany({});
      await StaffUserModel.deleteMany({});
      await CategoryModel.deleteMany({});

      await CourseModel.insertMany(INITIAL_COURSES);
      await StudentQueryModel.insertMany(INITIAL_QUERIES);
      await SiteSettingsModel.create({ settingId: 'default_site_config', ...DEFAULT_SITE_SETTINGS });
      await StaffUserModel.insertMany(DEFAULT_STAFF_USERS);
      await CategoryModel.insertMany(DEFAULT_CATEGORIES);

      return NextResponse.json({ status: 'success', message: 'Database reset to seed defaults' });
    }

    return NextResponse.json({ status: 'error', error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    console.error('Error persisting data to MongoDB:', error);
    return NextResponse.json(
      { status: 'error', error: error?.message || 'Database error' },
      { status: 500 }
    );
  }
}
