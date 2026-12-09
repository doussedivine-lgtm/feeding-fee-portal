/* ============================================
   Feeding Fee Portal — Database Layer (v8)
   ============================================ */

window.addEventListener('load', () => {
    const db = new Dexie('FeedingFeePortal');

    db.version(7).stores({
        schools:       'code, name, pin, classesPassword, createdAt',
        admins:        '++id, schoolCode, password',
        terms:         '++id, schoolCode, name, startDate, endDate, status',
        prices:        '++id, schoolCode, termId, ruleType, ruleTarget, breakfast, lunch, classes',
        calendar:      '++id, schoolCode, termId, date, type, note',
        classes:       '++id, schoolCode, name, level, password, createdAt',
        students:      '++id, schoolCode, classId, name, gender, level, mealType, admissionNo, status, createdAt',
        dailyRecords:  '++id, schoolCode, classId, termId, date, submittedAt, status, rejectionNote',
        entries:       '++id, dailyRecordId, studentId, present, lunch, breakfast, other, reason',
        carryforwards: '++id, schoolCode, studentId, mealType, startDate, daysCount, daysUsed, amountPaid, note, createdAt',
        arrears:       '++id, schoolCode, studentId, amount, createdAt, clearedAt, note'
    });

    window.db = db;
    window.dbReady = Promise.resolve(db);
    console.log('✅ Database ready v8:', db.name);
});