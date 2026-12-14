const test = require('node:test');
const assert = require('node:assert');
const calculateRental = require('../lib/calculator');

test('Basic insurance and normal driver', () => {
    const result = calculateRental({
        dailyRate: 10000,
        startDate: '2026-12-14',
        endDate: '2026-12-17',
        insurance: 'basic',
        driverAge: 25
    });

    assert.strictEqual(result.days, 3);
    assert.strictEqual(result.subtotal, 30000);
    assert.strictEqual(result.fees, 0);
    assert.strictEqual(result.total, 30000);
});

test('Full insurance and young driver', () => {
    const result = calculateRental({
        dailyRate: 10000,
        startDate: '2026-12-14',
        endDate: '2026-12-17',
        insurance: 'full',
        driverAge: 20
    });

    assert.strictEqual(result.subtotal, 30000);
    assert.strictEqual(result.fees, 24000);
    assert.strictEqual(result.total, 54000);
    assert.strictEqual(result.deposit, 16200);
});

test('Counts weekend days', () => {
    const result = calculateRental({
        dailyRate: 5000,
        startDate: '2026-12-18',
        endDate: '2026-12-21',
        insurance: 'basic',
        driverAge: 25
    });

    assert.strictEqual(result.days, 3);
    assert.strictEqual(result.weekendDays, 2);
});

test('Driver age 21 pays only young driver daily fee', () => {
    const result = calculateRental({
        dailyRate: 10000,
        startDate: '2026-12-14',
        endDate: '2026-12-16',
        insurance: 'basic',
        driverAge: 21
    });

    assert.strictEqual(result.fees, 6000);
    assert.strictEqual(result.total, 26000);
});

test('Driver age 23 pays no young driver fees', () => {
    const result = calculateRental({
        dailyRate: 10000,
        startDate: '2026-12-14',
        endDate: '2026-12-16',
        insurance: 'basic',
        driverAge: 23
    });

    assert.strictEqual(result.fees, 0);
    assert.strictEqual(result.total, 20000);
});

test('Full insurance for driver aged 22', () => {
    const result = calculateRental({
        dailyRate: 10000,
        startDate: '2026-12-14',
        endDate: '2026-12-16',
        insurance: 'full',
        driverAge: 22
    });

    assert.strictEqual(result.fees, 11000);
    assert.strictEqual(result.total, 31000);
});
