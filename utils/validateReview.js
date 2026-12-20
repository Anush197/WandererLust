const { reviewSchema } = require('../schema.js')
const ExpressError = require('./ExpressError.js');

module.exports = (req, res, next) => {
    let check = reviewSchema.validate(req.body);
    if (check.error) {
        let errMsg = check.error.details.map((el) => el.message).join(",");
        return next(new ExpressError(400, ` ${errMsg}`))
    }
    return next();
}