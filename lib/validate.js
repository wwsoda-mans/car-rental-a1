function validateRental(input) {
    const errors = {};

    const dailyRate = Number(input.dailyRate);
    const driverAge = Number(input.driverAge);

    if (input.dailyRate === "" || !Number.isFinite(dailyRate) || dailyRate <= 0) {
        errors.dailyRate = "Daily rate must be greater than 0";
    }

    if (input.driverAge === "" || !Number.isInteger(driverAge) || driverAge <= 0) {
        errors.driverAge = "Driver age must be a positive whole number";
    }

    if (input.insurance !== "basic" && input.insurance !== "full") {
        errors.insurance = "Choose basic or full insurance";
    }

    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    function validDate(value) {
        if (typeof value !== "string" || !datePattern.test(value)) {
            return false;
        }

        const date = new Date(value + "T00:00:00Z");

        return !Number.isNaN(date.getTime()) &&
            date.toISOString().slice(0, 10) === value;
    }

    if (!validDate(input.startDate)) {
        errors.startDate = "Enter a valid start date";
    }

    if (!validDate(input.endDate)) {
        errors.endDate = "Enter a valid end date";
    }

    if (
        validDate(input.startDate) &&
        validDate(input.endDate) &&
        input.endDate <= input.startDate
    ) {
        errors.endDate = "End date must be after start date";
    }

    if (Object.keys(errors).length > 0) {
        return {
            ok: false,
            values: input,
            errors
        };
    }

    return {
        ok: true,
        values: {
            dailyRate,
            startDate: input.startDate,
            endDate: input.endDate,
            insurance: input.insurance,
            driverAge
        },
        errors: {}
    };
}

module.exports = validateRental;
