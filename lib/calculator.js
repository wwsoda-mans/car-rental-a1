function calculateRental(input) {
    const dailyRate = input.dailyRate;
    const startDate = new Date(input.startDate + "T00:00:00Z");
    const endDate = new Date(input.endDate + "T00:00:00Z");
    const insurance = input.insurance;
    const driverAge = input.driverAge;

    const timeDifference = endDate - startDate;
    const days = timeDifference / (1000 * 60 * 60 * 24);

    let weekendDays = 0;

    for (let i = 0; i < days; i++) {
        const date = new Date(startDate);
        date.setDate(date.getDate() + i);

        if (date.getDay() === 0 || date.getDay() === 6) {
            weekendDays++;
        }
    }

    const subtotal = dailyRate * days;

    let fees = 0;

    if (insurance === "full") {
        fees = fees + subtotal * 0.25;
    }

    if (driverAge < 21) {
        fees = fees + subtotal * 0.25;
    }

    if (driverAge < 23) {
        fees = fees + 3000 * days;
    }

    const total = subtotal + fees;
    const deposit = total * 0.30;

    return {
        days,
        weekendDays,
        subtotal,
        fees,
        deposit,
        total
    };
}

module.exports = calculateRental;
